<?php

namespace App\Http\Controllers\Craftsman;

use App\Http\Controllers\Controller;
use App\Http\Requests\Craftsman\StoreProductRequest;
use App\Http\Requests\Craftsman\UpdateProductRequest;
use App\Models\Attachment;
use App\Models\Craft;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $validatedFilters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['all', 'active', 'inactive', 'out_of_stock'])],
        ]);

        $filters = [
            'search' => trim((string) ($validatedFilters['search'] ?? '')),
            'status' => (string) ($validatedFilters['status'] ?? 'all'),
        ];

        $productsQuery = $this->craftsmanProductsQuery($craftsmanUser)
            ->with([
                'craft:id,name,slug',
                'store:id,user_id,name,is_verified',
                'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            ]);

        if ($filters['search'] !== '') {
            $productsQuery->where(function (Builder $query) use ($filters): void {
                $query->where('title', 'like', '%'.$filters['search'].'%')
                    ->orWhere('description', 'like', '%'.$filters['search'].'%');
            });
        }

        if ($filters['status'] === 'active') {
            $productsQuery->where('is_active', true);
        }

        if ($filters['status'] === 'inactive') {
            $productsQuery->where('is_active', false);
        }

        if ($filters['status'] === 'out_of_stock') {
            $productsQuery->where('stock', 0);
        }

        $products = $productsQuery
            ->latest('id')
            ->paginate(9)
            ->withQueryString()
            ->through(fn (Product $product): array => $this->transformProductSummary($product));

        $summaryQuery = $this->craftsmanProductsQuery($craftsmanUser);

        return Inertia::render('craftsman/products/index', [
            'products' => $products,
            'filters' => $filters,
            'summary' => [
                'total_products' => (clone $summaryQuery)->count(),
                'active_products' => (clone $summaryQuery)->where('is_active', true)->count(),
                'inactive_products' => (clone $summaryQuery)->where('is_active', false)->count(),
                'out_of_stock_products' => (clone $summaryQuery)->where('stock', 0)->count(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        return Inertia::render('craftsman/products/create', [
            'crafts' => $this->craftOptions(),
            'store_name' => $craftsmanUser->store?->name
                ?? $craftsmanUser->profile?->business_name
                ?? $craftsmanUser->name,
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $product = $this->resolveCraftsmanStore($craftsmanUser)->products()->create(
            $this->productPayload($request),
        );
        $this->syncProductImages($product, $request);

        return redirect()
            ->route('craftsman.products.show', $product)
            ->with('success', 'تم إضافة المنتج بنجاح.');
    }

    public function show(Request $request, Product $product): Response
    {
        $resolvedProduct = $this->findCraftsmanProductOrFail($request, $product)
            ->loadMissing([
                'craft:id,name,slug,path',
                'store:id,user_id,name,description,is_verified',
                'attachments:id,file_path,attachable_type,attachable_id,is_primary',
                'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            ]);

        return Inertia::render('craftsman/products/show', [
            'product' => $this->transformProductDetails($resolvedProduct),
        ]);
    }

    public function edit(Request $request, Product $product): Response
    {
        $resolvedProduct = $this->findCraftsmanProductOrFail($request, $product)
            ->loadMissing([
                'craft:id,name,slug,path',
                'store:id,user_id,name,is_verified',
                'attachments:id,file_path,attachable_type,attachable_id,is_primary',
                'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            ]);

        return Inertia::render('craftsman/products/edit', [
            'product' => $this->transformProductDetails($resolvedProduct),
            'crafts' => $this->craftOptions(),
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $resolvedProduct = $this->findCraftsmanProductOrFail($request, $product);
        $resolvedProduct->update($this->productPayload($request));
        $this->syncProductImages($resolvedProduct, $request);

        return redirect()
            ->route('craftsman.products.show', $resolvedProduct)
            ->with('success', 'تم تحديث بيانات المنتج بنجاح.');
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        $resolvedProduct = $this->findCraftsmanProductOrFail($request, $product);
        $resolvedProduct->delete();

        return redirect()
            ->route('craftsman.products.index')
            ->with('success', 'تم حذف المنتج بنجاح.');
    }

    public function toggleAvailability(Request $request, Product $product): RedirectResponse
    {
        $resolvedProduct = $this->findCraftsmanProductOrFail($request, $product);
        $resolvedProduct->update([
            'is_active' => ! $resolvedProduct->is_active,
        ]);

        $message = $resolvedProduct->is_active
            ? 'تم تفعيل المنتج وإتاحته للعرض.'
            : 'تم إيقاف المنتج مؤقتاً.';

        return back()->with('success', $message);
    }

    private function craftOptions(): array
    {
        return Craft::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'path'])
            ->map(static fn (Craft $craft): array => [
                'id' => $craft->id,
                'name' => $craft->name,
                'slug' => $craft->slug,
                'path' => $craft->path,
            ])
            ->all();
    }

    private function craftsmanProductsQuery(User $craftsmanUser): Builder
    {
        return Product::query()
            ->whereHas('store', fn (Builder $query): Builder => $query->where('user_id', $craftsmanUser->id));
    }

    private function findCraftsmanProductOrFail(Request $request, Product $product): Product
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        return $this->craftsmanProductsQuery($craftsmanUser)
            ->findOrFail($product->id);
    }

    private function productPayload(StoreProductRequest $request): array
    {
        $validated = $request->validated();

        return [
            'craft_id' => (int) $validated['craft_id'],
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'],
            'stock' => (int) $validated['stock'],
            'preparation_days' => (int) $validated['preparation_days'],
            'attributes' => $this->normalizeAttributes($validated['attributes'] ?? []),
            'is_active' => (bool) $validated['is_active'],
        ];
    }

    private function normalizeAttributes(array $attributes): ?array
    {
        $normalizedAttributes = collect($attributes)
            ->map(static fn (array $attribute): array => [
                'name' => trim((string) ($attribute['name'] ?? '')),
                'value' => trim((string) ($attribute['value'] ?? '')),
            ])
            ->filter(static fn (array $attribute): bool => $attribute['name'] !== '' && $attribute['value'] !== '')
            ->values()
            ->all();

        return $normalizedAttributes === [] ? null : $normalizedAttributes;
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

    private function transformProductSummary(Product $product): array
    {
        return [
            'id' => $product->id,
            'title' => $product->title,
            'price' => (float) $product->price,
            'stock' => $product->stock,
            'preparation_days' => $product->preparation_days,
            'is_active' => $product->is_active,
            'updated_at' => $product->updated_at?->toISOString(),
            'primary_image_url' => $product->primaryAttachment?->url,
            'craft' => [
                'id' => $product->craft?->id,
                'name' => $product->craft?->name,
                'slug' => $product->craft?->slug,
            ],
        ];
    }

    private function transformProductDetails(Product $product): array
    {
        return [
            ...$this->transformProductSummary($product),
            'description' => $product->description,
            'created_at' => $product->created_at?->toISOString(),
            'attributes' => collect($product->attributes ?? [])
                ->map(static fn (array $attribute): array => [
                    'name' => (string) ($attribute['name'] ?? ''),
                    'value' => (string) ($attribute['value'] ?? ''),
                ])
                ->filter(static fn (array $attribute): bool => $attribute['name'] !== '' && $attribute['value'] !== '')
                ->values()
                ->all(),
            'images' => $product->attachments
                ->map(static fn (Attachment $attachment): array => [
                    'id' => $attachment->id,
                    'file_path' => $attachment->file_path,
                    'url' => $attachment->url,
                    'is_primary' => $attachment->is_primary,
                ])
                ->sortByDesc('is_primary')
                ->values()
                ->all(),
            'store' => [
                'id' => $product->store?->id,
                'name' => $product->store?->name,
                'description' => $product->store?->description,
                'is_verified' => $product->store?->is_verified,
            ],
        ];
    }

    private function syncProductImages(Product $product, StoreProductRequest $request): void
    {
        $product->loadMissing('attachments');

        if ($request instanceof UpdateProductRequest) {
            $keptImageIds = collect($request->input('existing_image_ids', []))
                ->map(static fn (int|string $imageId): int => (int) $imageId)
                ->filter()
                ->values()
                ->all();

            $product->attachments
                ->reject(static fn (Attachment $attachment): bool => in_array($attachment->id, $keptImageIds, true))
                ->each(fn (Attachment $attachment): ?bool => $attachment->delete());
        }

        $createdAttachments = collect();

        foreach ($request->file('images', []) as $imageIndex => $image) {
            if (! $image instanceof UploadedFile) {
                continue;
            }

            $storedPath = $image->store('products/'.$product->id, 'public');

            $createdAttachment = $product->attachments()->create([
                'file_path' => $storedPath,
                'is_primary' => false,
            ]);

            $createdAttachments->put((int) $imageIndex, $createdAttachment);
        }

        $remainingAttachments = $product->attachments()->get();

        if ($remainingAttachments->isEmpty()) {
            return;
        }

        $selectedPrimaryAttachmentId = null;
        $primaryExistingImageId = (int) $request->input('primary_existing_image_id');

        if (
            $primaryExistingImageId > 0 &&
            $remainingAttachments->contains('id', $primaryExistingImageId)
        ) {
            $selectedPrimaryAttachmentId = $primaryExistingImageId;
        }

        $primaryNewImageIndex = $request->filled('primary_new_image_index')
            ? (int) $request->input('primary_new_image_index')
            : null;

        if (
            $selectedPrimaryAttachmentId === null &&
            $primaryNewImageIndex !== null &&
            $createdAttachments->has($primaryNewImageIndex)
        ) {
            $selectedPrimaryAttachmentId = $createdAttachments
                ->get($primaryNewImageIndex)
                ?->id;
        }

        if ($selectedPrimaryAttachmentId === null) {
            $selectedPrimaryAttachmentId = $remainingAttachments
                ->firstWhere('is_primary', true)
                ?->id;
        }

        if ($selectedPrimaryAttachmentId === null) {
            $selectedPrimaryAttachmentId = $remainingAttachments->first()?->id;
        }

        $product->attachments()->update(['is_primary' => false]);
        $product->attachments()
            ->whereKey($selectedPrimaryAttachmentId)
            ->update(['is_primary' => true]);
    }
}
