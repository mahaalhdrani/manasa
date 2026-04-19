<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SubscriptionPackage;
use App\Http\Controllers\Controller;
use App\Models\Subscription;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubscriptionController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'package' => $this->resolvePackageFilter($request),
            'status' => in_array(
                $request->string('status')->value(),
                ['all', 'active', 'expiring', 'expired', 'inactive'],
                true,
            )
                ? (string) $request->string('status')->value()
                : 'all',
        ];

        $subscriptionsQuery = Subscription::query()
            ->with([
                'store:id,user_id,name,is_verified',
                'store.user:id,name,email,phone',
            ])
            ->latest('id')
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $search = $filters['search'];

                $query->whereHas('store', function (Builder $storeQuery) use ($search): void {
                    $storeQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhereHas('user', function (Builder $userQuery) use ($search): void {
                            $userQuery
                                ->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['package'] !== 'all', function (Builder $query) use ($filters): void {
                $query->where('package', $filters['package']);
            })
            ->when($filters['status'] !== 'all', function (Builder $query) use ($filters): void {
                $today = today()->toDateString();
                $expiringDate = today()->addDays(7)->toDateString();

                match ($filters['status']) {
                    'active' => $query
                        ->where('is_active', true)
                        ->whereDate('end_date', '>', $expiringDate),
                    'expiring' => $query
                        ->where('is_active', true)
                        ->whereDate('end_date', '>=', $today)
                        ->whereDate('end_date', '<=', $expiringDate),
                    'expired' => $query->whereDate('end_date', '<', $today),
                    'inactive' => $query
                        ->where('is_active', false)
                        ->whereDate('end_date', '>=', $today),
                    default => null,
                };
            });

        $subscriptions = $subscriptionsQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Subscription $subscription): array => $this->transformSubscription($subscription));

        $today = today()->toDateString();
        $expiringDate = today()->addDays(7)->toDateString();

        return Inertia::render('admin/subscriptions/index', [
            'subscriptions' => $subscriptions,
            'filters' => $filters,
            'summary' => [
                'total' => Subscription::query()->count(),
                'active' => Subscription::query()
                    ->where('is_active', true)
                    ->whereDate('end_date', '>', $expiringDate)
                    ->count(),
                'expiring' => Subscription::query()
                    ->where('is_active', true)
                    ->whereDate('end_date', '>=', $today)
                    ->whereDate('end_date', '<=', $expiringDate)
                    ->count(),
                'expired' => Subscription::query()
                    ->whereDate('end_date', '<', $today)
                    ->count(),
                'total_revenue' => (float) Subscription::query()->sum('amount'),
            ],
            'package_options' => collect(SubscriptionPackage::options())
                ->map(fn (array $option): array => [
                    'value' => $option['value'],
                    'label' => $option['label'],
                ])
                ->values()
                ->all(),
        ]);
    }

    private function resolvePackageFilter(Request $request): string
    {
        $package = (string) $request->string('package')->value();

        if (in_array($package, SubscriptionPackage::values(), true)) {
            return $package;
        }

        return 'all';
    }

    /**
     * @return array{
     *     id: int,
     *     package: string,
     *     package_label: string,
     *     amount: float,
     *     start_date: string|null,
     *     end_date: string|null,
     *     is_active: bool,
     *     status: string,
     *     status_label: string,
     *     days_remaining: int,
     *     store: array{
     *         id: int|null,
     *         name: string,
     *         is_verified: bool,
     *         owner_id: int|null,
     *         owner_name: string,
     *         owner_email: string|null
     *     }
     * }
     */
    private function transformSubscription(Subscription $subscription): array
    {
        $package = $subscription->package instanceof SubscriptionPackage
            ? $subscription->package
            : SubscriptionPackage::from((string) $subscription->package);
        $status = $this->subscriptionStatus($subscription);

        return [
            'id' => $subscription->id,
            'package' => $package->value,
            'package_label' => $package->label(),
            'amount' => (float) $subscription->amount,
            'start_date' => $subscription->start_date?->toDateString(),
            'end_date' => $subscription->end_date?->toDateString(),
            'is_active' => (bool) $subscription->is_active,
            'status' => $status,
            'status_label' => $this->subscriptionStatusLabel($status),
            'days_remaining' => $subscription->end_date !== null
                ? max(0, today()->diffInDays($subscription->end_date, false) + 1)
                : 0,
            'store' => [
                'id' => $subscription->store?->id,
                'name' => $subscription->store?->name ?? 'متجر غير معروف',
                'is_verified' => (bool) ($subscription->store?->is_verified ?? false),
                'owner_id' => $subscription->store?->user?->id,
                'owner_name' => $subscription->store?->user?->name ?? 'مستخدم غير معروف',
                'owner_email' => $subscription->store?->user?->email,
            ],
        ];
    }

    private function subscriptionStatus(Subscription $subscription): string
    {
        if ($subscription->end_date !== null && $subscription->end_date->isBefore(today())) {
            return 'expired';
        }

        if (! $subscription->is_active) {
            return 'inactive';
        }

        if ($subscription->end_date !== null && $subscription->end_date->lte(today()->addDays(7))) {
            return 'expiring';
        }

        return 'active';
    }

    private function subscriptionStatusLabel(string $status): string
    {
        return match ($status) {
            'active' => 'نشط',
            'expiring' => 'ينتهي قريبًا',
            'expired' => 'منتهي',
            'inactive' => 'غير نشط',
            default => 'غير معروف',
        };
    }
}
