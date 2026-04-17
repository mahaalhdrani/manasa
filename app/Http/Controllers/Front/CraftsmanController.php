<?php

namespace App\Http\Controllers\Front;

use App\Enums\OrderStatus;
use App\Enums\ServicePriceType;
use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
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
            'verified' => $request->string('verified')->value() === 'verified'
                ? 'verified'
                : 'all',
            'sort' => in_array(
                $request->string('sort')->value(),
                ['recommended', 'top-rated', 'most-reviewed', 'newest'],
                true,
            )
                ? (string) $request->string('sort')->value()
                : 'recommended',
        ];

        $craftsmenQuery = $this->publicStoresQuery()
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $searchTerm = $filters['search'];

                $query->where(function (Builder $nestedQuery) use ($searchTerm): void {
                    $nestedQuery
                        ->where('stores.name', 'like', "%{$searchTerm}%")
                        ->orWhere('stores.description', 'like', "%{$searchTerm}%")
                        ->orWhereHas('user', function (Builder $userQuery) use ($searchTerm): void {
                            $userQuery
                                ->where('name', 'like', "%{$searchTerm}%")
                                ->orWhereHas('profile', function (Builder $profileQuery) use ($searchTerm): void {
                                    $profileQuery
                                        ->where('headline', 'like', "%{$searchTerm}%")
                                        ->orWhere('specialty', 'like', "%{$searchTerm}%")
                                        ->orWhere('address', 'like', "%{$searchTerm}%")
                                        ->orWhere('bio', 'like', "%{$searchTerm}%");
                                });
                        })
                        ->orWhereHas('products', function (Builder $productQuery) use ($searchTerm): void {
                            $productQuery
                                ->where('is_active', true)
                                ->where(function (Builder $nestedProductQuery) use ($searchTerm): void {
                                    $nestedProductQuery
                                        ->where('title', 'like', "%{$searchTerm}%")
                                        ->orWhereHas('craft', fn (Builder $craftQuery): Builder => $craftQuery->where('name', 'like', "%{$searchTerm}%"));
                                });
                        })
                        ->orWhereHas('services', function (Builder $serviceQuery) use ($searchTerm): void {
                            $serviceQuery
                                ->where('is_active', true)
                                ->where(function (Builder $nestedServiceQuery) use ($searchTerm): void {
                                    $nestedServiceQuery
                                        ->where('title', 'like', "%{$searchTerm}%")
                                        ->orWhereHas('craft', fn (Builder $craftQuery): Builder => $craftQuery->where('name', 'like', "%{$searchTerm}%"));
                                });
                        });
                });
            })
            ->when($filters['verified'] === 'verified', function (Builder $query): void {
                $query->where('stores.is_verified', true);
            });

        $this->applySort($craftsmenQuery, $filters['sort']);

        $craftsmen = $craftsmenQuery
            ->paginate(9)
            ->withQueryString()
            ->through(fn (Store $store): array => $this->transformStoreCard($store));

        return Inertia::render('front/craftsmen/index', [
            'craftsmen' => $craftsmen,
            'filters' => $filters,
            'summary' => [
                'total_craftsmen' => $this->publicStoresQuery()->count(),
                'verified_craftsmen' => $this->publicStoresQuery()
                    ->where('stores.is_verified', true)
                    ->count(),
                'total_products' => Product::query()
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery))
                    ->count(),
                'total_services' => Service::query()
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery))
                    ->count(),
            ],
        ]);
    }

    public function show(Store $store): Response
    {
        abort_unless($this->isPublicStore($store), 404);

        $store->load([
            'user.profile:id,user_id,address,headline,specialty,bio,portfolio_url,whatsapp,business_name,experience_years',
            'settings:id,store_id,key,value',
            'products' => function ($query): void {
                $query
                    ->where('is_active', true)
                    ->latest('id')
                    ->with([
                        'craft:id,name',
                        'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
                    ])
                    ->withCount('reviews')
                    ->withAvg('reviews', 'rating');
            },
            'services' => function ($query): void {
                $query
                    ->where('is_active', true)
                    ->latest('id')
                    ->with('craft:id,name')
                    ->withCount('reviews')
                    ->withAvg('reviews', 'rating');
            },
        ]);

        $storeReviews = Review::query()
            ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id))
            ->with([
                'reviewer:id,name',
                'product:id,title',
                'service:id,title',
            ])
            ->latest('id')
            ->take(12)
            ->get();

        $relatedStoresQuery = $this->publicStoresQuery()
            ->whereKeyNot($store->id);

        $specialties = $this->specialtiesForStore($store);

        if ($specialties !== []) {
            $relatedStoresQuery->where(function (Builder $query) use ($specialties): void {
                $query
                    ->whereHas('user.profile', fn (Builder $profileQuery): Builder => $profileQuery->whereIn('specialty', $specialties))
                    ->orWhereHas('products', function (Builder $productQuery) use ($specialties): void {
                        $productQuery
                            ->where('is_active', true)
                            ->whereHas('craft', fn (Builder $craftQuery): Builder => $craftQuery->whereIn('name', $specialties));
                    })
                    ->orWhereHas('services', function (Builder $serviceQuery) use ($specialties): void {
                        $serviceQuery
                            ->where('is_active', true)
                            ->whereHas('craft', fn (Builder $craftQuery): Builder => $craftQuery->whereIn('name', $specialties));
                    });
            });
        }

        $this->applySort($relatedStoresQuery, 'recommended');

        return Inertia::render('front/craftsmen/show', [
            'store' => $this->transformStoreDetail($store, $storeReviews),
            'related_stores' => $relatedStoresQuery
                ->limit(3)
                ->get()
                ->map(fn (Store $relatedStore): array => $this->transformStoreCard($relatedStore))
                ->values()
                ->all(),
        ]);
    }

    private function publicStoresQuery(): Builder
    {
        return Store::query()
            ->select('stores.*')
            ->with([
                'user.profile:id,user_id,address,headline,specialty,bio,business_name',
                'products' => function ($query): void {
                    $query
                        ->where('is_active', true)
                        ->select('id', 'store_id', 'craft_id')
                        ->with([
                            'craft:id,name',
                            'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
                        ]);
                },
                'services' => function ($query): void {
                    $query
                        ->where('is_active', true)
                        ->select('id', 'store_id', 'craft_id')
                        ->with('craft:id,name');
                },
            ])
            ->withCount([
                'products as active_products_count' => fn (Builder $query): Builder => $query->where('is_active', true),
                'services as active_services_count' => fn (Builder $query): Builder => $query->where('is_active', true),
                'orders as completed_orders_count' => fn (Builder $query): Builder => $query->where('status', OrderStatus::Completed->value),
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

    private function isPublicStore(Store $store): bool
    {
        return $store->user()
            ->where('is_active', true)
            ->exists()
            && (
                $store->products()->where('is_active', true)->exists()
                || $store->services()->where('is_active', true)->exists()
            );
    }

    private function applySort(Builder $query, string $sort): void
    {
        match ($sort) {
            'top-rated' => $query
                ->orderByDesc('average_rating')
                ->orderByDesc('reviews_count')
                ->orderByDesc('stores.is_verified'),
            'most-reviewed' => $query
                ->orderByDesc('reviews_count')
                ->orderByDesc('average_rating')
                ->orderByDesc('stores.is_verified'),
            'newest' => $query->latest('stores.id'),
            default => $query
                ->orderByDesc('stores.is_verified')
                ->orderByDesc('average_rating')
                ->orderByDesc('reviews_count')
                ->orderByRaw('(active_products_count + active_services_count) desc')
                ->latest('stores.id'),
        };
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

    private function transformStoreCard(Store $store): array
    {
        $specialties = $this->specialtiesForStore($store);
        $heroImageUrl = $store->products
            ->first(fn (Product $product): bool => $product->primaryAttachment !== null)
            ?->primaryAttachment
            ?->url;

        return [
            'id' => $store->id,
            'name' => $store->name,
            'owner_name' => $store->user?->name ?? $store->name,
            'headline' => $store->user?->profile?->headline
                ?? $store->user?->profile?->specialty
                ?? 'متجر حرفي يقدّم أعمالاً يدوية أصلية.',
            'description' => str(
                $store->description
                ?? $store->user?->profile?->bio
                ?? 'واجهة عامة لعرض المنتجات والخدمات الحرفية.',
            )->squish()->limit(170)->value(),
            'location' => $store->user?->profile?->address ?? 'اليمن',
            'average_rating' => round((float) ($store->average_rating ?? 0), 1),
            'reviews_count' => (int) ($store->reviews_count ?? 0),
            'active_products_count' => (int) ($store->active_products_count ?? 0),
            'active_services_count' => (int) ($store->active_services_count ?? 0),
            'completed_orders_count' => (int) ($store->completed_orders_count ?? 0),
            'is_verified' => $store->is_verified,
            'hero_image_url' => $heroImageUrl,
            'specialties' => $specialties,
        ];
    }

    private function transformStoreDetail(Store $store, $reviews): array
    {
        $settings = $store->settings
            ->pluck('value', 'key');
        $specialties = $this->specialtiesForStore($store);
        $heroImageUrl = $store->products
            ->first(fn (Product $product): bool => $product->primaryAttachment !== null)
            ?->primaryAttachment
            ?->url;
        $averageRating = round(
            (float) Review::query()
                ->whereHas('order', fn (Builder $query): Builder => $query->where('store_id', $store->id))
                ->avg('rating'),
            1,
        );

        return [
            'id' => $store->id,
            'name' => $store->name,
            'owner_name' => $store->user?->name ?? $store->name,
            'headline' => $store->user?->profile?->headline
                ?? $store->user?->profile?->specialty
                ?? 'حرفي يقدّم منتجات وخدمات يدوية أصلية.',
            'description' => $store->description
                ?? $store->user?->profile?->bio
                ?? 'لا توجد نبذة مكتوبة عن هذا المتجر بعد.',
            'location' => $store->user?->profile?->address ?? 'اليمن',
            'phone' => $settings->get('support_phone') !== null && $settings->get('support_phone') !== ''
                ? $settings->get('support_phone')
                : $store->user?->phone,
            'email' => $settings->get('support_email') !== null && $settings->get('support_email') !== ''
                ? $settings->get('support_email')
                : $store->user?->email,
            'website' => $store->user?->profile?->portfolio_url,
            'whatsapp' => $store->user?->profile?->whatsapp,
            'is_verified' => $store->is_verified,
            'experience_years' => $store->user?->profile?->experience_years,
            'average_rating' => $averageRating,
            'reviews_count' => $reviews->count(),
            'products_count' => $store->products->count(),
            'services_count' => $store->services->count(),
            'completed_orders_count' => $store->orders()
                ->where('status', OrderStatus::Completed->value)
                ->count(),
            'hero_image_url' => $heroImageUrl,
            'specialties' => $specialties,
            'shipping_notes' => $settings->get('shipping_notes') ?: null,
            'pickup_notes' => $settings->get('pickup_notes') ?: null,
            'custom_order_policy' => $settings->get('custom_order_policy') ?: null,
            'products' => $store->products
                ->map(fn (Product $product): array => $this->transformProduct($product))
                ->values()
                ->all(),
            'services' => $store->services
                ->map(fn (Service $service): array => $this->transformService($service))
                ->values()
                ->all(),
            'reviews' => $reviews
                ->map(fn (Review $review): array => $this->transformReview($review))
                ->values()
                ->all(),
        ];
    }

    private function transformProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'title' => $product->title,
            'description' => str($product->description)->squish()->limit(120)->value(),
            'price' => (float) $product->price,
            'stock' => (int) $product->stock,
            'preparation_days' => (int) $product->preparation_days,
            'craft_name' => $product->craft?->name ?? 'بدون تصنيف',
            'image_url' => $product->primaryAttachment?->url,
            'reviews_count' => (int) ($product->reviews_count ?? 0),
            'average_rating' => round((float) ($product->reviews_avg_rating ?? 0), 1),
        ];
    }

    private function transformService(Service $service): array
    {
        $priceType = $service->price_type instanceof ServicePriceType
            ? $service->price_type
            : ServicePriceType::from((string) $service->price_type);

        return [
            'id' => $service->id,
            'title' => $service->title,
            'description' => str($service->description)->squish()->limit(160)->value(),
            'base_price' => (float) $service->base_price,
            'price_type' => $priceType->value,
            'price_type_label' => $priceType->label(),
            'duration_minutes' => (int) $service->duration_minutes,
            'craft_name' => $service->craft?->name ?? 'بدون تصنيف',
            'reviews_count' => (int) ($service->reviews_count ?? 0),
            'average_rating' => round((float) ($service->reviews_avg_rating ?? 0), 1),
        ];
    }

    private function transformReview(Review $review): array
    {
        return [
            'id' => $review->id,
            'reviewer_name' => $review->reviewer?->name ?? 'عميل المنصة',
            'rating' => $review->rating,
            'comment' => $review->comment,
            'reply' => $review->reply,
            'reviewed_item_title' => $review->product?->title ?? $review->service?->title ?? 'عنصر غير متوفر',
            'created_at' => $review->created_at?->toISOString(),
        ];
    }

    /**
     * @return list<string>
     */
    private function specialtiesForStore(Store $store): array
    {
        $specialties = collect([
            $store->user?->profile?->specialty,
        ])
            ->merge($store->products->pluck('craft.name'))
            ->merge($store->services->pluck('craft.name'))
            ->filter(fn (?string $value): bool => filled($value))
            ->map(fn (string $value): string => trim($value))
            ->unique()
            ->take(4)
            ->values()
            ->all();

        return $specialties;
    }
}
