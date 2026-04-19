<?php

namespace App\Http\Controllers\Front;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Attachment;
use App\Models\Craft;
use App\Models\Product;
use App\Models\Review;
use App\Models\Store;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'craft' => trim((string) $request->string('craft')->value()),
            'verified' => $request->string('verified')->value() === 'verified'
                ? 'verified'
                : 'all',
            'availability' => $request->string('availability')->value() === 'in-stock'
                ? 'in-stock'
                : 'all',
            'sort' => in_array(
                $request->string('sort')->value(),
                ['recommended', 'top-rated', 'price-low', 'price-high', 'newest'],
                true,
            )
                ? (string) $request->string('sort')->value()
                : 'recommended',
        ];

        $productsQuery = $this->publicProductsQuery()
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $searchTerm = $filters['search'];

                $query->where(function (Builder $nestedQuery) use ($searchTerm): void {
                    $nestedQuery
                        ->where('products.title', 'like', "%{$searchTerm}%")
                        ->orWhere('products.description', 'like', "%{$searchTerm}%")
                        ->orWhereHas('craft', fn (Builder $craftQuery): Builder => $craftQuery->where('name', 'like', "%{$searchTerm}%"))
                        ->orWhereHas('store', function (Builder $storeQuery) use ($searchTerm): void {
                            $storeQuery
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
                                });
                        });
                });
            })
            ->when($filters['craft'] !== '', function (Builder $query) use ($filters): void {
                $query->whereHas('craft', fn (Builder $craftQuery): Builder => $craftQuery->where('slug', $filters['craft']));
            })
            ->when($filters['verified'] === 'verified', function (Builder $query): void {
                $query->whereHas('store', fn (Builder $storeQuery): Builder => $storeQuery->where('is_verified', true));
            })
            ->when($filters['availability'] === 'in-stock', function (Builder $query): void {
                $query->where('stock', '>', 0);
            });

        $this->applySort($productsQuery, $filters['sort']);

        $products = $productsQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Product $product): array => $this->transformProductCard($product));

        $crafts = Craft::query()
            ->whereHas('products', function (Builder $query): void {
                $query
                    ->where('is_active', true)
                    ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery));
            })
            ->withCount([
                'products as public_products_count' => function (Builder $query): void {
                    $query
                        ->where('is_active', true)
                        ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery));
                },
            ])
            ->orderByDesc('public_products_count')
            ->orderBy('name')
            ->get()
            ->map(fn (Craft $craft): array => [
                'id' => $craft->id,
                'name' => $craft->name,
                'slug' => $craft->slug,
                'products_count' => (int) ($craft->public_products_count ?? 0),
            ])
            ->values()
            ->all();

        return Inertia::render('front/products/index', [
            'products' => $products,
            'filters' => $filters,
            'summary' => [
                'total_products' => $this->publicProductsQuery()->count(),
                'in_stock_products' => $this->publicProductsQuery()
                    ->where('stock', '>', 0)
                    ->count(),
                'verified_stores' => Store::query()
                    ->where('is_verified', true)
                    ->whereHas('user', fn (Builder $query): Builder => $query->where('is_active', true))
                    ->whereHas('products', fn (Builder $query): Builder => $query->where('is_active', true))
                    ->count(),
                'crafts_count' => count($crafts),
            ],
            'crafts' => $crafts,
        ]);
    }

    public function show(Product $product): Response
    {
        abort_unless($this->isPublicProduct($product), 404);

        $product->load([
            'craft:id,name,slug',
            'attachments' => function ($query): void {
                $query
                    ->select('id', 'file_path', 'attachable_type', 'attachable_id', 'is_primary')
                    ->orderByDesc('is_primary')
                    ->orderBy('id');
            },
            'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            'store' => function ($query): void {
                $query
                    ->select('id', 'user_id', 'name', 'description', 'is_verified')
                    ->with([
                        'user.profile:id,user_id,address,headline,bio,whatsapp,portfolio_url',
                    ])
                    ->withCount([
                        'products as active_products_count' => fn (Builder $productsQuery): Builder => $productsQuery->where('is_active', true),
                        'orders as completed_orders_count' => fn (Builder $ordersQuery): Builder => $ordersQuery->where('status', OrderStatus::Completed->value),
                    ]);
            },
        ]);

        $reviews = $product->reviews()
            ->with('reviewer:id,name')
            ->latest('id')
            ->take(8)
            ->get();

        $relatedProductsQuery = $this->publicProductsQuery()
            ->whereKeyNot($product->id);

        if ($product->craft_id !== null) {
            $relatedProductsQuery->where('craft_id', $product->craft_id);
        }

        $this->applySort($relatedProductsQuery, 'recommended');

        return Inertia::render('front/products/show', [
            'product' => $this->transformProductDetail($product, $reviews),
            'related_products' => $relatedProductsQuery
                ->limit(4)
                ->get()
                ->map(fn (Product $relatedProduct): array => $this->transformProductCard($relatedProduct))
                ->values()
                ->all(),
        ]);
    }

    private function publicProductsQuery(): Builder
    {
        return Product::query()
            ->select('products.*')
            ->where('is_active', true)
            ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery))
            ->with([
                'craft:id,name,slug',
                'store:id,user_id,name,is_verified',
                'store.user.profile:id,user_id,address,headline',
                'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            ])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating');
    }

    private function applyPublicStoreScope(Builder $query): Builder
    {
        return $query->whereHas('user', fn (Builder $userQuery): Builder => $userQuery->where('is_active', true));
    }

    private function isPublicProduct(Product $product): bool
    {
        return Product::query()
            ->whereKey($product->id)
            ->where('is_active', true)
            ->whereHas('store', fn (Builder $storeQuery): Builder => $this->applyPublicStoreScope($storeQuery))
            ->exists();
    }

    private function applySort(Builder $query, string $sort): void
    {
        match ($sort) {
            'top-rated' => $query
                ->orderByDesc('reviews_avg_rating')
                ->orderByDesc('reviews_count')
                ->orderByDesc('products.id'),
            'price-low' => $query
                ->orderBy('products.price')
                ->orderByDesc('products.id'),
            'price-high' => $query
                ->orderByDesc('products.price')
                ->orderByDesc('products.id'),
            'newest' => $query->latest('products.id'),
            default => $query
                ->orderByDesc('reviews_avg_rating')
                ->orderByDesc('reviews_count')
                ->orderByDesc('products.stock')
                ->latest('products.id'),
        };
    }

    /**
     * @return array{
     *     id: int,
     *     title: string,
     *     description: string,
     *     price: float,
     *     stock: int,
     *     is_in_stock: bool,
     *     preparation_days: int,
     *     craft_name: string,
     *     craft_slug: string|null,
     *     image_url: string|null,
     *     average_rating: float,
     *     reviews_count: int,
     *     store: array{
     *         id: int|null,
     *         name: string,
     *         owner_name: string,
     *         location: string,
     *         is_verified: bool
     *     }
     * }
     */
    private function transformProductCard(Product $product): array
    {
        return [
            'id' => $product->id,
            'title' => $product->title,
            'description' => str($product->description)->squish()->limit(140)->value(),
            'price' => (float) $product->price,
            'stock' => (int) $product->stock,
            'is_in_stock' => (int) $product->stock > 0,
            'preparation_days' => (int) $product->preparation_days,
            'craft_name' => $product->craft?->name ?? 'بدون تصنيف',
            'craft_slug' => $product->craft?->slug,
            'image_url' => $product->primaryAttachment?->url,
            'average_rating' => round((float) ($product->reviews_avg_rating ?? 0), 1),
            'reviews_count' => (int) ($product->reviews_count ?? 0),
            'store' => [
                'id' => $product->store?->id,
                'name' => $product->store?->name ?? 'متجر غير معروف',
                'owner_name' => $product->store?->user?->name ?? 'حرفي المنصة',
                'location' => $product->store?->user?->profile?->address ?? 'اليمن',
                'is_verified' => (bool) ($product->store?->is_verified ?? false),
            ],
        ];
    }

    /**
     * @param  Collection<int, Review>  $reviews
     * @return array{
     *     id: int,
     *     title: string,
     *     description: string,
     *     price: float,
     *     stock: int,
     *     is_in_stock: bool,
     *     preparation_days: int,
     *     craft_name: string,
     *     craft_slug: string|null,
     *     image_url: string|null,
     *     average_rating: float,
     *     reviews_count: int,
     *     images: list<array{id: int, url: string, is_primary: bool}>,
     *     attributes: list<array{name: string, value: string}>,
     *     store: array{
     *         id: int|null,
     *         name: string,
     *         owner_name: string,
     *         location: string,
     *         headline: string|null,
     *         description: string|null,
     *         whatsapp: string|null,
     *         portfolio_url: string|null,
     *         is_verified: bool,
     *         active_products_count: int,
     *         completed_orders_count: int
     *     },
     *     reviews: list<array{
     *         id: int,
     *         reviewer_name: string,
     *         rating: int,
     *         comment: string,
     *         reply: string|null,
     *         created_at: string|null
     *     }>
     * }
     */
    private function transformProductDetail(Product $product, Collection $reviews): array
    {
        return [
            'id' => $product->id,
            'title' => $product->title,
            'description' => $product->description,
            'price' => (float) $product->price,
            'stock' => (int) $product->stock,
            'is_in_stock' => (int) $product->stock > 0,
            'preparation_days' => (int) $product->preparation_days,
            'craft_name' => $product->craft?->name ?? 'بدون تصنيف',
            'craft_slug' => $product->craft?->slug,
            'image_url' => $product->primaryAttachment?->url,
            'average_rating' => round((float) $product->reviews()->avg('rating'), 1),
            'reviews_count' => $product->reviews()->count(),
            'images' => $product->attachments
                ->map(fn (Attachment $attachment): array => [
                    'id' => $attachment->id,
                    'url' => $attachment->url,
                    'is_primary' => (bool) $attachment->is_primary,
                ])
                ->values()
                ->all(),
            'attributes' => $this->normalizeAttributes($product->attributes),
            'store' => [
                'id' => $product->store?->id,
                'name' => $product->store?->name ?? 'متجر غير معروف',
                'owner_name' => $product->store?->user?->name ?? 'حرفي المنصة',
                'location' => $product->store?->user?->profile?->address ?? 'اليمن',
                'headline' => $product->store?->user?->profile?->headline,
                'description' => $product->store?->description,
                'whatsapp' => $product->store?->user?->profile?->whatsapp,
                'portfolio_url' => $product->store?->user?->profile?->portfolio_url,
                'is_verified' => (bool) ($product->store?->is_verified ?? false),
                'active_products_count' => (int) ($product->store?->active_products_count ?? 0),
                'completed_orders_count' => (int) ($product->store?->completed_orders_count ?? 0),
            ],
            'reviews' => $reviews
                ->map(fn (Review $review): array => [
                    'id' => $review->id,
                    'reviewer_name' => $review->reviewer?->name ?? 'عميل المنصة',
                    'rating' => (int) $review->rating,
                    'comment' => $review->comment,
                    'reply' => $review->reply,
                    'created_at' => $review->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
        ];
    }

    /**
     * @return list<array{name: string, value: string}>
     */
    private function normalizeAttributes(mixed $attributes): array
    {
        if (! is_array($attributes)) {
            return [];
        }

        return collect($attributes)
            ->map(function (mixed $attribute): ?array {
                if (! is_array($attribute)) {
                    return null;
                }

                $name = trim((string) ($attribute['name'] ?? ''));
                $value = trim((string) ($attribute['value'] ?? ''));

                if ($name === '' || $value === '') {
                    return null;
                }

                return [
                    'name' => $name,
                    'value' => $value,
                ];
            })
            ->filter()
            ->values()
            ->all();
    }
}
