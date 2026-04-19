<?php

namespace Tests\Feature\Admin;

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

class CraftsmanManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_craftsmen_by_verification_and_active_subscription(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $verifiedCraftsman = User::factory()->create([
            'name' => 'حرفي موثق',
            'email' => 'verified-craftsman@example.com',
        ]);
        $verifiedCraftsman->assignRole(UserRole::Craftsman);
        $verifiedCraftsman->profile()->update([
            'headline' => 'خزاف محترف',
            'specialty' => 'الخزف',
            'business_name' => 'مرسم الخزف',
        ]);

        $verifiedStore = Store::factory()
            ->for($verifiedCraftsman)
            ->verified()
            ->create([
                'name' => 'متجر الحرفي الموثق',
            ]);

        Subscription::factory()
            ->for($verifiedStore)
            ->create([
                'is_active' => true,
                'end_date' => today()->addDays(10)->toDateString(),
            ]);

        $inactiveCraftsman = User::factory()->inactive()->create([
            'name' => 'حرفي غير موثق',
        ]);
        $inactiveCraftsman->assignRole(UserRole::Craftsman);
        Store::factory()
            ->for($inactiveCraftsman)
            ->create([
                'name' => 'متجر غير موثق',
                'is_verified' => false,
            ]);

        $response = $this->actingAs($adminUser)->get(
            '/admin/craftsmen?verification=verified&subscription=active',
        );

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($verifiedCraftsman, $verifiedStore): void {
            $page->component('admin/craftsman/index')
                ->has('craftsmen.data', 1)
                ->where('craftsmen.data.0.id', $verifiedCraftsman->id)
                ->where('craftsmen.data.0.store_name', $verifiedStore->name)
                ->where('craftsmen.data.0.store_is_verified', true)
                ->where('craftsmen.data.0.has_active_subscription', true)
                ->where('filters.verification', 'verified')
                ->where('filters.subscription', 'active')
                ->where('summary.verified_stores', 1)
                ->where('summary.active_subscriptions', 1);
        });
    }

    public function test_admin_can_view_craftsman_profile_with_store_metrics(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $craftsman = User::factory()->create([
            'name' => 'صاحب الحرفة',
            'email' => 'craftsman-profile@example.com',
        ]);
        $craftsman->assignRole(UserRole::Craftsman);
        $craftsman->profile()->update([
            'headline' => 'نحات يدوي',
            'specialty' => 'النحت',
            'bio' => 'أقدّم أعمالًا فنية حسب الطلب.',
            'business_name' => 'ورشة النحات',
        ]);

        $store = Store::factory()
            ->for($craftsman)
            ->verified()
            ->create([
                'name' => 'ورشة النحات',
                'description' => 'منتجات يدوية خاصة.',
            ]);

        Subscription::factory()
            ->for($store)
            ->create([
                'is_active' => true,
                'end_date' => today()->addDays(14)->toDateString(),
            ]);

        $product = Product::factory()
            ->for($store)
            ->create([
                'title' => 'تمثال رخامي',
                'price' => 450,
            ]);

        Service::factory()
            ->for($store)
            ->create([
                'title' => 'خدمة نحت حسب الطلب',
                'base_price' => 300,
            ]);

        $buyer = User::factory()->create([
            'name' => 'عميل المتجر',
        ]);

        $order = Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 780,
            ]);

        Review::factory()
            ->for($order)
            ->for($buyer, 'reviewer')
            ->for($product)
            ->create([
                'rating' => 5,
                'comment' => 'جودة ممتازة',
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/craftsmen/'.$craftsman->id);

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($craftsman, $store, $product, $order): void {
            $page->component('admin/craftsman/show')
                ->where('craftsman.id', $craftsman->id)
                ->where('craftsman.profile.headline', 'نحات يدوي')
                ->where('craftsman.store.name', $store->name)
                ->where('craftsman.store.products_count', 1)
                ->where('craftsman.store.services_count', 1)
                ->where('craftsman.store.orders_count', 1)
                ->where('craftsman.store.total_revenue', 780)
                ->where('craftsman.store.reviews_count', 1)
                ->where('craftsman.store.average_rating', 5)
                ->where('craftsman.store.recent_products.0.title', $product->title)
                ->where('craftsman.store.recent_orders.0.id', $order->id);
        });
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
