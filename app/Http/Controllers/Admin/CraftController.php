<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCraftRequest;
use App\Http\Requests\Admin\UpdateCraftRequest;
use App\Models\Craft;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CraftController extends Controller
{
    public function index(Request $request): Response
    {
        $craftIds = Craft::query()
            ->pluck('id')
            ->map(fn ($id): string => (string) $id)
            ->all();

        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'parent' => $this->resolveParentFilter($request, $craftIds),
        ];

        $crafts = Craft::query()
            ->with('parent:id,name')
            ->withCount(['children', 'products', 'services'])
            ->latest('id')
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $search = $filters['search'];

                $query->where(function (Builder $searchQuery) use ($search): void {
                    $searchQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('path', 'like', "%{$search}%")
                        ->orWhereHas('parent', function (Builder $parentQuery) use ($search): void {
                            $parentQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['parent'] !== 'all', function (Builder $query) use ($filters): void {
                if ($filters['parent'] === 'root') {
                    $query->whereNull('parent_id');

                    return;
                }

                $query->where('parent_id', (int) $filters['parent']);
            })
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Craft $craft): array => [
                'id' => $craft->id,
                'name' => $craft->name,
                'slug' => $craft->slug,
                'path' => $craft->path,
                'parent_name' => $craft->parent?->name,
                'children_count' => (int) ($craft->children_count ?? 0),
                'products_count' => (int) ($craft->products_count ?? 0),
                'services_count' => (int) ($craft->services_count ?? 0),
                'created_at' => $craft->created_at?->toISOString(),
            ]);

        return Inertia::render('admin/crafts/index', [
            'crafts' => $crafts,
            'filters' => $filters,
            'summary' => [
                'total_crafts' => Craft::query()->count(),
                'root_crafts' => Craft::query()->whereNull('parent_id')->count(),
                'child_crafts' => Craft::query()->whereNotNull('parent_id')->count(),
                'used_crafts' => Craft::query()
                    ->where(function (Builder $query): void {
                        $query->has('products')->orHas('services');
                    })
                    ->count(),
            ],
            'parent_options' => $this->parentOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/crafts/create', [
            'craft' => null,
            'parent_options' => $this->parentOptions(),
        ]);
    }

    public function store(StoreCraftRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $parent = isset($validated['parent_id'])
            ? Craft::query()->find($validated['parent_id'])
            : null;
        $slug = $this->resolveSlug(
            $validated['name'],
            $validated['slug'] ?? null,
        );

        $craft = Craft::query()->create([
            'name' => $validated['name'],
            'slug' => $slug,
            'parent_id' => $parent?->id,
            'path' => $this->resolvePath($parent, $slug),
        ]);

        return redirect()
            ->route('admin.crafts.edit', $craft)
            ->with('success', 'تم إنشاء الحرفة بنجاح.');
    }

    public function edit(Craft $craft): Response
    {
        return Inertia::render('admin/crafts/edit', [
            'craft' => [
                'id' => $craft->id,
                'name' => $craft->name,
                'slug' => $craft->slug,
                'parent_id' => $craft->parent_id === null
                    ? ''
                    : (string) $craft->parent_id,
                'path' => $craft->path,
            ],
            'parent_options' => $this->parentOptions($craft->id),
        ]);
    }

    public function update(
        UpdateCraftRequest $request,
        Craft $craft,
    ): RedirectResponse {
        $validated = $request->validated();
        $parent = isset($validated['parent_id'])
            ? Craft::query()->find($validated['parent_id'])
            : null;
        $slug = $this->resolveSlug(
            $validated['name'],
            $validated['slug'] ?? null,
            $craft->id,
        );

        $craft->update([
            'name' => $validated['name'],
            'slug' => $slug,
            'parent_id' => $parent?->id,
            'path' => $this->resolvePath($parent, $slug),
        ]);

        return redirect()
            ->route('admin.crafts.edit', $craft)
            ->with('success', 'تم تحديث الحرفة بنجاح.');
    }

    public function destroy(Craft $craft): RedirectResponse
    {
        $craft->loadCount(['children', 'products', 'services']);

        if (
            ($craft->children_count ?? 0) > 0
            || ($craft->products_count ?? 0) > 0
            || ($craft->services_count ?? 0) > 0
        ) {
            return redirect()
                ->route('admin.crafts.index')
                ->with('error', 'لا يمكن حذف الحرفة لأنها مرتبطة بعناصر أخرى.');
        }

        $craft->delete();

        return redirect()
            ->route('admin.crafts.index')
            ->with('success', 'تم حذف الحرفة بنجاح.');
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function parentOptions(?int $excludeId = null): array
    {
        return Craft::query()
            ->when($excludeId !== null, fn (Builder $query): Builder => $query->where('id', '!=', $excludeId))
            ->orderBy('path')
            ->get(['id', 'name', 'path'])
            ->map(fn (Craft $craft): array => [
                'value' => (string) $craft->id,
                'label' => $craft->path ?: $craft->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @param  list<string>  $craftIds
     */
    private function resolveParentFilter(Request $request, array $craftIds): string
    {
        $parent = (string) $request->string('parent')->value();

        if ($parent === 'root') {
            return 'root';
        }

        if (in_array($parent, $craftIds, true)) {
            return $parent;
        }

        return 'all';
    }

    private function resolveSlug(
        string $name,
        ?string $submittedSlug,
        ?int $ignoreId = null,
    ): string {
        $baseSlug = Str::slug($submittedSlug ?: $name);

        if ($baseSlug === '') {
            $baseSlug = 'craft';
        }

        $slug = $baseSlug;
        $counter = 2;

        while (
            Craft::query()
                ->when($ignoreId !== null, fn (Builder $query): Builder => $query->where('id', '!=', $ignoreId))
                ->where('slug', $slug)
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function resolvePath(?Craft $parent, string $slug): string
    {
        if ($parent === null || blank($parent->path)) {
            return $slug;
        }

        return $parent->path.'/'.$slug;
    }
}
