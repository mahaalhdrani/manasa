<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_user_management_page(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $listedUser = User::factory()->create([
            'email' => 'listed@example.com',
        ]);

        $response = $this->actingAs($adminUser)->get('/admin/users');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('admin/users/index')
                ->has('users.data')
                ->where('users.total', 2);
        });
        $response->assertSee('listed@example.com');
        $response->assertSee($listedUser->profile?->name ?? '');
    }

    public function test_non_admin_user_is_forbidden_from_user_management_page(): void
    {
        $this->seed(RoleSeeder::class);

        $customerUser = User::factory()->create();
        $customerUser->assignRole(UserRole::Customer);

        $response = $this->actingAs($customerUser)->get('/admin/users');

        $response->assertForbidden();
    }

    public function test_guest_is_redirected_to_login_page_for_user_management_page(): void
    {
        $response = $this->get('/admin/users');

        $response->assertRedirect(route('login'));
    }
}
