<?php

namespace Tests\Feature\Front;

use App\Models\Craft;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LandingPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_displays_real_public_summary_data(): void
    {
        $craft = Craft::factory()->create([
            'name' => 'فخار تقليدي',
            'slug' => 'traditional-pottery',
            'path' => 'traditional-pottery',
        ]);

        [$publicOwner, $publicStore] = $this->createPublicStore(
            email: 'landing-public@example.com',
            storeName: 'بيت الفخار',
            craft: $craft,
            isVerified: true,
        );

        $product = Product::factory()
            ->for($publicStore)
            ->for($craft)
            ->create([
                'title' => 'جرة فخارية مزخرفة',
                'is_active' => true,
            ]);

        Service::factory()
            ->for($publicStore)
            ->for($craft)
            ->create([
                'title' => 'خدمة نقش على الفخار',
                'is_active' => true,
            ]);

        $order = Order::factory()
            ->completed()
            ->for(User::factory()->create(), 'buyer')
            ->for($publicStore)
            ->create();

        Review::factory()->create([
            'order_id' => $order->id,
            'reviewer_id' => $order->buyer_id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 5,
            'comment' => 'تجربة رائعة وجودة ممتازة.',
        ]);

        $hiddenOwner = User::factory()->inactive()->create([
            'email' => 'landing-hidden@example.com',
            'name' => 'مالك مخفي',
        ]);

        $hiddenStore = Store::factory()
            ->for($hiddenOwner)
            ->create([
                'name' => 'متجر غير ظاهر',
            ]);

        Product::factory()
            ->for($hiddenStore)
            ->create([
                'is_active' => true,
            ]);

        $response = $this->get('/');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($craft, $product, $publicOwner, $publicStore): void {
            $page->component('index')
                ->where('summary.total_craftsmen', 1)
                ->where('summary.verified_craftsmen', 1)
                ->where('summary.total_products', 1)
                ->where('summary.total_services', 1)
                ->where('summary.completed_orders', 1)
                ->has('featured_stores', 1)
                ->where('featured_stores.0.name', $publicStore->name)
                ->where('featured_stores.0.owner_name', $publicOwner->name)
                ->where('featured_stores.0.is_verified', true)
                ->has('featured_products', 1)
                ->where('featured_products.0.title', $product->title)
                ->where('featured_products.0.store_name', $publicStore->name)
                ->has('top_crafts', 1)
                ->where('top_crafts.0.name', $craft->name)
                ->where('top_crafts.0.total_items', 2);
        });
    }

    /**
     * @return array{0: User, 1: Store}
     */
    private function createPublicStore(
        string $email,
        string $storeName,
        Craft $craft,
        bool $isVerified = false,
    ): array {
        $owner = User::factory()->create([
            'email' => $email,
            'name' => 'مالك '.str($storeName)->value(),
        ]);

        $owner->profile()->update([
            'headline' => 'صاحب حرفة نشط',
            'specialty' => $craft->name,
            'bio' => 'ملف مختصر للواجهة الرئيسية.',
            'address' => 'صنعاء القديمة',
            'business_name' => $storeName,
        ]);

        $store = Store::factory()
            ->for($owner)
            ->create([
                'name' => $storeName,
                'description' => 'وصف مختصر لمتجر ظاهر على الصفحة الرئيسية.',
                'is_verified' => $isVerified,
            ]);

        return [$owner, $store];
    }
}
