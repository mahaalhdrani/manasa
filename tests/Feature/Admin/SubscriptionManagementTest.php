<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SubscriptionManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_subscriptions_index_and_filter_expiring_subscriptions(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $expiringOwner = User::factory()->create([
            'email' => 'expiring-owner@example.com',
            'name' => 'مالك اشتراك يقترب من الانتهاء',
        ]);
        $expiringStore = Store::factory()->for($expiringOwner)->create([
            'name' => 'متجر الاشتراك القريب',
            'is_verified' => true,
        ]);

        $expiringSubscription = Subscription::factory()
            ->for($expiringStore)
            ->create([
                'end_date' => today()->addDays(2)->toDateString(),
                'is_active' => true,
            ]);

        $expiredOwner = User::factory()->create([
            'email' => 'expired-owner@example.com',
        ]);
        $expiredStore = Store::factory()->for($expiredOwner)->create([
            'name' => 'متجر منتهي',
        ]);
        Subscription::factory()
            ->for($expiredStore)
            ->expired()
            ->create();

        $response = $this->actingAs($adminUser)->get('/admin/subscriptions?status=expiring');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($expiringSubscription, $expiringStore, $expiringOwner): void {
            $page->component('admin/subscriptions/index')
                ->has('subscriptions.data', 1)
                ->where('subscriptions.data.0.id', $expiringSubscription->id)
                ->where('subscriptions.data.0.status', 'expiring')
                ->where('subscriptions.data.0.store.name', $expiringStore->name)
                ->where('subscriptions.data.0.store.owner_name', $expiringOwner->name)
                ->where('filters.status', 'expiring')
                ->where('summary.expiring', 1)
                ->where('summary.expired', 1);
        });
    }
}
