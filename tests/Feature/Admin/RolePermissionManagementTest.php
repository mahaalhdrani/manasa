<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RolePermissionManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_roles_permissions_index(): void
    {
        $this->seed([RoleSeeder::class, PermissionSeeder::class]);

        $adminUser = $this->createAdminUser();

        $response = $this->actingAs($adminUser)->get('/admin/roles-permissions');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('admin/rolesPermissions/index')
                ->has('roles', 3)
                ->where('summary.roles_count', 3)
                ->where('summary.permissions_count', 20)
                ->has('permission_groups');
        });
    }

    public function test_admin_can_update_role_permissions(): void
    {
        $this->seed([RoleSeeder::class, PermissionSeeder::class]);

        $adminUser = $this->createAdminUser();
        $craftsmanRole = Role::findByName(UserRole::Craftsman->value, 'web');

        $response = $this->actingAs($adminUser)->patch(
            '/admin/roles-permissions/'.$craftsmanRole->id,
            [
                'permissions' => [
                    'craftsman.dashboard.access',
                    'craftsman.orders.manage',
                    'craftsman.services.manage',
                ],
            ],
        );

        $response->assertRedirect(route('admin.roles-permissions.edit', $craftsmanRole));
        $response->assertSessionHas('success');

        $craftsmanRole->refresh();

        $this->assertTrue($craftsmanRole->hasPermissionTo('craftsman.dashboard.access'));
        $this->assertTrue($craftsmanRole->hasPermissionTo('craftsman.orders.manage'));
        $this->assertTrue($craftsmanRole->hasPermissionTo('craftsman.services.manage'));
        $this->assertFalse($craftsmanRole->hasPermissionTo('craftsman.products.manage'));
    }

    public function test_admin_can_view_role_permissions_edit_page(): void
    {
        $this->seed([RoleSeeder::class, PermissionSeeder::class]);

        $adminUser = $this->createAdminUser();
        $adminRole = Role::findByName(UserRole::Admin->value, 'web');

        $response = $this->actingAs($adminUser)->get(
            '/admin/roles-permissions/'.$adminRole->id.'/edit',
        );

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($adminRole): void {
            $page->component('admin/rolesPermissions/edit')
                ->where('role.id', $adminRole->id)
                ->where('role.name', 'admin')
                ->has('role.selected_permissions')
                ->has('permission_groups');
        });
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
