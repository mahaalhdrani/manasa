<?php

namespace Tests\Feature\Admin;

use App\Enums\SubscriptionPackage;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportsPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_sales_report(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $store = Store::factory()->create([
            'name' => 'متجر المبيعات',
        ]);
        $buyer = User::factory()->create([
            'name' => 'مشتري التقارير',
        ]);

        $completedOrder = Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 500,
                'payment_method' => 'cash_on_delivery',
            ]);

        Order::factory()
            ->pending()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 120,
                'payment_method' => 'bank_transfer',
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/reports/sales');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($completedOrder, $store, $buyer): void {
            $page->component('admin/reports/sales')
                ->where('summary.total_orders', 2)
                ->where('summary.completed_orders', 1)
                ->where('summary.pending_orders', 1)
                ->where('summary.total_revenue', 500)
                ->where('top_orders.0.id', $completedOrder->id)
                ->where('top_orders.0.store_name', $store->name)
                ->where('top_orders.0.buyer_name', $buyer->name);
        });
    }

    public function test_admin_can_view_craftsmen_activity_report(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $craftsman = User::factory()->create([
            'name' => 'حرفي التقارير',
        ]);
        $craftsman->assignRole(UserRole::Craftsman);
        $craftsman->profile()->update([
            'headline' => 'حرفي نشط',
        ]);

        $store = Store::factory()
            ->for($craftsman)
            ->verified()
            ->create([
                'name' => 'متجر الحرفي النشط',
            ]);

        Subscription::factory()
            ->for($store)
            ->create([
                'is_active' => true,
                'end_date' => today()->addDays(12)->toDateString(),
            ]);

        $product = Product::factory()->for($store)->create();
        Service::factory()->for($store)->create();

        $buyer = User::factory()->create();
        $order = Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 620,
            ]);

        Review::factory()
            ->for($order)
            ->for($buyer, 'reviewer')
            ->for($product)
            ->create([
                'rating' => 5,
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/reports/craftsmen-activity');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($craftsman): void {
            $page->component('admin/reports/craftsmenActivity')
                ->where('summary.total_craftsmen', 1)
                ->where('summary.active_subscriptions', 1)
                ->where('summary.verified_stores', 1)
                ->where('top_craftsmen.0.name', $craftsman->name)
                ->where('top_craftsmen.0.average_rating', 5)
                ->where('top_craftsmen.0.has_active_subscription', true)
                ->has('craft_breakdown');
        });
    }

    public function test_admin_can_view_subscriptions_report(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $activeStore = Store::factory()->create([
            'name' => 'متجر باقة نشطة',
        ]);
        Subscription::factory()
            ->for($activeStore)
            ->create([
                'package' => SubscriptionPackage::Growth->value,
                'amount' => SubscriptionPackage::Growth->amount(),
                'is_active' => true,
                'end_date' => today()->addDays(5)->toDateString(),
            ]);

        $expiredStore = Store::factory()->create([
            'name' => 'متجر باقة منتهية',
        ]);
        Subscription::factory()
            ->for($expiredStore)
            ->expired()
            ->create([
                'package' => SubscriptionPackage::Premium->value,
                'amount' => SubscriptionPackage::Premium->amount(),
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/reports/subscriptions');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($activeStore): void {
            $page->component('admin/reports/subscriptions')
                ->where('summary.total_subscriptions', 2)
                ->where('summary.active_subscriptions', 1)
                ->where('summary.expiring_subscriptions', 1)
                ->where('summary.expired_subscriptions', 1)
                ->has('package_breakdown')
                ->where('expiring_subscriptions.0.store_name', $activeStore->name)
                ->has('recent_subscriptions');
        });
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
