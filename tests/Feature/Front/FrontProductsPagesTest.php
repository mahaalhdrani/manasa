<?php

namespace Tests\Feature\Front;

use App\Models\Craft;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FrontProductsPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_front_products_index_displays_only_public_active_products(): void
    {
        [$storeOwner, $store] = $this->createStore('products-front@example.com', true);
        $craft = Craft::factory()->create([
            'name' => 'فخار',
            'slug' => 'pottery',
            'path' => 'pottery',
        ]);

        $product = Product::factory()
            ->for($store)
            ->for($craft)
            ->create([
                'title' => 'إناء فخاري يدوي',
                'stock' => 4,
                'is_active' => true,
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
            'rating' => 5,
            'comment' => 'منتج جميل جدًا.',
        ]);

        [, $hiddenStore] = $this->createStore('hidden-products-front@example.com');
        Product::factory()
            ->inactive()
            ->for($hiddenStore)
            ->create([
                'title' => 'منتج غير ظاهر',
            ]);

        $inactiveOwner = User::factory()->inactive()->create([
            'email' => 'inactive-owner-products@example.com',
            'name' => 'مالك غير نشط',
        ]);
        $inactiveOwner->profile()->update([
            'headline' => 'مالك غير ظاهر',
            'specialty' => 'فخار',
            'address' => 'صنعاء',
        ]);
        $inactiveStore = Store::factory()->for($inactiveOwner)->create([
            'name' => 'متجر مخفي',
        ]);
        Product::factory()->for($inactiveStore)->create([
            'title' => 'منتج تابع لمتجر مخفي',
        ]);

        $response = $this->get('/products');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($craft, $product, $store, $storeOwner): void {
            $page->component('front/products/index')
                ->has('products.data', 1)
                ->where('products.data.0.id', $product->id)
                ->where('products.data.0.title', $product->title)
                ->where('products.data.0.craft_name', $craft->name)
                ->where('products.data.0.store.name', $store->name)
                ->where('products.data.0.store.owner_name', $storeOwner->name)
                ->where('summary.total_products', 1)
                ->where('summary.in_stock_products', 1)
                ->where('summary.verified_stores', 1);
        });
    }

    public function test_front_products_index_can_filter_verified_and_in_stock_products(): void
    {
        [$verifiedOwner, $verifiedStore] = $this->createStore('verified-product-store@example.com', true);
        $verifiedProduct = Product::factory()->for($verifiedStore)->create([
            'title' => 'منتج موثق ومتوفر',
            'stock' => 6,
        ]);

        [, $regularStore] = $this->createStore('regular-product-store@example.com', false);
        Product::factory()->for($regularStore)->create([
            'title' => 'منتج عادي ونفد مخزونه',
            'stock' => 0,
        ]);

        $response = $this->get('/products?verified=verified&availability=in-stock&sort=top-rated');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($verifiedOwner, $verifiedProduct): void {
            $page->component('front/products/index')
                ->has('products.data', 1)
                ->where('products.data.0.id', $verifiedProduct->id)
                ->where('products.data.0.store.owner_name', $verifiedOwner->name)
                ->where('filters.verified', 'verified')
                ->where('filters.availability', 'in-stock')
                ->where('filters.sort', 'top-rated');
        });
    }

    public function test_front_product_show_displays_public_product_details_and_hides_non_public_product(): void
    {
        [$storeOwner, $store] = $this->createStore('show-product@example.com', true);
        $product = Product::factory()->for($store)->create([
            'title' => 'قطعة فضية خاصة',
            'description' => 'وصف تفصيلي كامل لصفحة المنتج.',
            'attributes' => [
                ['name' => 'الخامة', 'value' => 'فضة 925'],
            ],
        ]);
        $product->attachments()->createMany([
            ['file_path' => 'products/main.jpg', 'is_primary' => true],
            ['file_path' => 'products/second.jpg', 'is_primary' => false],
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
            'comment' => 'وصف واضح وجودة ممتازة.',
            'reply' => 'نشكر ثقتك.',
        ]);

        $hiddenProduct = Product::factory()->create([
            'is_active' => false,
        ]);

        $showResponse = $this->get('/products/'.$product->id);
        $hiddenResponse = $this->get('/products/'.$hiddenProduct->id);

        $showResponse->assertOk();
        $showResponse->assertInertia(function (Assert $page) use ($product, $store, $storeOwner): void {
            $page->component('front/products/show')
                ->where('product.id', $product->id)
                ->where('product.title', $product->title)
                ->where('product.store.name', $store->name)
                ->where('product.store.owner_name', $storeOwner->name)
                ->where('product.attributes.0.name', 'الخامة')
                ->where('product.images.0.is_primary', true)
                ->where('product.reviews.0.reply', 'نشكر ثقتك.');
        });

        $hiddenResponse->assertNotFound();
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
            'headline' => 'متخصص في المنتجات اليدوية',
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
