<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\SubscriptionPackage;
use App\Http\Controllers\Controller;
use App\Models\Craft;
use App\Models\Order;
use App\Models\Review;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function sales(): Response
    {
        $completedOrders = Order::query()
            ->where('status', OrderStatus::Completed->value)
            ->get(['total_amount', 'created_at']);
        $completedOrdersCount = $completedOrders->count();
        $totalRevenue = (float) $completedOrders->sum('total_amount');

        return Inertia::render('admin/reports/sales', [
            'summary' => [
                'total_orders' => Order::query()->count(),
                'completed_orders' => $completedOrdersCount,
                'pending_orders' => Order::query()->where('status', OrderStatus::Pending->value)->count(),
                'cancelled_orders' => Order::query()->where('status', OrderStatus::Cancelled->value)->count(),
                'total_revenue' => $totalRevenue,
                'current_month_revenue' => (float) Order::query()
                    ->where('status', OrderStatus::Completed->value)
                    ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
                    ->sum('total_amount'),
                'average_order_value' => $completedOrdersCount > 0
                    ? round($totalRevenue / $completedOrdersCount, 2)
                    : 0,
            ],
            'monthly_sales' => $this->monthlySales(),
            'payment_breakdown' => Order::query()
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
            'top_orders' => Order::query()
                ->with(['buyer:id,name,email', 'store:id,name'])
                ->orderByDesc('total_amount')
                ->limit(8)
                ->get()
                ->map(fn (Order $order): array => [
                    'id' => $order->id,
                    'buyer_name' => $order->buyer?->name ?? 'عميل غير معروف',
                    'store_name' => $order->store?->name ?? 'متجر غير معروف',
                    'status_label' => $order->status?->label() ?? 'غير معروف',
                    'total_amount' => (float) $order->total_amount,
                    'created_at' => $order->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
        ]);
    }

    public function craftsmenActivity(): Response
    {
        $craftsmen = User::query()
            ->role('craftsman')
            ->with([
                'profile:id,user_id,headline,specialty,business_name',
                'store' => fn ($query) => $query
                    ->withCount(['products', 'services', 'orders'])
                    ->with(['activeSubscription:id,store_id,package,end_date,is_active']),
            ])
            ->get();

        $topCraftsmen = $craftsmen
            ->map(function (User $craftsman): array {
                $store = $craftsman->store;
                $reviewsCount = $store === null
                    ? 0
                    : Review::query()
                        ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id))
                        ->count();
                $averageRating = $store === null
                    ? 0
                    : round((float) (Review::query()
                        ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id))
                        ->avg('rating') ?? 0), 1);

                return [
                    'id' => $craftsman->id,
                    'name' => $craftsman->name,
                    'headline' => $craftsman->profile?->headline,
                    'store_name' => $store?->name,
                    'orders_count' => (int) ($store?->orders_count ?? 0),
                    'products_count' => (int) ($store?->products_count ?? 0),
                    'services_count' => (int) ($store?->services_count ?? 0),
                    'reviews_count' => $reviewsCount,
                    'average_rating' => $averageRating,
                    'total_revenue' => $store === null
                        ? 0
                        : (float) $store->orders()
                            ->where('status', OrderStatus::Completed->value)
                            ->sum('total_amount'),
                    'has_active_subscription' => $store?->activeSubscription !== null,
                    'store_is_verified' => (bool) ($store?->is_verified ?? false),
                ];
            })
            ->sortByDesc('total_revenue')
            ->take(8)
            ->values();

        return Inertia::render('admin/reports/craftsmenActivity', [
            'summary' => [
                'total_craftsmen' => $craftsmen->count(),
                'active_craftsmen' => $craftsmen->where('is_active', true)->count(),
                'inactive_craftsmen' => $craftsmen->where('is_active', false)->count(),
                'verified_stores' => $craftsmen->filter(fn (User $craftsman): bool => (bool) ($craftsman->store?->is_verified ?? false))->count(),
                'active_subscriptions' => $craftsmen->filter(fn (User $craftsman): bool => $craftsman->store?->activeSubscription !== null)->count(),
            ],
            'top_craftsmen' => $topCraftsmen->all(),
            'craft_breakdown' => Craft::query()
                ->withCount(['products', 'services'])
                ->get()
                ->map(fn (Craft $craft): array => [
                    'id' => $craft->id,
                    'name' => $craft->name,
                    'products_count' => (int) $craft->products_count,
                    'services_count' => (int) $craft->services_count,
                ])
                ->sortByDesc(fn (array $craft): int => $craft['products_count'] + $craft['services_count'])
                ->values()
                ->all(),
        ]);
    }

    public function subscriptions(): Response
    {
        return Inertia::render('admin/reports/subscriptions', [
            'summary' => [
                'total_subscriptions' => Subscription::query()->count(),
                'active_subscriptions' => Subscription::query()
                    ->where('is_active', true)
                    ->whereDate('end_date', '>=', today()->toDateString())
                    ->count(),
                'expiring_subscriptions' => Subscription::query()
                    ->where('is_active', true)
                    ->whereDate('end_date', '>=', today()->toDateString())
                    ->whereDate('end_date', '<=', today()->addDays(7)->toDateString())
                    ->count(),
                'expired_subscriptions' => Subscription::query()
                    ->whereDate('end_date', '<', today()->toDateString())
                    ->count(),
                'total_revenue' => (float) Subscription::query()->sum('amount'),
            ],
            'package_breakdown' => collect(SubscriptionPackage::cases())
                ->map(function (SubscriptionPackage $package): array {
                    $query = Subscription::query()->where('package', $package->value);

                    return [
                        'package' => $package->value,
                        'label' => $package->label(),
                        'count' => $query->count(),
                        'revenue' => (float) $query->sum('amount'),
                    ];
                })
                ->values()
                ->all(),
            'expiring_subscriptions' => Subscription::query()
                ->with('store:id,name')
                ->where('is_active', true)
                ->whereDate('end_date', '>=', today()->toDateString())
                ->whereDate('end_date', '<=', today()->addDays(7)->toDateString())
                ->orderBy('end_date')
                ->limit(8)
                ->get()
                ->map(fn (Subscription $subscription): array => [
                    'id' => $subscription->id,
                    'store_name' => $subscription->store?->name ?? 'متجر غير معروف',
                    'package_label' => $subscription->package?->label() ?? 'باقة غير معروفة',
                    'amount' => (float) $subscription->amount,
                    'end_date' => $subscription->end_date?->toDateString(),
                ])
                ->values()
                ->all(),
            'recent_subscriptions' => Subscription::query()
                ->with('store:id,name')
                ->latest('id')
                ->limit(8)
                ->get()
                ->map(fn (Subscription $subscription): array => [
                    'id' => $subscription->id,
                    'store_name' => $subscription->store?->name ?? 'متجر غير معروف',
                    'package_label' => $subscription->package?->label() ?? 'باقة غير معروفة',
                    'amount' => (float) $subscription->amount,
                    'is_active' => (bool) $subscription->is_active,
                    'start_date' => $subscription->start_date?->toDateString(),
                    'end_date' => $subscription->end_date?->toDateString(),
                ])
                ->values()
                ->all(),
        ]);
    }

    /**
     * @return array<int, array{label: string, value: float, orders_count: int}>
     */
    private function monthlySales(int $months = 6): array
    {
        $completedOrders = Order::query()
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
