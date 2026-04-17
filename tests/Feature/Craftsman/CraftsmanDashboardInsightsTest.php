<?php

namespace Tests\Feature\Craftsman;

use App\Enums\OrderStatus;
use App\Enums\SubscriptionPackage;
use App\Enums\UserRole;
use App\Models\Craft;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use Database\Seeders\CraftSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CraftsmanDashboardInsightsTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_dashboard_displays_core_metrics(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('dashboard-core@example.com');
        $craft = Craft::query()->firstOrFail();
        $buyer = User::factory()->create([
            'name' => 'Dashboard Buyer',
        ]);

        $product = Product::factory()->for($craftsmanStore)->for($craft)->create();
        Service::factory()->for($craftsmanStore)->for($craft)->create();

        $completedOrder = Order::factory()
            ->for($buyer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Completed->value,
                'total_amount' => 425,
                'subtotal' => 400,
                'shipping_cost' => 25,
            ]);

        Order::factory()
            ->for($buyer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Pending->value,
                'total_amount' => 220,
                'subtotal' => 200,
                'shipping_cost' => 20,
            ]);

        Review::factory()->create([
            'order_id' => $completedOrder->id,
            'reviewer_id' => $buyer->id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 5,
            'comment' => 'تقييم ممتاز.',
            'reply' => null,
        ]);

        Subscription::factory()->for($craftsmanStore)->create([
            'package' => SubscriptionPackage::Growth->value,
            'amount' => SubscriptionPackage::Growth->amount(),
            'is_active' => true,
        ]);

        $craftsmanStore->settings()->updateOrCreate(
            ['key' => 'shipping_enabled'],
            ['value' => '1'],
        );
        $craftsmanStore->settings()->updateOrCreate(
            ['key' => 'support_email'],
            ['value' => 'support@example.com'],
        );

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/dashboard');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/dashboard/index')
                ->where('summary.products_count', 1)
                ->where('summary.services_count', 1)
                ->where('summary.total_orders', 2)
                ->where('summary.total_reviews', 1)
                ->where('summary.pending_replies', 1)
                ->where('current_subscription.package', SubscriptionPackage::Growth->value)
                ->has('recent_orders')
                ->has('recent_reviews');
        });
    }

    public function test_craftsman_analytics_page_displays_breakdowns(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('dashboard-analytics@example.com');
        $craft = Craft::query()->firstOrFail();
        $buyer = User::factory()->create();
        $product = Product::factory()->for($craftsmanStore)->for($craft)->create();
        Order::factory()
            ->for($buyer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Completed->value,
                'total_amount' => 300,
                'subtotal' => 280,
                'shipping_cost' => 20,
            ]);

        Review::factory()->create([
            'order_id' => $craftsmanStore->orders()->firstOrFail()->id,
            'reviewer_id' => $buyer->id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 4,
        ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/dashboard/analytics');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/dashboard/analytics')
                ->has('order_status_breakdown')
                ->has('rating_breakdown')
                ->has('monthly_revenue');
        });
    }

    public function test_craftsman_earnings_page_displays_revenue_summary(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('dashboard-earnings@example.com');
        $buyer = User::factory()->create();

        Order::factory()
            ->for($buyer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Completed->value,
                'payment_method' => 'bank_transfer',
                'total_amount' => 510,
                'subtotal' => 480,
                'shipping_cost' => 30,
            ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/dashboard/earnings');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/dashboard/earnings')
                ->where('earnings.total_revenue', 510)
                ->has('payment_method_breakdown')
                ->has('recent_completed_orders', 1);
        });
    }

    /**
     * @return array{0: User, 1: Store}
     */
    private function createCraftsmanUser(string $email): array
    {
        $craftsmanUser = User::factory()->create([
            'email' => $email,
        ]);

        $craftsmanUser->profile()->update([
            'business_name' => 'متجر '.str($email)->before('@')->title()->value(),
            'headline' => 'حرفي محترف',
            'specialty' => 'منتجات خاصة',
            'bio' => 'نبذة تعريفية للوحة التحكم.',
        ]);
        $craftsmanUser->assignRole(UserRole::Craftsman);

        $store = Store::factory()->for($craftsmanUser)->create([
            'description' => 'وصف المتجر.',
        ]);

        return [$craftsmanUser, $store];
    }
}
