<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Order;
use App\Models\Store;
use App\Models\User;
use App\Models\VerificationRequest;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_user_with_role_and_profile(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $response = $this->actingAs($adminUser)->post('/admin/users', [
            'name' => 'مستخدم إداري جديد',
            'email' => 'new-admin-user@example.com',
            'phone' => '966500000111',
            'password' => 'password123',
            'role' => UserRole::Craftsman->value,
            'is_active' => true,
        ]);

        $createdUser = User::query()->where('email', 'new-admin-user@example.com')->firstOrFail();

        $response->assertRedirect(route('admin.users.show', $createdUser));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('users', [
            'id' => $createdUser->id,
            'name' => 'مستخدم إداري جديد',
            'phone' => '966500000111',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('profiles', [
            'user_id' => $createdUser->id,
            'name' => 'مستخدم إداري جديد',
        ]);
        $this->assertTrue($createdUser->hasRole(UserRole::Craftsman));
    }

    public function test_admin_can_update_existing_user_role_and_status(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $targetUser = User::factory()->create([
            'name' => 'الاسم القديم',
            'email' => 'old-admin-user@example.com',
            'phone' => '966500000112',
            'is_active' => true,
        ]);
        $targetUser->assignRole(UserRole::Customer);

        $response = $this->actingAs($adminUser)->put('/admin/users/'.$targetUser->id, [
            'name' => 'الاسم الجديد',
            'email' => 'updated-admin-user@example.com',
            'phone' => '966500000113',
            'password' => '',
            'role' => UserRole::Admin->value,
            'is_active' => false,
        ]);

        $response->assertRedirect(route('admin.users.show', $targetUser));
        $response->assertSessionHas('success');

        $targetUser->refresh();

        $this->assertSame('الاسم الجديد', $targetUser->name);
        $this->assertSame('updated-admin-user@example.com', $targetUser->email);
        $this->assertSame('966500000113', $targetUser->phone);
        $this->assertFalse($targetUser->is_active);
        $this->assertTrue($targetUser->hasRole(UserRole::Admin));
        $this->assertFalse($targetUser->hasRole(UserRole::Customer));
    }

    public function test_admin_can_view_user_details_page_with_store_and_order_summary(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $targetUser = User::factory()->create([
            'email' => 'show-admin-user@example.com',
            'name' => 'مستخدم العرض',
        ]);
        $targetUser->assignRole(UserRole::Craftsman);
        $targetUser->profile()->update([
            'headline' => 'حرفي مميز',
            'specialty' => 'فخار',
            'bio' => 'سيرة مهنية موجزة.',
        ]);

        $store = Store::factory()->for($targetUser)->create([
            'name' => 'متجر العرض',
            'is_verified' => true,
        ]);

        Order::factory()
            ->completed()
            ->for($targetUser, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 220,
            ]);

        VerificationRequest::query()->create([
            'user_id' => $targetUser->id,
            'status' => 'pending',
        ]);

        $response = $this->actingAs($adminUser)->get('/admin/users/'.$targetUser->id);

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($targetUser, $store): void {
            $page->component('admin/users/show')
                ->where('user.id', $targetUser->id)
                ->where('user.profile.headline', 'حرفي مميز')
                ->where('user.store.name', $store->name)
                ->where('user.buyer_summary.orders_count', 1)
                ->where('user.buyer_summary.total_spent', 220)
                ->where('user.latest_verification_request.status', 'pending');
        });
    }
}
