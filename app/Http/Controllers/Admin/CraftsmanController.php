<?php

namespace App\Http\Controllers\Admin;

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

class CraftsmanController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'verification' => in_array(
                $request->string('verification')->value(),
                ['all', 'verified', 'unverified'],
                true,
            )
                ? (string) $request->string('verification')->value()
                : 'all',
            'status' => in_array(
                $request->string('status')->value(),
                ['all', 'active', 'inactive'],
                true,
            )
                ? (string) $request->string('status')->value()
                : 'all',
            'subscription' => in_array(
                $request->string('subscription')->value(),
                ['all', 'active', 'inactive', 'none'],
                true,
            )
                ? (string) $request->string('subscription')->value()
                : 'all',
        ];

        $craftsmenQuery = User::query()
            ->role('craftsman')
            ->with([
                'profile:id,user_id,headline,specialty,business_name',
                'store' => fn ($query) => $query
                    ->withCount(['products', 'services', 'orders'])
                    ->with(['activeSubscription:id,store_id,package,end_date,is_active']),
            ])
            ->latest('id')
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $search = $filters['search'];

                $query->where(function (Builder $searchQuery) use ($search): void {
                    $searchQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhereHas('profile', function (Builder $profileQuery) use ($search): void {
                            $profileQuery
                                ->where('headline', 'like', "%{$search}%")
                                ->orWhere('specialty', 'like', "%{$search}%")
                                ->orWhere('business_name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('store', function (Builder $storeQuery) use ($search): void {
                            $storeQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['verification'] !== 'all', function (Builder $query) use ($filters): void {
                $query->whereHas('store', function (Builder $storeQuery) use ($filters): void {
                    $storeQuery->where(
                        'is_verified',
                        $filters['verification'] === 'verified',
                    );
                });
            })
            ->when($filters['status'] !== 'all', function (Builder $query) use ($filters): void {
                $query->where('is_active', $filters['status'] === 'active');
            })
            ->when($filters['subscription'] !== 'all', function (Builder $query) use ($filters): void {
                if ($filters['subscription'] === 'active') {
                    $query->whereHas('store.activeSubscription', function (Builder $subscriptionQuery): void {
                        $subscriptionQuery
                            ->where('is_active', true)
                            ->whereDate('end_date', '>=', today()->toDateString());
                    });

                    return;
                }

                if ($filters['subscription'] === 'inactive') {
                    $query->whereHas('store')
                        ->whereDoesntHave('store.activeSubscription', function (Builder $subscriptionQuery): void {
                            $subscriptionQuery
                                ->where('is_active', true)
                                ->whereDate('end_date', '>=', today()->toDateString());
                        });

                    return;
                }

                if ($filters['subscription'] === 'none') {
                    $query->whereDoesntHave('store.subscriptions');
                }
            });

        $craftsmen = $craftsmenQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $craftsman): array => $this->transformCraftsmanSummary($craftsman));

        return Inertia::render('admin/craftsman/index', [
            'craftsmen' => $craftsmen,
            'filters' => $filters,
            'summary' => [
                'total_craftsmen' => User::role('craftsman')->count(),
                'active_craftsmen' => User::role('craftsman')
                    ->where('is_active', true)
                    ->count(),
                'inactive_craftsmen' => User::role('craftsman')
                    ->where('is_active', false)
                    ->count(),
                'verified_stores' => Store::query()
                    ->whereHas('user', fn (Builder $query): Builder => $query->role('craftsman'))
                    ->where('is_verified', true)
                    ->count(),
                'active_subscriptions' => Subscription::query()
                    ->whereHas('store.user', fn (Builder $query): Builder => $query->role('craftsman'))
                    ->where('is_active', true)
                    ->whereDate('end_date', '>=', today()->toDateString())
                    ->count(),
            ],
        ]);
    }

    public function show(User $craftsman): Response
    {
        abort_unless($craftsman->hasRole('craftsman'), 404);

        $craftsman->load([
            'profile',
            'store' => fn ($query) => $query
                ->withCount(['products', 'services', 'orders', 'subscriptions'])
                ->with([
                    'activeSubscription:id,store_id,package,amount,start_date,end_date,is_active',
                    'products:id,store_id,craft_id,title,price,stock,is_active,updated_at',
                    'products.craft:id,name',
                    'services:id,store_id,craft_id,title,price_type,base_price,is_active,updated_at',
                    'services.craft:id,name',
                    'orders:id,buyer_id,store_id,total_amount,status,created_at',
                    'orders.buyer:id,name,email',
                ]),
        ]);

        $store = $craftsman->store;

        return Inertia::render('admin/craftsman/show', [
            'craftsman' => [
                'id' => $craftsman->id,
                'name' => $craftsman->name,
                'email' => $craftsman->email,
                'phone' => $craftsman->phone,
                'is_active' => (bool) $craftsman->is_active,
                'created_at' => $craftsman->created_at?->toISOString(),
                'profile' => [
                    'headline' => $craftsman->profile?->headline,
                    'specialty' => $craftsman->profile?->specialty,
                    'address' => $craftsman->profile?->address,
                    'bio' => $craftsman->profile?->bio,
                    'business_name' => $craftsman->profile?->business_name,
                    'experience_years' => $craftsman->profile?->experience_years,
                    'portfolio_url' => $craftsman->profile?->portfolio_url,
                    'whatsapp' => $craftsman->profile?->whatsapp,
                ],
                'store' => $store === null
                    ? null
                    : [
                        'id' => $store->id,
                        'name' => $store->name,
                        'description' => $store->description,
                        'is_verified' => (bool) $store->is_verified,
                        'products_count' => (int) ($store->products_count ?? 0),
                        'services_count' => (int) ($store->services_count ?? 0),
                        'orders_count' => (int) ($store->orders_count ?? 0),
                        'subscriptions_count' => (int) ($store->subscriptions_count ?? 0),
                        'total_revenue' => (float) $store->orders()
                            ->where('status', 'completed')
                            ->sum('total_amount'),
                        'reviews_count' => Review::query()
                            ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id))
                            ->count(),
                        'average_rating' => round((float) (Review::query()
                            ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id))
                            ->avg('rating') ?? 0), 1),
                        'active_subscription' => $store->activeSubscription === null
                            ? null
                            : [
                                'id' => $store->activeSubscription->id,
                                'package' => $store->activeSubscription->package?->value
                                    ?? (string) $store->activeSubscription->package,
                                'package_label' => $store->activeSubscription->package?->label()
                                    ?? 'باقة غير معروفة',
                                'amount' => (float) $store->activeSubscription->amount,
                                'start_date' => $store->activeSubscription->start_date?->toDateString(),
                                'end_date' => $store->activeSubscription->end_date?->toDateString(),
                                'is_active' => (bool) $store->activeSubscription->is_active,
                            ],
                        'recent_products' => $store->products
                            ->sortByDesc('updated_at')
                            ->take(4)
                            ->map(fn ($product): array => [
                                'id' => $product->id,
                                'title' => $product->title,
                                'price' => (float) $product->price,
                                'stock' => $product->stock,
                                'is_active' => (bool) $product->is_active,
                                'craft_name' => $product->craft?->name,
                                'updated_at' => $product->updated_at?->toISOString(),
                            ])
                            ->values()
                            ->all(),
                        'recent_services' => $store->services
                            ->sortByDesc('updated_at')
                            ->take(4)
                            ->map(fn ($service): array => [
                                'id' => $service->id,
                                'title' => $service->title,
                                'base_price' => (float) $service->base_price,
                                'price_type_label' => $service->price_type?->label()
                                    ?? 'غير محدد',
                                'is_active' => (bool) $service->is_active,
                                'craft_name' => $service->craft?->name,
                                'updated_at' => $service->updated_at?->toISOString(),
                            ])
                            ->values()
                            ->all(),
                        'recent_orders' => $store->orders
                            ->sortByDesc('created_at')
                            ->take(5)
                            ->map(fn (Order $order): array => [
                                'id' => $order->id,
                                'buyer_name' => $order->buyer?->name ?? 'عميل غير معروف',
                                'status' => $order->status?->value ?? (string) $order->status,
                                'status_label' => $order->status?->label() ?? 'غير معروف',
                                'total_amount' => (float) $order->total_amount,
                                'created_at' => $order->created_at?->toISOString(),
                            ])
                            ->values()
                            ->all(),
                    ],
                'latest_verification_request' => $craftsman->verificationRequests()
                    ->latest('id')
                    ->first()?->only(['id', 'admin_notes'])
                    ?? null,
            ],
        ]);
    }

    /**
     * @return array{
     *     id: int,
     *     name: string,
     *     email: string,
     *     phone: string|null,
     *     is_active: bool,
     *     headline: string|null,
     *     specialty: string|null,
     *     business_name: string|null,
     *     store_name: string|null,
     *     store_is_verified: bool,
     *     products_count: int,
     *     services_count: int,
     *     orders_count: int,
     *     has_active_subscription: bool,
     *     subscription_label: string|null,
     *     created_at: string|null
     * }
     */
    private function transformCraftsmanSummary(User $craftsman): array
    {
        $subscription = $craftsman->store?->activeSubscription;
        $hasActiveSubscription = $subscription !== null
            && $subscription->is_active
            && ($subscription->end_date?->isAfter(today()->subDay()) ?? false);

        return [
            'id' => $craftsman->id,
            'name' => $craftsman->name,
            'email' => $craftsman->email,
            'phone' => $craftsman->phone,
            'is_active' => (bool) $craftsman->is_active,
            'headline' => $craftsman->profile?->headline,
            'specialty' => $craftsman->profile?->specialty,
            'business_name' => $craftsman->profile?->business_name,
            'store_name' => $craftsman->store?->name,
            'store_is_verified' => (bool) ($craftsman->store?->is_verified ?? false),
            'products_count' => (int) ($craftsman->store?->products_count ?? 0),
            'services_count' => (int) ($craftsman->store?->services_count ?? 0),
            'orders_count' => (int) ($craftsman->store?->orders_count ?? 0),
            'has_active_subscription' => $hasActiveSubscription,
            'subscription_label' => $subscription?->package?->label(),
            'created_at' => $craftsman->created_at?->toISOString(),
        ];
    }
}
