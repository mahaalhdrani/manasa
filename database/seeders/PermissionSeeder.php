<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            'admin.dashboard.view',
            'admin.users.manage',
            'admin.crafts.manage',
            'admin.craftsmen.view',
            'admin.products.view',
            'admin.services.view',
            'admin.orders.view',
            'admin.subscriptions.view',
            'admin.verifications.manage',
            'admin.reports.view',
            'admin.settings.manage',
            'admin.roles_permissions.manage',
            'craftsman.dashboard.access',
            'craftsman.products.manage',
            'craftsman.services.manage',
            'craftsman.orders.manage',
            'craftsman.reviews.manage',
            'craftsman.subscription.manage',
            'craftsman.settings.manage',
            'front.shop.access',
        ];

        foreach ($permissions as $permission) {
            Permission::query()->firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        $adminRole = Role::query()->where('name', 'admin')->first();
        $craftsmanRole = Role::query()->where('name', 'craftsman')->first();
        $customerRole = Role::query()->where('name', 'customer')->first();

        if ($adminRole !== null) {
            $adminRole->syncPermissions(Permission::query()->pluck('name')->all());
        }

        if ($craftsmanRole !== null) {
            $craftsmanRole->syncPermissions([
                'craftsman.dashboard.access',
                'craftsman.products.manage',
                'craftsman.services.manage',
                'craftsman.orders.manage',
                'craftsman.reviews.manage',
                'craftsman.subscription.manage',
                'craftsman.settings.manage',
            ]);
        }

        if ($customerRole !== null) {
            $customerRole->syncPermissions([
                'front.shop.access',
            ]);
        }
    }
}
