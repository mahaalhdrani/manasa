<?php

namespace App\Http\Controllers\Craftsman;

use App\Enums\SubscriptionPackage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Craftsman\RenewSubscriptionRequest;
use App\Models\Review;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubscriptionController extends Controller
{
    public function index(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $this->syncSubscriptionStatuses($store);

        $subscriptions = $store->subscriptions()
            ->latest('id')
            ->paginate(8)
            ->withQueryString()
            ->through(fn (Subscription $subscription): array => $this->transformSubscription($subscription));

        return Inertia::render('craftsman/subscription/index', [
            'current_subscription' => $this->currentSubscriptionData($store),
            'subscriptions' => $subscriptions,
            'package_options' => SubscriptionPackage::options(),
            'recommended_package' => $this->recommendedPackage($store)->value,
            'usage_summary' => $this->usageSummary($store),
        ]);
    }

    public function renew(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $this->syncSubscriptionStatuses($store);

        return Inertia::render('craftsman/subscription/renew', [
            'current_subscription' => $this->currentSubscriptionData($store),
            'package_options' => SubscriptionPackage::options(),
            'recommended_package' => $this->recommendedPackage($store)->value,
            'usage_summary' => $this->usageSummary($store),
        ]);
    }

    public function store(RenewSubscriptionRequest $request): RedirectResponse
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $package = SubscriptionPackage::from($request->validated('package'));

        $this->syncSubscriptionStatuses($store);

        $store->subscriptions()
            ->where('is_active', true)
            ->update(['is_active' => false]);

        $store->subscriptions()->create([
            'package' => $package->value,
            'amount' => $package->amount(),
            'start_date' => today()->toDateString(),
            'end_date' => today()->addDays($package->durationDays() - 1)->toDateString(),
            'is_active' => true,
        ]);

        return redirect()
            ->route('craftsman.subscription.index')
            ->with('success', "تم تفعيل {$package->label()} بنجاح.");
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

    private function syncSubscriptionStatuses(Store $store): void
    {
        $store->subscriptions()
            ->where('is_active', true)
            ->whereDate('end_date', '<', today()->toDateString())
            ->update(['is_active' => false]);
    }

    private function currentSubscriptionData(Store $store): ?array
    {
        $subscription = $store->subscriptions()
            ->latest('id')
            ->first();

        if (! $subscription instanceof Subscription) {
            return null;
        }

        return $this->transformSubscription($subscription);
    }

    private function recommendedPackage(Store $store): SubscriptionPackage
    {
        $ordersCount = $store->orders()->count();
        $itemsCount = $store->products()->count() + $store->services()->count();
        $reviewsCount = Review::query()
            ->whereHas('order', fn ($query) => $query->where('store_id', $store->id))
            ->count();

        if ($ordersCount >= 15 || $reviewsCount >= 10) {
            return SubscriptionPackage::Premium;
        }

        if ($ordersCount >= 6 || $itemsCount >= 8) {
            return SubscriptionPackage::Growth;
        }

        return SubscriptionPackage::Basic;
    }

    private function usageSummary(Store $store): array
    {
        return [
            'products_count' => $store->products()->count(),
            'services_count' => $store->services()->count(),
            'orders_count' => $store->orders()->count(),
            'reviews_count' => Review::query()
                ->whereHas('order', fn ($query) => $query->where('store_id', $store->id))
                ->count(),
            'total_revenue' => (float) $store->orders()
                ->where('status', 'completed')
                ->sum('total_amount'),
        ];
    }

    private function transformSubscription(Subscription $subscription): array
    {
        $package = $subscription->package instanceof SubscriptionPackage
            ? $subscription->package
            : SubscriptionPackage::from((string) $subscription->package);
        $isExpired = $subscription->end_date?->isBefore(today()) ?? false;
        $statusLabel = $subscription->is_active && ! $isExpired
            ? 'نشطة'
            : ($isExpired ? 'منتهية' : 'سابقة');
        $daysRemaining = $subscription->end_date !== null
            ? max(0, today()->diffInDays($subscription->end_date, false) + 1)
            : 0;

        return [
            'id' => $subscription->id,
            'package' => $package->value,
            'package_label' => $package->label(),
            'amount' => (float) $subscription->amount,
            'description' => $package->description(),
            'features' => $package->features(),
            'start_date' => $subscription->start_date?->toDateString(),
            'end_date' => $subscription->end_date?->toDateString(),
            'is_active' => $subscription->is_active && ! $isExpired,
            'status_label' => $statusLabel,
            'days_remaining' => $daysRemaining,
        ];
    }
}
