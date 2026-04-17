<?php

namespace App\Http\Controllers\Front;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Craft;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function index(): Response
    {
        $publicStoresQuery = $this->publicStoresQuery();

        $featuredStores = (clone $publicStoresQuery)
            ->orderByDesc('stores.is_verified')
            ->orderByDesc('average_rating')
            ->orderByDesc('reviews_count')
            ->limit(4)
            ->get()
            ->map(fn (Store $store): array => $this->transformFeaturedStore($store))
            ->values()
            ->all();

        $featuredProducts = Product::query()
            ->where('is_active', true)
            ->whereHas('store', fn (Builder $query): Builder => $this->applyPublicStoreScope($query))
            ->with([
                'store.user.profile:id,user_id,address',
                'store:id,user_id,name,is_verified',
                'craft:id,name,slug',
                'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            ])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->latest('id')
            ->limit(6)
            ->get()
            ->map(fn (Product $product): array => $this->transformFeaturedProduct($product))
            ->values()
            ->all();

        $topCrafts = Craft::query()
            ->withCount([
                'products as active_products_count' => fn (Builder $query): Builder => $query
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery)),
                'services as active_services_count' => fn (Builder $query): Builder => $query
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery)),
            ])
            ->get()
            ->map(function (Craft $craft): array {
                $totalItems = (int) $craft->active_products_count + (int) $craft->active_services_count;

                return [
                    'id' => $craft->id,
                    'name' => $craft->name,
                    'slug' => $craft->slug,
                    'active_products_count' => (int) $craft->active_products_count,
                    'active_services_count' => (int) $craft->active_services_count,
                    'total_items' => $totalItems,
                ];
            })
            ->filter(fn (array $craft): bool => $craft['total_items'] > 0)
            ->sortByDesc('total_items')
            ->take(6)
            ->values()
            ->all();

        return Inertia::render('index', [
            'summary' => [
                'total_craftsmen' => (clone $publicStoresQuery)->count(),
                'verified_craftsmen' => (clone $publicStoresQuery)
                    ->where('stores.is_verified', true)
                    ->count(),
                'total_products' => Product::query()
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $query): Builder => $this->applyPublicStoreScope($query))
                    ->count(),
                'total_services' => Service::query()
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $query): Builder => $this->applyPublicStoreScope($query))
                    ->count(),
                'completed_orders' => Order::query()
                    ->where('status', OrderStatus::Completed->value)
                    ->whereHas('store', fn (Builder $query): Builder => $this->applyPublicStoreScope($query))
                    ->count(),
            ],
            'featured_stores' => $featuredStores,
            'featured_products' => $featuredProducts,
            'top_crafts' => $topCrafts,
        ]);
    }

    private function publicStoresQuery(): Builder
    {
        return Store::query()
            ->select('stores.*')
            ->with([
                'user.profile:id,user_id,address,headline,bio',
                'products' => function ($query): void {
                    $query
                        ->where('is_active', true)
                        ->select('id', 'store_id', 'craft_id')
                        ->with([
                            'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
                        ]);
                },
                'services' => function ($query): void {
                    $query
                        ->where('is_active', true)
                        ->select('id', 'store_id', 'craft_id');
                },
            ])
            ->withCount([
                'products as active_products_count' => fn (Builder $query): Builder => $query->where('is_active', true),
                'services as active_services_count' => fn (Builder $query): Builder => $query->where('is_active', true),
            ])
            ->addSelect([
                'reviews_count' => $this->reviewsCountSubquery(),
                'average_rating' => $this->averageRatingSubquery(),
            ])
            ->tap(fn (Builder $query): Builder => $this->applyPublicStoreScope($query));
    }

    private function applyPublicStoreScope(Builder $query): Builder
    {
        return $query
            ->whereHas('user', fn (Builder $userQuery): Builder => $userQuery->where('is_active', true))
            ->where(function (Builder $nestedQuery): void {
                $nestedQuery
                    ->whereHas('products', fn (Builder $productQuery): Builder => $productQuery->where('is_active', true))
                    ->orWhereHas('services', fn (Builder $serviceQuery): Builder => $serviceQuery->where('is_active', true));
            });
    }

    private function reviewsCountSubquery(): Builder
    {
        return Review::query()
            ->selectRaw('COUNT(*)')
            ->join('orders', 'orders.id', '=', 'reviews.order_id')
            ->whereColumn('orders.store_id', 'stores.id');
    }

    private function averageRatingSubquery(): Builder
    {
        return Review::query()
            ->selectRaw('COALESCE(AVG(reviews.rating), 0)')
            ->join('orders', 'orders.id', '=', 'reviews.order_id')
            ->whereColumn('orders.store_id', 'stores.id');
    }

    private function transformFeaturedStore(Store $store): array
    {
        $heroImageUrl = $store->products
            ->first(fn (Product $product): bool => $product->primaryAttachment !== null)
            ?->primaryAttachment
            ?->url;

        return [
            'id' => $store->id,
            'name' => $store->name,
            'owner_name' => $store->user?->name ?? $store->name,
            'headline' => $store->user?->profile?->headline
                ?? 'متجر حرفي يقدّم أعمالاً يدوية أصلية.',
            'location' => $store->user?->profile?->address ?? 'اليمن',
            'hero_image_url' => $heroImageUrl,
            'is_verified' => (bool) $store->is_verified,
            'average_rating' => round((float) ($store->average_rating ?? 0), 1),
            'reviews_count' => (int) ($store->reviews_count ?? 0),
            'total_items' => (int) ($store->active_products_count ?? 0)
                + (int) ($store->active_services_count ?? 0),
        ];
    }

    private function transformFeaturedProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'title' => $product->title,
            'price' => (float) $product->price,
            'craft_name' => $product->craft?->name ?? 'بدون تصنيف',
            'store_id' => $product->store?->id,
            'store_name' => $product->store?->name ?? 'متجر غير معروف',
            'store_verified' => (bool) ($product->store?->is_verified ?? false),
            'owner_name' => $product->store?->user?->name ?? 'حرفي المنصة',
            'location' => $product->store?->user?->profile?->address ?? 'اليمن',
            'image_url' => $product->primaryAttachment?->url,
            'preparation_days' => (int) $product->preparation_days,
            'average_rating' => round((float) ($product->reviews_avg_rating ?? 0), 1),
            'reviews_count' => (int) ($product->reviews_count ?? 0),
        ];
    }
}
