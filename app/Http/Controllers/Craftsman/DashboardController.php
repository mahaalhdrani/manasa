<?php

namespace App\Http\Controllers\Craftsman;

use App\Enums\OrderStatus;
use App\Enums\SubscriptionPackage;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Review;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $summary = $this->summaryData($store, $craftsmanUser);
        $currentSubscription = $this->currentSubscriptionData($store);

        return Inertia::render('craftsman/dashboard/index', [
            'summary' => $summary,
            'current_subscription' => $currentSubscription,
            'recent_orders' => $this->recentOrders($store),
            'recent_reviews' => $this->recentReviews($store),
            'alerts' => $this->alerts($summary, $currentSubscription),
            'quick_links' => [
                [
                    'title' => 'إدارة المنتجات',
                    'description' => 'إضافة أو تعديل المنتجات الحالية.',
                    'href' => route('craftsman.products.index'),
                ],
                [
                    'title' => 'إدارة الخدمات',
                    'description' => 'مراجعة الخدمات وتحديث أسعارها.',
                    'href' => route('craftsman.services.index'),
                ],
                [
                    'title' => 'التقييمات',
                    'description' => 'متابعة التقييمات والردود المعلقة.',
                    'href' => route('craftsman.reviews.index'),
                ],
                [
                    'title' => 'إعدادات المتجر',
                    'description' => 'تحديث ملف المتجر وإعدادات الشحن.',
                    'href' => route('craftsman.settings.store'),
                ],
            ],
        ]);
    }

    public function analytics(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);

        return Inertia::render('craftsman/dashboard/analytics', [
            'summary' => $this->summaryData($store, $craftsmanUser),
            'current_subscription' => $this->currentSubscriptionData($store),
            'order_status_breakdown' => collect(OrderStatus::options())
                ->map(fn (array $status): array => [
                    'status' => $status['value'],
                    'label' => $status['label'],
                    'count' => $store->orders()
                        ->where('status', $status['value'])
                        ->count(),
                ])
                ->values()
                ->all(),
            'rating_breakdown' => collect(range(5, 1))
                ->map(fn (int $rating): array => [
                    'rating' => $rating,
                    'count' => $this->reviewsQuery($store)
                        ->where('rating', $rating)
                        ->count(),
                ])
                ->values()
                ->all(),
            'catalog_breakdown' => [
                'products' => [
                    'total' => $store->products()->count(),
                    'active' => $store->products()->where('is_active', true)->count(),
                    'inactive' => $store->products()->where('is_active', false)->count(),
                ],
                'services' => [
                    'total' => $store->services()->count(),
                    'active' => $store->services()->where('is_active', true)->count(),
                    'inactive' => $store->services()->where('is_active', false)->count(),
                ],
            ],
            'monthly_revenue' => $this->monthlyRevenueSeries($store),
        ]);
    }

    public function earnings(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $completedOrdersQuery = $store->orders()->where('status', OrderStatus::Completed->value);
        $completedOrders = $completedOrdersQuery
            ->with('buyer:id,name')
            ->latest('id')
            ->get();
        $completedOrdersCount = $completedOrders->count();
        $totalRevenue = (float) $completedOrders->sum('total_amount');

        return Inertia::render('craftsman/dashboard/earnings', [
            'earnings' => [
                'total_revenue' => $totalRevenue,
                'current_month_revenue' => (float) $store->orders()
                    ->where('status', OrderStatus::Completed->value)
                    ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
                    ->sum('total_amount'),
                'average_order_value' => $completedOrdersCount > 0
                    ? round($totalRevenue / $completedOrdersCount, 2)
                    : 0,
                'completed_orders' => $completedOrdersCount,
                'pending_revenue' => (float) $store->orders()
                    ->whereIn('status', [
                        OrderStatus::Pending->value,
                        ...OrderStatus::activeValues(),
                    ])
                    ->sum('total_amount'),
            ],
            'payment_method_breakdown' => $store->orders()
                ->selectRaw('payment_method, COUNT(*) as orders_count, SUM(total_amount) as total_value')
                ->groupBy('payment_method')
                ->get()
                ->map(fn (Order $order): array => [
                    'payment_method' => $order->payment_method,
                    'label' => $this->paymentMethodLabel($order->payment_method),
                    'orders_count' => (int) ($order->orders_count ?? 0),
                    'total_value' => (float) ($order->total_value ?? 0),
                ])
                ->values()
                ->all(),
            'recent_completed_orders' => $completedOrders
                ->take(8)
                ->map(fn (Order $order): array => [
                    'id' => $order->id,
                    'buyer_name' => $order->buyer?->name ?? 'عميل غير معروف',
                    'total_amount' => (float) $order->total_amount,
                    'created_at' => $order->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
            'monthly_revenue' => $this->monthlyRevenueSeries($store),
            'current_subscription' => $this->currentSubscriptionData($store),
        ]);
    }

    private function resolveCraftsmanStore(User $craftsmanUser): Store
    {
        return Store::query()->firstOrCreate(
            ['user_id' => $craftsmanUser->id],
            [
                'name' => $craftsmanUser->profile?->business_name ?? $craftsmanUser->name,
                'description' => $craftsmanUser->profile?->bio,
                'is_verified' => false,
            ],
        );
    }

    private function syncSubscriptionStatuses(Store $store): void
    {
        $store->subscriptions()
            ->where('is_active', true)
            ->whereDate('end_date', '<', today()->toDateString())
            ->update(['is_active' => false]);
    }

    private function currentSubscriptionData(Store $store): ?array
    {
        $this->syncSubscriptionStatuses($store);

        $subscription = $store->subscriptions()
            ->latest('id')
            ->first();

        if (! $subscription instanceof Subscription) {
            return null;
        }

        $package = $subscription->package instanceof SubscriptionPackage
            ? $subscription->package
            : SubscriptionPackage::from((string) $subscription->package);
        $isExpired = $subscription->end_date?->isBefore(today()) ?? false;

        return [
            'id' => $subscription->id,
            'package' => $package->value,
            'package_label' => $package->label(),
            'amount' => (float) $subscription->amount,
            'start_date' => $subscription->start_date?->toDateString(),
            'end_date' => $subscription->end_date?->toDateString(),
            'is_active' => $subscription->is_active && ! $isExpired,
            'status_label' => $subscription->is_active && ! $isExpired
                ? 'نشطة'
                : ($isExpired ? 'منتهية' : 'سابقة'),
            'days_remaining' => $subscription->end_date !== null
                ? max(0, today()->diffInDays($subscription->end_date, false) + 1)
                : 0,
        ];
    }

    private function reviewsQuery(Store $store): Builder
    {
        return Review::query()
            ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id));
    }

    private function summaryData(Store $store, User $craftsmanUser): array
    {
        $completedRevenue = (float) $store->orders()
            ->where('status', OrderStatus::Completed->value)
            ->sum('total_amount');
        $currentMonthRevenue = (float) $store->orders()
            ->where('status', OrderStatus::Completed->value)
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->sum('total_amount');
        $reviewsQuery = $this->reviewsQuery($store);
        $reviewsCount = (clone $reviewsQuery)->count();
        $averageRating = round((float) ((clone $reviewsQuery)->avg('rating') ?? 0), 1);
        $pendingReplies = (clone $reviewsQuery)
            ->where(function (Builder $query): void {
                $query->whereNull('reply')
                    ->orWhere('reply', '');
            })
            ->count();
        $settingsCompletion = $this->settingsCompletion($store, $craftsmanUser);

        return [
            'products_count' => $store->products()->count(),
            'active_products_count' => $store->products()->where('is_active', true)->count(),
            'services_count' => $store->services()->count(),
            'active_services_count' => $store->services()->where('is_active', true)->count(),
            'total_orders' => $store->orders()->count(),
            'pending_orders' => $store->orders()->where('status', OrderStatus::Pending->value)->count(),
            'active_orders' => $store->orders()->whereIn('status', OrderStatus::activeValues())->count(),
            'completed_orders' => $store->orders()->where('status', OrderStatus::Completed->value)->count(),
            'total_reviews' => $reviewsCount,
            'average_rating' => $averageRating,
            'pending_replies' => $pendingReplies,
            'total_revenue' => $completedRevenue,
            'current_month_revenue' => $currentMonthRevenue,
            'settings_completion' => $settingsCompletion,
            'is_store_verified' => $store->is_verified,
        ];
    }

    private function settingsCompletion(Store $store, User $craftsmanUser): int
    {
        $settings = $store->settings()
            ->get(['key', 'value'])
            ->pluck('value', 'key');
        $checks = [
            filled($craftsmanUser->phone),
            filled($craftsmanUser->profile?->headline),
            filled($craftsmanUser->profile?->specialty),
            filled($craftsmanUser->profile?->bio),
            filled($store->description),
            filled($settings->get('support_phone')) || filled($settings->get('support_email')),
            $settings->get('shipping_enabled', '0') === '1',
        ];

        return (int) round((collect($checks)->filter()->count() / count($checks)) * 100);
    }

    private function recentOrders(Store $store): array
    {
        return $store->orders()
            ->with('buyer:id,name')
            ->latest('id')
            ->take(5)
            ->get()
            ->map(function (Order $order): array {
                $status = $order->status instanceof OrderStatus
                    ? $order->status
                    : OrderStatus::from((string) $order->status);

                return [
                    'id' => $order->id,
                    'buyer_name' => $order->buyer?->name ?? 'عميل غير معروف',
                    'status' => $status->value,
                    'status_label' => $status->label(),
                    'total_amount' => (float) $order->total_amount,
                    'created_at' => $order->created_at?->toISOString(),
                ];
            })
            ->values()
            ->all();
    }

    private function recentReviews(Store $store): array
    {
        return $this->reviewsQuery($store)
            ->with([
                'reviewer:id,name,email',
                'product:id,title',
                'service:id,title',
            ])
            ->latest('id')
            ->take(5)
            ->get()
            ->map(fn (Review $review): array => [
                'id' => $review->id,
                'reviewer_name' => $review->reviewer?->name ?? $review->reviewer?->email ?? 'مستخدم غير معروف',
                'rating' => $review->rating,
                'comment_excerpt' => str($review->comment)->squish()->limit(120)->value(),
                'reviewed_item_title' => $review->product?->title ?? $review->service?->title ?? 'عنصر غير متوفر',
                'has_reply' => filled($review->reply),
                'created_at' => $review->created_at?->toISOString(),
            ])
            ->values()
            ->all();
    }

    private function monthlyRevenueSeries(Store $store, int $months = 6): array
    {
        $completedOrders = $store->orders()
            ->where('status', OrderStatus::Completed->value)
            ->whereDate('created_at', '>=', now()->subMonths($months - 1)->startOfMonth()->toDateString())
            ->get(['total_amount', 'created_at']);

        return collect(range($months - 1, 0))
            ->map(function (int $offset) use ($completedOrders): array {
                $monthStart = now()->subMonths($offset)->startOfMonth();
                $monthEnd = $monthStart->copy()->endOfMonth();
                $orders = $completedOrders->filter(
                    fn (Order $order): bool => $order->created_at !== null
                        && $order->created_at->between($monthStart, $monthEnd),
                );

                return [
                    'label' => $monthStart->locale('ar')->translatedFormat('M Y'),
                    'value' => (float) $orders->sum('total_amount'),
                    'orders_count' => $orders->count(),
                ];
            })
            ->values()
            ->all();
    }

    private function alerts(array $summary, ?array $currentSubscription): array
    {
        $alerts = [];

        if ($currentSubscription === null || ! $currentSubscription['is_active']) {
            $alerts[] = [
                'type' => 'warning',
                'title' => 'لا توجد باقة نشطة',
                'description' => 'راجع صفحة الاشتراك لتفعيل أو تجديد الباقة الحالية.',
                'href' => route('craftsman.subscription.index'),
            ];
        }

        if ($summary['pending_replies'] > 0) {
            $alerts[] = [
                'type' => 'info',
                'title' => 'هناك تقييمات بانتظار الرد',
                'description' => "لديك {$summary['pending_replies']} تقييم يحتاج إلى متابعة.",
                'href' => route('craftsman.reviews.index'),
            ];
        }

        if ($summary['pending_orders'] > 0) {
            $alerts[] = [
                'type' => 'warning',
                'title' => 'هناك طلبات جديدة',
                'description' => "لديك {$summary['pending_orders']} طلب جديد يحتاج إلى مراجعة.",
                'href' => route('craftsman.orders.index'),
            ];
        }

        if ($summary['settings_completion'] < 70) {
            $alerts[] = [
                'type' => 'neutral',
                'title' => 'إعدادات المتجر غير مكتملة',
                'description' => 'أكمل بيانات المتجر والشحن لتحسين جاهزية الحساب.',
                'href' => route('craftsman.settings.profile'),
            ];
        }

        return $alerts;
    }

    private function paymentMethodLabel(?string $paymentMethod): string
    {
        return match ($paymentMethod) {
            'cash_on_delivery' => 'الدفع عند الاستلام',
            'bank_transfer' => 'تحويل بنكي',
            'card' => 'بطاقة',
            null, '' => 'غير محدد',
            default => str($paymentMethod)->replace('_', ' ')->title()->value(),
        };
    }
}
