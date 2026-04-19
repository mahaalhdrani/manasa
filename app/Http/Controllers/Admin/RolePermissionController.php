<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateRolePermissionsRequest;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class RolePermissionController extends Controller
{
    public function index(): Response
    {
        $roles = Role::query()
            ->with('permissions:id,name')
            ->get(['id', 'name', 'guard_name'])
            ->map(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'label' => $this->roleLabel($role->name),
                'users_count' => User::role($role->name)->count(),
                'permissions_count' => $role->permissions->count(),
                'permissions_preview' => $role->permissions
                    ->take(4)
                    ->map(fn (Permission $permission): string => $this->permissionLabel($permission->name))
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/rolesPermissions/index', [
            'roles' => $roles,
            'summary' => [
                'roles_count' => Role::query()->count(),
                'permissions_count' => Permission::query()->count(),
                'assignments_count' => Role::query()->withCount('permissions')->get()->sum('permissions_count'),
            ],
            'permission_groups' => $this->permissionGroupsSummary(),
        ]);
    }

    public function edit(Role $role): Response
    {
        $role->load('permissions:id,name');

        return Inertia::render('admin/rolesPermissions/edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'label' => $this->roleLabel($role->name),
                'users_count' => User::role($role->name)->count(),
                'selected_permissions' => $role->permissions->pluck('name')->values()->all(),
            ],
            'permission_groups' => $this->permissionGroupsForEdit($role),
        ]);
    }

    public function update(
        UpdateRolePermissionsRequest $request,
        Role $role,
    ): RedirectResponse {
        $validated = $request->validated();

        $role->syncPermissions($validated['permissions'] ?? []);

        return redirect()
            ->route('admin.roles-permissions.edit', $role)
            ->with('success', 'تم تحديث صلاحيات الدور بنجاح.');
    }

    /**
     * @return list<array{key: string, label: string, permissions_count: int}>
     */
    private function permissionGroupsSummary(): array
    {
        return Permission::query()
            ->get(['name'])
            ->groupBy(fn (Permission $permission): string => $this->permissionGroupKey($permission->name))
            ->map(fn ($permissions, string $key): array => [
                'key' => $key,
                'label' => $this->permissionGroupLabel($key),
                'permissions_count' => $permissions->count(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array{
     *     key: string,
     *     label: string,
     *     permissions: list<array{name: string, label: string, selected: bool, roles_count: int}>
     * }>
     */
    private function permissionGroupsForEdit(Role $role): array
    {
        $selectedNames = $role->permissions->pluck('name')->all();

        return Permission::query()
            ->withCount('roles')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->groupBy(fn (Permission $permission): string => $this->permissionGroupKey($permission->name))
            ->map(function ($permissions, string $key) use ($selectedNames): array {
                return [
                    'key' => $key,
                    'label' => $this->permissionGroupLabel($key),
                    'permissions' => $permissions
                        ->map(fn (Permission $permission): array => [
                            'name' => $permission->name,
                            'label' => $this->permissionLabel($permission->name),
                            'selected' => in_array($permission->name, $selectedNames, true),
                            'roles_count' => (int) ($permission->roles_count ?? 0),
                        ])
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();
    }

    private function roleLabel(string $role): string
    {
        return match ($role) {
            'admin' => 'مدير النظام',
            'craftsman' => 'صاحب حرفة',
            'customer' => 'عميل',
            default => str($role)->replace('_', ' ')->title()->value(),
        };
    }

    private function permissionGroupKey(string $permission): string
    {
        return str($permission)->beforeLast('.')->value();
    }

    private function permissionGroupLabel(string $group): string
    {
        return match ($group) {
            'admin.dashboard' => 'لوحة الإدارة',
            'admin.users' => 'المستخدمون',
            'admin.crafts' => 'الحرف',
            'admin.craftsmen' => 'الحرفيون',
            'admin.products' => 'المنتجات',
            'admin.services' => 'الخدمات',
            'admin.orders' => 'الطلبات',
            'admin.subscriptions' => 'الاشتراكات',
            'admin.verifications' => 'طلبات التوثيق',
            'admin.reports' => 'التقارير',
            'admin.settings' => 'الإعدادات',
            'admin.roles_permissions' => 'الأدوار والصلاحيات',
            'craftsman.dashboard' => 'لوحة الحرفي',
            'craftsman.products' => 'منتجات الحرفي',
            'craftsman.services' => 'خدمات الحرفي',
            'craftsman.orders' => 'طلبات الحرفي',
            'craftsman.reviews' => 'تقييمات الحرفي',
            'craftsman.subscription' => 'اشتراك الحرفي',
            'craftsman.settings' => 'إعدادات الحرفي',
            'front.shop' => 'الواجهة العامة',
            default => str($group)->replace(['admin.', 'craftsman.', '_', '.'], ['', '', ' ', ' / '])->title()->value(),
        };
    }

    private function permissionLabel(string $permission): string
    {
        return match ($permission) {
            'admin.dashboard.view' => 'عرض لوحة الإدارة',
            'admin.users.manage' => 'إدارة المستخدمين',
            'admin.crafts.manage' => 'إدارة الحرف',
            'admin.craftsmen.view' => 'عرض الحرفيين',
            'admin.products.view' => 'عرض المنتجات',
            'admin.services.view' => 'عرض الخدمات',
            'admin.orders.view' => 'عرض الطلبات',
            'admin.subscriptions.view' => 'عرض الاشتراكات',
            'admin.verifications.manage' => 'إدارة طلبات التوثيق',
            'admin.reports.view' => 'عرض التقارير',
            'admin.settings.manage' => 'إدارة إعدادات المنصة',
            'admin.roles_permissions.manage' => 'إدارة الأدوار والصلاحيات',
            'craftsman.dashboard.access' => 'الوصول إلى لوحة الحرفي',
            'craftsman.products.manage' => 'إدارة منتجات الحرفي',
            'craftsman.services.manage' => 'إدارة خدمات الحرفي',
            'craftsman.orders.manage' => 'إدارة طلبات الحرفي',
            'craftsman.reviews.manage' => 'إدارة تقييمات الحرفي',
            'craftsman.subscription.manage' => 'إدارة اشتراك الحرفي',
            'craftsman.settings.manage' => 'إدارة إعدادات الحرفي',
            'front.shop.access' => 'الوصول إلى الواجهة العامة',
            default => str($permission)->afterLast('.')->replace('_', ' ')->title()->value(),
        };
    }
}
