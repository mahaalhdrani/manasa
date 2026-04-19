<?php

namespace Tests\Feature\Admin;

use App\Enums\ServicePriceType;
use App\Enums\UserRole;
use App\Models\Craft;
use App\Models\Order;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ServiceOversightTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_services_by_price_type_and_verification(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $craft = Craft::factory()->create([
            'name' => 'حياكة',
        ]);

        $verifiedOwner = User::factory()->create();
        $verifiedOwner->assignRole(UserRole::Craftsman);
        $verifiedStore = Store::factory()
            ->for($verifiedOwner)
            ->verified()
            ->create([
                'name' => 'متجر الخدمة الموثقة',
            ]);

        $matchingService = Service::factory()
            ->for($verifiedStore)
            ->for($craft)
            ->create([
                'title' => 'خدمة تطريز فاخر',
                'price_type' => ServicePriceType::Negotiable->value,
            ]);

        $otherOwner = User::factory()->create();
        $otherOwner->assignRole(UserRole::Craftsman);
        $otherStore = Store::factory()->for($otherOwner)->create();

        Service::factory()
            ->for($otherStore)
            ->for($craft)
            ->create([
                'title' => 'خدمة أخرى',
                'price_type' => ServicePriceType::Fixed->value,
            ]);

        $response = $this->actingAs($adminUser)->get(
            '/admin/services?price_type=negotiable&verification=verified',
        );

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($matchingService, $verifiedStore): void {
            $page->component('admin/services/index')
                ->has('services.data', 1)
                ->where('services.data.0.id', $matchingService->id)
                ->where('services.data.0.store.name', $verifiedStore->name)
                ->where('services.data.0.price_type', 'negotiable')
                ->where('filters.price_type', 'negotiable')
                ->where('filters.verification', 'verified')
                ->where('summary.negotiable_services', 1)
                ->where('summary.verified_store_services', 1);
        });
    }

    public function test_admin_can_view_service_details_with_reviews(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $craft = Craft::factory()->create([
            'name' => 'نحت',
        ]);

        $owner = User::factory()->create([
            'name' => 'صاحب الخدمة',
        ]);
        $owner->assignRole(UserRole::Craftsman);

        $store = Store::factory()
            ->for($owner)
            ->verified()
            ->create([
                'name' => 'متجر الخدمة',
            ]);

        $service = Service::factory()
            ->for($store)
            ->for($craft)
            ->create([
                'title' => 'خدمة نقش يدوي',
                'price_type' => ServicePriceType::Hourly->value,
            ]);

        $buyer = User::factory()->create([
            'name' => 'عميل التقييم',
        ]);

        $order = Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 340,
            ]);

        Review::factory()
            ->for($order)
            ->for($buyer, 'reviewer')
            ->create([
                'product_id' => null,
                'service_id' => $service->id,
                'rating' => 5,
                'comment' => 'خدمة ممتازة جدًا',
                'reply' => 'شكرًا لتقييمك',
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/services/'.$service->id);

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($service, $store, $owner, $buyer): void {
            $page->component('admin/services/show')
                ->where('service.id', $service->id)
                ->where('service.store.name', $store->name)
                ->where('service.store.owner_name', $owner->name)
                ->where('service.reviews_summary.count', 1)
                ->where('service.reviews_summary.average_rating', 5)
                ->where('service.reviews.0.reviewer_name', $buyer->name)
                ->where('service.reviews.0.order_status_label', 'مكتمل');
        });
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
