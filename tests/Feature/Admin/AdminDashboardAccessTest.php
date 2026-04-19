<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use App\Models\VerificationRequest;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_dashboard_with_platform_summary(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create([
            'email' => 'admin-dashboard@example.com',
        ]);
        $adminUser->assignRole(UserRole::Admin);

        $craftsmanUser = User::factory()->create([
            'email' => 'craftsman-dashboard@example.com',
            'name' => 'صاحب حرفة المنصة',
        ]);
        $craftsmanUser->assignRole(UserRole::Craftsman);
        $craftsmanUser->profile()->update([
            'headline' => 'نجار محترف',
            'specialty' => 'نجارة',
            'bio' => 'ورشة موثقة.',
            'business_name' => 'ورشة المنصة',
        ]);

        $store = Store::factory()->for($craftsmanUser)->create([
            'name' => 'ورشة المنصة',
            'is_verified' => true,
        ]);

        Subscription::factory()->for($store)->create([
            'end_date' => today()->addDays(3)->toDateString(),
            'is_active' => true,
        ]);

        $customerUser = User::factory()->create([
            'email' => 'customer-dashboard@example.com',
        ]);
        $customerUser->assignRole(UserRole::Customer);

        VerificationRequest::query()->create([
            'user_id' => $customerUser->id,
            'status' => VerificationStatus::Pending->value,
        ]);

        $response = $this->actingAs($adminUser)->get('/admin/dashboard');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($customerUser, $store): void {
            $page->component('admin/dashboard/index')
                ->where('summary.total_users', 3)
                ->where('summary.craftsmen_count', 1)
                ->where('summary.customers_count', 1)
                ->where('summary.pending_verifications_count', 1)
                ->where('summary.stores_count', 1)
                ->where('recent_users.0.email', $customerUser->email)
                ->where('pending_verifications.0.user_name', $customerUser->name)
                ->where('expiring_subscriptions.0.store_name', $store->name)
                ->where('expiring_subscriptions.0.is_active', true);
        });
        $response->assertSee($craftsmanUser->email);
    }

    public function test_dashboard_route_redirects_admin_to_admin_dashboard(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $response = $this->actingAs($adminUser)->get('/dashboard');

        $response->assertRedirect(route('admin.dashboard'));
    }
}
