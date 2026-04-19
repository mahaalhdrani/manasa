<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Craft;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $craftIds = Craft::query()->pluck('id')->map(fn ($id): string => (string) $id)->all();

        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'status' => in_array(
                $request->string('status')->value(),
                ['all', 'active', 'inactive', 'out_of_stock'],
                true,
            )
                ? (string) $request->string('status')->value()
                : 'all',
            'verification' => in_array(
                $request->string('verification')->value(),
                ['all', 'verified', 'unverified'],
                true,
            )
                ? (string) $request->string('verification')->value()
                : 'all',
            'craft' => in_array($request->string('craft')->value(), $craftIds, true)
                ? (string) $request->string('craft')->value()
                : 'all',
        ];

        $productsQuery = Product::query()
            ->with([
                'craft:id,name',
                'store:id,user_id,name,is_verified',
                'store.user:id,name,email',
                'primaryAttachment:id,attachable_id,attachable_type,file_path,is_primary',
            ])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->latest('id')
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $search = $filters['search'];

                $query->where(function (Builder $searchQuery) use ($search): void {
                    $searchQuery
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhereHas('store', function (Builder $storeQuery) use ($search): void {
                            $storeQuery
                                ->where('name', 'like', "%{$search}%")
                                ->orWhereHas('user', function (Builder $userQuery) use ($search): void {
                                    $userQuery
                                        ->where('name', 'like', "%{$search}%")
                                        ->orWhere('email', 'like', "%{$search}%");
                                });
                        });
                });
            })
            ->when($filters['status'] !== 'all', function (Builder $query) use ($filters): void {
                match ($filters['status']) {
                    'active' => $query->where('is_active', true),
                    'inactive' => $query->where('is_active', false),
                    'out_of_stock' => $query->where('stock', '<=', 0),
                    default => null,
                };
            })
            ->when($filters['verification'] !== 'all', function (Builder $query) use ($filters): void {
                $query->whereHas('store', function (Builder $storeQuery) use ($filters): void {
                    $storeQuery->where(
                        'is_verified',
                        $filters['verification'] === 'verified',
                    );
                });
            })
            ->when($filters['craft'] !== 'all', function (Builder $query) use ($filters): void {
                $query->where('craft_id', (int) $filters['craft']);
            });

        $products = $productsQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Product $product): array => $this->transformProductSummary($product));

        return Inertia::render('admin/products/index', [
            'products' => $products,
            'filters' => $filters,
            'summary' => [
                'total_products' => Product::query()->count(),
                'active_products' => Product::query()->where('is_active', true)->count(),
                'inactive_products' => Product::query()->where('is_active', false)->count(),
                'out_of_stock_products' => Product::query()->where('stock', '<=', 0)->count(),
                'verified_store_products' => Product::query()
                    ->whereHas('store', fn (Builder $query): Builder => $query->where('is_verified', true))
                    ->count(),
            ],
            'craft_options' => Craft::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (Craft $craft): array => [
                    'value' => (string) $craft->id,
                    'label' => $craft->name,
                ])
                ->values()
                ->all(),
        ]);
    }

    public function show(Product $product): Response
    {
        $product->load([
            'craft:id,name',
            'store:id,user_id,name,description,is_verified',
            'store.user:id,name,email,phone',
            'attachments:id,attachable_id,attachable_type,file_path,is_primary',
            'reviews' => fn ($query) => $query
                ->with(['reviewer:id,name,email', 'order:id,total_amount,status,created_at'])
                ->latest('id'),
        ]);

        return Inertia::render('admin/products/show', [
            'product' => [
                'id' => $product->id,
                'title' => $product->title,
                'description' => $product->description,
                'price' => (float) $product->price,
                'stock' => $product->stock,
                'preparation_days' => $product->preparation_days,
                'is_active' => (bool) $product->is_active,
                'attributes' => $product->attributes ?? [],
                'craft' => [
                    'id' => $product->craft?->id,
                    'name' => $product->craft?->name ?? 'بدون تصنيف',
                ],
                'store' => [
                    'id' => $product->store?->id,
                    'name' => $product->store?->name ?? 'متجر غير معروف',
                    'description' => $product->store?->description,
                    'is_verified' => (bool) ($product->store?->is_verified ?? false),
                    'owner_name' => $product->store?->user?->name ?? 'مستخدم غير معروف',
                    'owner_email' => $product->store?->user?->email,
                    'owner_phone' => $product->store?->user?->phone,
                ],
                'images' => $product->attachments
                    ->map(fn ($attachment): array => [
                        'id' => $attachment->id,
                        'url' => $attachment->url,
                        'is_primary' => (bool) $attachment->is_primary,
                    ])
                    ->values()
                    ->all(),
                'reviews_summary' => [
                    'count' => $product->reviews->count(),
                    'average_rating' => round((float) ($product->reviews->avg('rating') ?? 0), 1),
                ],
                'reviews' => $product->reviews
                    ->map(fn (Review $review): array => [
                        'id' => $review->id,
                        'rating' => $review->rating,
                        'comment' => $review->comment,
                        'reply' => $review->reply,
                        'reviewer_name' => $review->reviewer?->name ?? $review->reviewer?->email ?? 'مستخدم غير معروف',
                        'order_total_amount' => (float) ($review->order?->total_amount ?? 0),
                        'order_status_label' => $review->order?->status?->label() ?? 'غير معروف',
                        'created_at' => $review->created_at?->toISOString(),
                    ])
                    ->values()
                    ->all(),
            ],
        ]);
    }

    /**
     * @return array{
     *     id: int,
     *     title: string,
     *     price: float,
     *     stock: int,
     *     preparation_days: int,
     *     is_active: bool,
     *     reviews_count: int,
     *     average_rating: float,
     *     primary_image_url: string|null,
     *     craft_name: string|null,
     *     store: array{
     *         id: int|null,
     *         name: string,
     *         is_verified: bool,
     *         owner_name: string
     *     },
     *     updated_at: string|null
     * }
     */
    private function transformProductSummary(Product $product): array
    {
        return [
            'id' => $product->id,
            'title' => $product->title,
            'price' => (float) $product->price,
            'stock' => $product->stock,
            'preparation_days' => $product->preparation_days,
            'is_active' => (bool) $product->is_active,
            'reviews_count' => (int) ($product->reviews_count ?? 0),
            'average_rating' => round((float) ($product->reviews_avg_rating ?? 0), 1),
            'primary_image_url' => $product->primaryAttachment?->url,
            'craft_name' => $product->craft?->name,
            'store' => [
                'id' => $product->store?->id,
                'name' => $product->store?->name ?? 'متجر غير معروف',
                'is_verified' => (bool) ($product->store?->is_verified ?? false),
                'owner_name' => $product->store?->user?->name ?? 'مستخدم غير معروف',
            ],
            'updated_at' => $product->updated_at?->toISOString(),
        ];
    }
}
