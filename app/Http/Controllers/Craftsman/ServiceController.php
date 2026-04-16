<?php

namespace App\Http\Controllers\Craftsman;

use App\Enums\ServicePriceType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Craftsman\StoreServiceRequest;
use App\Http\Requests\Craftsman\UpdateServiceRequest;
use App\Models\Craft;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $validatedFilters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['all', 'active', 'inactive'])],
            'price_type' => ['nullable', Rule::in(['all', ...ServicePriceType::values()])],
        ]);

        $filters = [
            'search' => trim((string) ($validatedFilters['search'] ?? '')),
            'status' => (string) ($validatedFilters['status'] ?? 'all'),
            'price_type' => (string) ($validatedFilters['price_type'] ?? 'all'),
        ];

        $servicesQuery = $this->craftsmanServicesQuery($craftsmanUser)
            ->with([
                'craft:id,name,slug',
                'store:id,user_id,name,is_verified',
            ]);

        if ($filters['search'] !== '') {
            $servicesQuery->where(function (Builder $query) use ($filters): void {
                $query->where('title', 'like', '%'.$filters['search'].'%')
                    ->orWhere('description', 'like', '%'.$filters['search'].'%');
            });
        }

        if ($filters['status'] === 'active') {
            $servicesQuery->where('is_active', true);
        }

        if ($filters['status'] === 'inactive') {
            $servicesQuery->where('is_active', false);
        }

        if ($filters['price_type'] !== 'all') {
            $servicesQuery->where('price_type', $filters['price_type']);
        }

        $services = $servicesQuery
            ->latest('id')
            ->paginate(9)
            ->withQueryString()
            ->through(fn (Service $service): array => $this->transformServiceSummary($service));

        $summaryQuery = $this->craftsmanServicesQuery($craftsmanUser);

        return Inertia::render('craftsman/services/index', [
            'services' => $services,
            'filters' => $filters,
            'price_type_options' => ServicePriceType::options(),
            'summary' => [
                'total_services' => (clone $summaryQuery)->count(),
                'active_services' => (clone $summaryQuery)->where('is_active', true)->count(),
                'inactive_services' => (clone $summaryQuery)->where('is_active', false)->count(),
                'hourly_services' => (clone $summaryQuery)->where('price_type', ServicePriceType::Hourly->value)->count(),
                'negotiable_services' => (clone $summaryQuery)->where('price_type', ServicePriceType::Negotiable->value)->count(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        return Inertia::render('craftsman/services/create', [
            'crafts' => $this->craftOptions(),
            'price_type_options' => ServicePriceType::options(),
            'store_name' => $craftsmanUser->store?->name
                ?? $craftsmanUser->profile?->business_name
                ?? $craftsmanUser->name,
        ]);
    }

    public function store(StoreServiceRequest $request): RedirectResponse
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $service = $this->resolveCraftsmanStore($craftsmanUser)->services()->create(
            $this->servicePayload($request),
        );

        return redirect()
            ->route('craftsman.services.show', $service)
            ->with('success', 'تم إضافة الخدمة بنجاح.');
    }

    public function show(Request $request, Service $service): Response
    {
        $resolvedService = $this->findCraftsmanServiceOrFail($request, $service)
            ->loadMissing([
                'craft:id,name,slug,path',
                'store:id,user_id,name,description,is_verified',
            ]);

        return Inertia::render('craftsman/services/show', [
            'service' => $this->transformServiceDetails($resolvedService),
        ]);
    }

    public function edit(Request $request, Service $service): Response
    {
        $resolvedService = $this->findCraftsmanServiceOrFail($request, $service)
            ->loadMissing([
                'craft:id,name,slug,path',
                'store:id,user_id,name,is_verified',
            ]);

        return Inertia::render('craftsman/services/edit', [
            'service' => $this->transformServiceDetails($resolvedService),
            'crafts' => $this->craftOptions(),
            'price_type_options' => ServicePriceType::options(),
        ]);
    }

    public function update(UpdateServiceRequest $request, Service $service): RedirectResponse
    {
        $resolvedService = $this->findCraftsmanServiceOrFail($request, $service);
        $resolvedService->update($this->servicePayload($request));

        return redirect()
            ->route('craftsman.services.show', $resolvedService)
            ->with('success', 'تم تحديث بيانات الخدمة بنجاح.');
    }

    public function destroy(Request $request, Service $service): RedirectResponse
    {
        $resolvedService = $this->findCraftsmanServiceOrFail($request, $service);
        $resolvedService->delete();

        return redirect()
            ->route('craftsman.services.index')
            ->with('success', 'تم حذف الخدمة بنجاح.');
    }

    public function toggleAvailability(Request $request, Service $service): RedirectResponse
    {
        $resolvedService = $this->findCraftsmanServiceOrFail($request, $service);
        $resolvedService->update([
            'is_active' => ! $resolvedService->is_active,
        ]);

        $message = $resolvedService->is_active
            ? 'تم تفعيل الخدمة وإتاحتها للعرض.'
            : 'تم إيقاف الخدمة مؤقتاً.';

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

    private function craftsmanServicesQuery(User $craftsmanUser): Builder
    {
        return Service::query()
            ->whereHas('store', fn (Builder $query): Builder => $query->where('user_id', $craftsmanUser->id));
    }

    private function findCraftsmanServiceOrFail(Request $request, Service $service): Service
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        return $this->craftsmanServicesQuery($craftsmanUser)
            ->findOrFail($service->id);
    }

    private function servicePayload(StoreServiceRequest $request): array
    {
        $validated = $request->validated();

        return [
            'craft_id' => (int) $validated['craft_id'],
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'price_type' => $validated['price_type'],
            'base_price' => $validated['base_price'],
            'duration_minutes' => (int) $validated['duration_minutes'],
            'is_active' => (bool) $validated['is_active'],
        ];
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

    private function transformServiceSummary(Service $service): array
    {
        $priceType = $service->price_type instanceof ServicePriceType
            ? $service->price_type
            : ServicePriceType::from((string) $service->price_type);

        return [
            'id' => $service->id,
            'title' => $service->title,
            'price_type' => $priceType->value,
            'price_type_label' => $priceType->label(),
            'base_price' => (float) $service->base_price,
            'duration_minutes' => $service->duration_minutes,
            'is_active' => $service->is_active,
            'updated_at' => $service->updated_at?->toISOString(),
            'craft' => [
                'id' => $service->craft?->id,
                'name' => $service->craft?->name,
                'slug' => $service->craft?->slug,
            ],
        ];
    }

    private function transformServiceDetails(Service $service): array
    {
        return [
            ...$this->transformServiceSummary($service),
            'description' => $service->description,
            'created_at' => $service->created_at?->toISOString(),
            'store' => [
                'id' => $service->store?->id,
                'name' => $service->store?->name,
                'description' => $service->store?->description,
                'is_verified' => $service->store?->is_verified,
            ],
        ];
    }
}
