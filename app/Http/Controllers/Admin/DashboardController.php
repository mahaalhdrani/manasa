<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Service;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use App\Models\VerificationRequest;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalUsers = User::query()->count();
        $activeUsers = User::query()->where('is_active', true)->count();
        $pendingVerifications = VerificationRequest::query()
            ->where('status', VerificationStatus::Pending->value)
            ->count();
        $activeSubscriptions = Subscription::query()
            ->where('is_active', true)
            ->count();

        return Inertia::render('admin/dashboard/index', [
            'summary' => [
                'total_users' => $totalUsers,
                'active_users' => $activeUsers,
                'inactive_users' => max($totalUsers - $activeUsers, 0),
                'craftsmen_count' => User::role(UserRole::Craftsman->value)->count(),
                'admins_count' => User::role(UserRole::Admin->value)->count(),
                'customers_count' => User::role(UserRole::Customer->value)->count(),
                'stores_count' => Store::query()->count(),
                'products_count' => Product::query()->count(),
                'services_count' => Service::query()->count(),
                'orders_count' => Order::query()->count(),
                'subscriptions_count' => Subscription::query()->count(),
                'active_subscriptions_count' => $activeSubscriptions,
                'pending_verifications_count' => $pendingVerifications,
            ],
            'recent_users' => User::query()
                ->with('roles:id,name')
                ->latest('id')
                ->limit(6)
                ->get()
                ->map(fn (User $user): array => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_active' => (bool) $user->is_active,
                    'roles' => $user->roles->pluck('name')->values()->all(),
                    'created_at' => $user->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
            'pending_verifications' => VerificationRequest::query()
                ->with([
                    'user:id,name,email,phone',
                    'user.profile:id,user_id,headline,specialty,address',
                ])
                ->where('status', VerificationStatus::Pending->value)
                ->latest('id')
                ->limit(6)
                ->get()
                ->map(fn (VerificationRequest $request): array => [
                    'id' => $request->id,
                    'user_id' => $request->user?->id,
                    'user_name' => $request->user?->name ?? 'مستخدم غير معروف',
                    'email' => $request->user?->email,
                    'headline' => $request->user?->profile?->headline,
                    'specialty' => $request->user?->profile?->specialty,
                    'address' => $request->user?->profile?->address,
                    'created_at' => $request->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
            'expiring_subscriptions' => Subscription::query()
                ->with('store:id,name')
                ->whereDate('end_date', '>=', now()->toDateString())
                ->orderBy('end_date')
                ->limit(6)
                ->get()
                ->map(fn (Subscription $subscription): array => [
                    'id' => $subscription->id,
                    'store_name' => $subscription->store?->name ?? 'متجر غير معروف',
                    'package' => $subscription->package?->value ?? (string) $subscription->package,
                    'package_label' => $subscription->package?->label() ?? 'باقة غير معروفة',
                    'end_date' => $subscription->end_date?->toDateString(),
                    'is_active' => (bool) $subscription->is_active,
                ])
                ->values()
                ->all(),
        ]);
    }
}
