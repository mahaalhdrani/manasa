<?php

namespace Tests\Feature\Front;

use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FrontCraftsmenPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_front_craftsmen_index_displays_only_stores_with_active_public_listings(): void
    {
        [$visibleUser, $visibleStore] = $this->createStore('visible-front@example.com', true);
        $product = Product::factory()
            ->for($visibleStore)
            ->create([
                'title' => 'منتج الواجهة العامة',
                'is_active' => true,
            ]);

        $order = Order::factory()
            ->completed()
            ->for(User::factory()->create(), 'buyer')
            ->for($visibleStore)
            ->create();

        Review::factory()->create([
            'order_id' => $order->id,
            'reviewer_id' => $order->buyer_id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 5,
            'comment' => 'تجربة ممتازة.',
        ]);

        [, $hiddenStore] = $this->createStore('hidden-front@example.com');
        Product::factory()
            ->inactive()
            ->for($hiddenStore)
            ->create();

        $response = $this->get('/craftsmen');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($visibleStore, $visibleUser): void {
            $page->component('front/craftsmen/index')
                ->has('craftsmen.data', 1)
                ->where('craftsmen.data.0.name', $visibleStore->name)
                ->where('craftsmen.data.0.owner_name', $visibleUser->name)
                ->where('craftsmen.data.0.reviews_count', 1)
                ->where('craftsmen.data.0.is_verified', true)
                ->where('summary.total_craftsmen', 1);
        });
    }

    public function test_front_craftsmen_index_can_filter_verified_stores(): void
    {
        [, $verifiedStore] = $this->createStore('verified-front@example.com', true);
        Product::factory()->for($verifiedStore)->create([
            'title' => 'منتج موثق',
        ]);

        [, $regularStore] = $this->createStore('regular-front@example.com', false);
        Product::factory()->for($regularStore)->create([
            'title' => 'منتج عادي',
        ]);

        $response = $this->get('/craftsmen?verified=verified&sort=top-rated');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($verifiedStore): void {
            $page->component('front/craftsmen/index')
                ->has('craftsmen.data', 1)
                ->where('craftsmen.data.0.name', $verifiedStore->name)
                ->where('filters.verified', 'verified')
                ->where('filters.sort', 'top-rated');
        });
    }

    public function test_front_craftsman_show_displays_public_store_details_and_hides_non_public_store(): void
    {
        [, $store] = $this->createStore('show-front@example.com', true);
        $product = Product::factory()->for($store)->create([
            'title' => 'قطعة فضية مميزة',
        ]);
        Service::factory()->for($store)->create([
            'title' => 'خدمة نقش يدوي',
        ]);
        $store->settings()->createMany([
            ['key' => 'support_phone', 'value' => '777000111'],
            ['key' => 'shipping_notes', 'value' => 'الشحن متاح خلال 3 أيام.'],
        ]);

        $order = Order::factory()
            ->completed()
            ->for(User::factory()->create(), 'buyer')
            ->for($store)
            ->create();

        Review::factory()->create([
            'order_id' => $order->id,
            'reviewer_id' => $order->buyer_id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 4,
            'comment' => 'تفاصيل واضحة وجودة جيدة.',
            'reply' => 'شكرًا لثقتك.',
        ]);

        [, $hiddenStore] = $this->createStore('hidden-show@example.com', false);
        Service::factory()
            ->inactive()
            ->for($hiddenStore)
            ->create();

        $showResponse = $this->get('/craftsmen/'.$store->id);
        $hiddenResponse = $this->get('/craftsmen/'.$hiddenStore->id);

        $showResponse->assertOk();
        $showResponse->assertInertia(function (Assert $page) use ($store): void {
            $page->component('front/craftsmen/show')
                ->where('store.id', $store->id)
                ->where('store.products_count', 1)
                ->where('store.services_count', 1)
                ->where('store.phone', '777000111')
                ->where('store.shipping_notes', 'الشحن متاح خلال 3 أيام.')
                ->where('store.reviews.0.reviewed_item_title', 'قطعة فضية مميزة');
        });

        $hiddenResponse->assertNotFound();
    }

    public function test_front_static_pages_are_accessible(): void
    {
        $this->get('/about')->assertOk();
        $this->get('/faq')->assertOk();
        $this->get('/privacy')->assertOk();
        $this->get('/terms')->assertOk();
        $this->get('/cart')->assertOk();
    }

    /**
     * @return array{0: User, 1: Store}
     */
    private function createStore(string $email, bool $isVerified = false): array
    {
        $user = User::factory()->create([
            'email' => $email,
            'name' => 'صاحب متجر '.str($email)->before('@')->title()->value(),
        ]);

        $user->profile()->update([
            'headline' => 'متخصص في الأعمال اليدوية',
            'specialty' => 'صياغة يدوية',
            'bio' => 'وصف مهني موجز للواجهة العامة.',
            'address' => 'صنعاء القديمة',
            'business_name' => 'متجر '.str($email)->before('@')->title()->value(),
        ]);

        $store = Store::factory()->for($user)->create([
            'name' => 'متجر '.str($email)->before('@')->title()->value(),
            'description' => 'وصف واضح للمتجر العام.',
            'is_verified' => $isVerified,
        ]);

        return [$user, $store];
    }
}
