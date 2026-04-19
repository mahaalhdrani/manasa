<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'role' => $this->resolveRoleFilter($request),
            'status' => in_array(
                $request->string('status')->value(),
                ['all', 'active', 'inactive'],
                true,
            )
                ? (string) $request->string('status')->value()
                : 'all',
        ];

        $usersQuery = User::query()
            ->with([
                'profile:id,user_id,headline,specialty',
                'roles:id,name',
                'store:id,user_id,name,is_verified',
            ])
            ->latest()
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $search = $filters['search'];

                $query->where(function (Builder $searchQuery) use ($search): void {
                    $searchQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhereHas('profile', function (Builder $profileQuery) use ($search): void {
                            $profileQuery
                                ->where('headline', 'like', "%{$search}%")
                                ->orWhere('specialty', 'like', "%{$search}%");
                        })
                        ->orWhereHas('store', function (Builder $storeQuery) use ($search): void {
                            $storeQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['role'] !== 'all', function (Builder $query) use ($filters): void {
                $query->role($filters['role']);
            })
            ->when($filters['status'] !== 'all', function (Builder $query) use ($filters): void {
                $query->where('is_active', $filters['status'] === 'active');
            });

        $users = $usersQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $user): array => $this->transformUserSummary($user));

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => $filters,
            'summary' => [
                'total_users' => User::query()->count(),
                'active_users' => User::query()->where('is_active', true)->count(),
                'inactive_users' => User::query()->where('is_active', false)->count(),
                'admins_count' => User::role(UserRole::Admin->value)->count(),
                'craftsmen_count' => User::role(UserRole::Craftsman->value)->count(),
                'customers_count' => User::role(UserRole::Customer->value)->count(),
            ],
            'role_options' => $this->roleOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/create', [
            'role_options' => $this->roleOptions(),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => blank($validated['phone'] ?? null) ? null : $validated['phone'],
            'password' => $validated['password'],
            'is_active' => (bool) $validated['is_active'],
        ]);

        $user->assignRole((string) $validated['role']);
        $user->profile()->updateOrCreate([], [
            'name' => $validated['name'],
        ]);

        return redirect()
            ->route('admin.users.show', $user)
            ->with('success', 'تم إنشاء المستخدم بنجاح.');
    }

    public function show(User $user): Response
    {
        $user->load([
            'profile',
            'roles:id,name',
            'store.activeSubscription',
        ]);

        if ($user->store !== null) {
            $user->store->loadCount(['products', 'services', 'orders', 'subscriptions']);
        }

        $buyerOrdersQuery = $user->orders()
            ->with('store:id,name')
            ->latest('id');
        $latestVerificationRequest = $user->verificationRequests()
            ->latest('id')
            ->first();

        return Inertia::render('admin/users/show', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'is_active' => (bool) $user->is_active,
                'roles' => $user->roles->pluck('name')->values()->all(),
                'role_labels' => $user->roles
                    ->pluck('name')
                    ->map(fn (string $role): string => $this->roleLabel($role))
                    ->values()
                    ->all(),
                'created_at' => $user->created_at?->toISOString(),
                'profile' => [
                    'headline' => $user->profile?->headline,
                    'specialty' => $user->profile?->specialty,
                    'address' => $user->profile?->address,
                    'bio' => $user->profile?->bio,
                    'business_name' => $user->profile?->business_name,
                    'experience_years' => $user->profile?->experience_years,
                    'portfolio_url' => $user->profile?->portfolio_url,
                    'whatsapp' => $user->profile?->whatsapp,
                ],
                'buyer_summary' => [
                    'orders_count' => (clone $buyerOrdersQuery)->count(),
                    'completed_orders_count' => (clone $buyerOrdersQuery)
                        ->where('status', OrderStatus::Completed->value)
                        ->count(),
                    'pending_orders_count' => (clone $buyerOrdersQuery)
                        ->where('status', OrderStatus::Pending->value)
                        ->count(),
                    'total_spent' => (float) (clone $buyerOrdersQuery)
                        ->where('status', OrderStatus::Completed->value)
                        ->sum('total_amount'),
                    'recent_orders' => $buyerOrdersQuery
                        ->limit(5)
                        ->get()
                        ->map(function (Order $order): array {
                            $status = $order->status instanceof OrderStatus
                                ? $order->status
                                : OrderStatus::from((string) $order->status);

                            return [
                                'id' => $order->id,
                                'store_name' => $order->store?->name ?? 'متجر غير معروف',
                                'status' => $status->value,
                                'status_label' => $status->label(),
                                'total_amount' => (float) $order->total_amount,
                                'created_at' => $order->created_at?->toISOString(),
                            ];
                        })
                        ->values()
                        ->all(),
                ],
                'latest_verification_request' => $latestVerificationRequest === null
                    ? null
                    : [
                        'id' => $latestVerificationRequest->id,
                        'status' => $latestVerificationRequest->status?->value
                            ?? (string) $latestVerificationRequest->status,
                        'status_label' => $this->verificationStatusLabel(
                            $latestVerificationRequest->status instanceof VerificationStatus
                                ? $latestVerificationRequest->status
                                : VerificationStatus::from((string) $latestVerificationRequest->status),
                        ),
                        'admin_notes' => $latestVerificationRequest->admin_notes,
                        'requested_at' => $latestVerificationRequest->created_at?->toISOString(),
                    ],
                'store' => $user->store === null
                    ? null
                    : [
                        'id' => $user->store->id,
                        'name' => $user->store->name,
                        'is_verified' => (bool) $user->store->is_verified,
                        'products_count' => (int) ($user->store->products_count ?? 0),
                        'services_count' => (int) ($user->store->services_count ?? 0),
                        'orders_count' => (int) ($user->store->orders_count ?? 0),
                        'subscriptions_count' => (int) ($user->store->subscriptions_count ?? 0),
                        'active_subscription' => $user->store->activeSubscription === null
                            ? null
                            : [
                                'id' => $user->store->activeSubscription->id,
                                'package' => $user->store->activeSubscription->package?->value
                                    ?? (string) $user->store->activeSubscription->package,
                                'package_label' => $user->store->activeSubscription->package?->label()
                                    ?? 'باقة غير معروفة',
                                'end_date' => $user->store->activeSubscription->end_date?->toDateString(),
                            ],
                    ],
            ],
        ]);
    }

    public function edit(User $user): Response
    {
        $user->load('roles:id,name');

        return Inertia::render('admin/users/edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone ?? '',
                'password' => '',
                'role' => $user->roles->pluck('name')->first() ?? UserRole::Customer->value,
                'is_active' => (bool) $user->is_active,
            ],
            'role_options' => $this->roleOptions(),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => blank($validated['phone'] ?? null) ? null : $validated['phone'],
            'password' => blank($validated['password'] ?? null)
                ? $user->password
                : $validated['password'],
            'is_active' => (bool) $validated['is_active'],
        ]);

        $user->syncRoles([(string) $validated['role']]);
        $user->profile()->updateOrCreate([], [
            'name' => $validated['name'],
        ]);

        return redirect()
            ->route('admin.users.show', $user)
            ->with('success', 'تم تحديث بيانات المستخدم بنجاح.');
    }

    private function resolveRoleFilter(Request $request): string
    {
        $role = (string) $request->string('role')->value();

        if (in_array($role, UserRole::values(), true)) {
            return $role;
        }

        return 'all';
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function roleOptions(): array
    {
        return collect(UserRole::cases())
            ->map(fn (UserRole $role): array => [
                'value' => $role->value,
                'label' => $this->roleLabel($role->value),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{
     *     id: int,
     *     name: string,
     *     email: string,
     *     phone: string|null,
     *     is_active: bool,
     *     roles: list<string>,
     *     role_labels: list<string>,
     *     headline: string|null,
     *     store_name: string|null,
     *     store_is_verified: bool,
     *     created_at: string|null
     * }
     */
    private function transformUserSummary(User $user): array
    {
        $roles = $user->roles->pluck('name')->values()->all();

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'is_active' => (bool) $user->is_active,
            'roles' => $roles,
            'role_labels' => collect($roles)
                ->map(fn (string $role): string => $this->roleLabel($role))
                ->values()
                ->all(),
            'headline' => $user->profile?->headline,
            'store_name' => $user->store?->name,
            'store_is_verified' => (bool) ($user->store?->is_verified ?? false),
            'created_at' => $user->created_at?->toISOString(),
        ];
    }

    private function roleLabel(string $role): string
    {
        return match ($role) {
            UserRole::Admin->value => 'مدير',
            UserRole::Craftsman->value => 'صاحب حرفة',
            UserRole::Customer->value => 'عميل',
            default => $role,
        };
    }

    private function verificationStatusLabel(VerificationStatus $status): string
    {
        return match ($status) {
            VerificationStatus::Pending => 'قيد المراجعة',
            VerificationStatus::Approved => 'تمت الموافقة',
            VerificationStatus::Rejected => 'مرفوض',
        };
    }
}
