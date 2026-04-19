<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ServicePriceType;
use App\Http\Controllers\Controller;
use App\Models\Craft;
use App\Models\Review;
use App\Models\Service;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request): Response
    {
        $craftIds = Craft::query()->pluck('id')->map(fn ($id): string => (string) $id)->all();
        $priceTypes = ServicePriceType::values();

        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'status' => in_array(
                $request->string('status')->value(),
                ['all', 'active', 'inactive'],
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
            'price_type' => in_array($request->string('price_type')->value(), $priceTypes, true)
                ? (string) $request->string('price_type')->value()
                : 'all',
        ];

        $services = Service::query()
            ->with([
                'craft:id,name',
                'store:id,user_id,name,is_verified',
                'store.user:id,name,email',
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
            ->when($filters['status'] !== 'all', fn (Builder $query): Builder => $query->where(
                'is_active',
                $filters['status'] === 'active',
            ))
            ->when($filters['verification'] !== 'all', function (Builder $query) use ($filters): void {
                $query->whereHas('store', function (Builder $storeQuery) use ($filters): void {
                    $storeQuery->where(
                        'is_verified',
                        $filters['verification'] === 'verified',
                    );
                });
            })
            ->when($filters['craft'] !== 'all', fn (Builder $query): Builder => $query->where(
                'craft_id',
                (int) $filters['craft'],
            ))
            ->when($filters['price_type'] !== 'all', fn (Builder $query): Builder => $query->where(
                'price_type',
                $filters['price_type'],
            ))
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Service $service): array => [
                'id' => $service->id,
                'title' => $service->title,
                'price_type' => $service->price_type?->value ?? (string) $service->price_type,
                'price_type_label' => $service->price_type?->label() ?? 'غير محدد',
                'base_price' => (float) $service->base_price,
                'duration_minutes' => $service->duration_minutes,
                'is_active' => (bool) $service->is_active,
                'reviews_count' => (int) ($service->reviews_count ?? 0),
                'average_rating' => round((float) ($service->reviews_avg_rating ?? 0), 1),
                'craft_name' => $service->craft?->name,
                'store' => [
                    'id' => $service->store?->id,
                    'name' => $service->store?->name ?? 'متجر غير معروف',
                    'is_verified' => (bool) ($service->store?->is_verified ?? false),
                    'owner_name' => $service->store?->user?->name ?? 'مستخدم غير معروف',
                ],
                'updated_at' => $service->updated_at?->toISOString(),
            ]);

        return Inertia::render('admin/services/index', [
            'services' => $services,
            'filters' => $filters,
            'summary' => [
                'total_services' => Service::query()->count(),
                'active_services' => Service::query()->where('is_active', true)->count(),
                'inactive_services' => Service::query()->where('is_active', false)->count(),
                'verified_store_services' => Service::query()
                    ->whereHas('store', fn (Builder $query): Builder => $query->where('is_verified', true))
                    ->count(),
                'negotiable_services' => Service::query()
                    ->where('price_type', ServicePriceType::Negotiable->value)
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
            'price_type_options' => ServicePriceType::options(),
        ]);
    }

    public function show(Service $service): Response
    {
        $service->load([
            'craft:id,name',
            'store:id,user_id,name,description,is_verified',
            'store.user:id,name,email,phone',
            'reviews' => fn ($query) => $query
                ->with(['reviewer:id,name,email', 'order:id,total_amount,status,created_at'])
                ->latest('id'),
        ]);

        return Inertia::render('admin/services/show', [
            'service' => [
                'id' => $service->id,
                'title' => $service->title,
                'description' => $service->description,
                'price_type' => $service->price_type?->value ?? (string) $service->price_type,
                'price_type_label' => $service->price_type?->label() ?? 'غير محدد',
                'base_price' => (float) $service->base_price,
                'duration_minutes' => $service->duration_minutes,
                'is_active' => (bool) $service->is_active,
                'created_at' => $service->created_at?->toISOString(),
                'updated_at' => $service->updated_at?->toISOString(),
                'craft' => [
                    'id' => $service->craft?->id,
                    'name' => $service->craft?->name ?? 'بدون تصنيف',
                ],
                'store' => [
                    'id' => $service->store?->id,
                    'name' => $service->store?->name ?? 'متجر غير معروف',
                    'description' => $service->store?->description,
                    'is_verified' => (bool) ($service->store?->is_verified ?? false),
                    'owner_name' => $service->store?->user?->name ?? 'مستخدم غير معروف',
                    'owner_email' => $service->store?->user?->email,
                    'owner_phone' => $service->store?->user?->phone,
                ],
                'reviews_summary' => [
                    'count' => $service->reviews->count(),
                    'average_rating' => round((float) ($service->reviews->avg('rating') ?? 0), 1),
                ],
                'reviews' => $service->reviews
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
}
