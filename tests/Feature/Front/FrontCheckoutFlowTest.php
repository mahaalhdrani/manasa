<?php

namespace Tests\Feature\Front;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Models\City;
use App\Models\Country;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\Product;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FrontCheckoutFlowTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{0: User, 1: Store}
     */
    private function createPublicStore(string $email): array
    {
        $craftsmanUser = User::factory()->create([
            'email' => $email,
            'is_active' => true,
        ]);

        $craftsmanUser->profile()->update([
            'headline' => 'حرفي موثوق على الواجهة العامة',
            'address' => 'صنعاء',
            'bio' => 'نبذة مختصرة عن المتجر.',
        ]);

        $store = Store::factory()->for($craftsmanUser)->create([
            'name' => 'متجر '.str($email)->before('@')->title()->value(),
            'is_verified' => true,
        ]);

        return [$craftsmanUser, $store];
    }

    public function test_guest_can_add_product_and_service_to_cart_and_view_them(): void
    {
        [, $store] = $this->createPublicStore('front-cart@example.com');

        $product = Product::factory()
            ->for($store)
            ->create([
                'title' => 'محفظة جلدية',
                'price' => 120,
                'stock' => 5,
            ]);

        $service = Service::factory()
            ->for($store)
            ->create([
                'title' => 'خدمة تلميع يدوي',
                'base_price' => 40,
            ]);

        $this->withHeader('referer', '/craftsmen/'.$store->id)
            ->post('/cart/items', [
                'item_type' => 'product',
                'item_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertRedirect('/craftsmen/'.$store->id);

        $this->withHeader('referer', '/craftsmen/'.$store->id)
            ->post('/cart/items', [
                'item_type' => 'service',
                'item_id' => $service->id,
                'quantity' => 1,
            ])
            ->assertRedirect('/craftsmen/'.$store->id);

        $response = $this->get('/cart');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($store): void {
            $page->component('front/cart/index')
                ->where('can_checkout', false)
                ->where('cart.is_empty', false)
                ->where('cart.items_count', 2)
                ->where('cart.total_quantity', 3)
                ->where('cart.stores.0.name', $store->name)
                ->where('cart.stores.0.items.0.title', 'محفظة جلدية')
                ->where('cart.stores.0.items.1.title', 'خدمة تلميع يدوي');
        });
    }

    public function test_authenticated_customer_can_checkout_and_view_created_orders(): void
    {
        $country = Country::factory()->create(['name' => 'اليمن']);
        $governorate = Governorate::factory()->for($country)->create(['name' => 'أمانة العاصمة']);
        $city = City::factory()->for($governorate)->create(['name' => 'صنعاء']);

        $buyer = User::factory()->create([
            'name' => 'Front Buyer',
            'email' => 'buyer-front@example.com',
        ]);
        $buyer->profile()->update([
            'address' => 'حي الصافية - صنعاء',
            'country_id' => $country->id,
            'governorate_id' => $governorate->id,
            'city_id' => $city->id,
        ]);

        [, $firstStore] = $this->createPublicStore('front-first@example.com');
        [, $secondStore] = $this->createPublicStore('front-second@example.com');

        $product = Product::factory()
            ->for($firstStore)
            ->create([
                'title' => 'صندوق خشبي',
                'price' => 150,
                'stock' => 10,
            ]);

        $service = Service::factory()
            ->for($secondStore)
            ->create([
                'title' => 'خدمة نقش مخصص',
                'base_price' => 90,
            ]);

        $this->actingAs($buyer)
            ->withHeader('referer', '/craftsmen/'.$firstStore->id)
            ->post('/cart/items', [
                'item_type' => 'product',
                'item_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertRedirect('/craftsmen/'.$firstStore->id);

        $this->actingAs($buyer)
            ->withHeader('referer', '/craftsmen/'.$secondStore->id)
            ->post('/cart/items', [
                'item_type' => 'service',
                'item_id' => $service->id,
                'quantity' => 1,
            ])
            ->assertRedirect('/craftsmen/'.$secondStore->id);

        $checkoutResponse = $this->actingAs($buyer)->get('/checkout');

        $checkoutResponse->assertOk();
        $checkoutResponse->assertInertia(function (Assert $page) use ($city): void {
            $page->component('front/cart/checkout')
                ->where('cart.items_count', 2)
                ->where('cart.stores.0.items_count', 1)
                ->where('checkout_defaults.city_id', $city->id);
        });

        $placeOrderResponse = $this->actingAs($buyer)
            ->post('/checkout', [
                'country_id' => $country->id,
                'governorate_id' => $governorate->id,
                'city_id' => $city->id,
                'location' => 'صنعاء - شارع الزبيري',
                'payment_method' => 'cash_on_delivery',
                'scheduled_date' => now()->addDay()->toDateString(),
            ]);

        $placeOrderResponse->assertRedirect('/orders');

        $buyerOrders = Order::query()
            ->where('buyer_id', $buyer->id)
            ->orderBy('store_id')
            ->get();

        $this->assertCount(2, $buyerOrders);
        $this->assertDatabaseHas('orders', [
            'buyer_id' => $buyer->id,
            'store_id' => $firstStore->id,
            'subtotal' => 300.00,
            'total_amount' => 300.00,
            'status' => OrderStatus::Pending->value,
            'city_id' => $city->id,
        ]);
        $this->assertDatabaseHas('orders', [
            'buyer_id' => $buyer->id,
            'store_id' => $secondStore->id,
            'subtotal' => 90.00,
            'total_amount' => 90.00,
            'status' => OrderStatus::Pending->value,
            'city_id' => $city->id,
        ]);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $buyerOrders[0]->id,
            'item_type' => OrderItemType::Product->value,
            'item_id' => $product->id,
            'quantity' => 2,
            'price' => 150.00,
        ]);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $buyerOrders[1]->id,
            'item_type' => OrderItemType::Service->value,
            'item_id' => $service->id,
            'quantity' => 1,
            'price' => 90.00,
        ]);
        $this->assertDatabaseCount('order_status_logs', 2);

        $ordersIndexResponse = $this->actingAs($buyer)->get('/orders');

        $ordersIndexResponse->assertOk();
        $ordersIndexResponse->assertInertia(function (Assert $page): void {
            $page->component('front/orders/index')
                ->has('orders.data', 2);
        });

        $orderShowResponse = $this->actingAs($buyer)->get('/orders/'.$buyerOrders[0]->id);

        $orderShowResponse->assertOk();
        $orderShowResponse->assertInertia(function (Assert $page) use ($buyerOrders): void {
            $page->component('front/orders/show')
                ->where('order.id', $buyerOrders[0]->id)
                ->where('order.items.0.item_type', OrderItemType::Product->value);
        });

        $this->actingAs($buyer)
            ->get('/cart')
            ->assertInertia(fn (Assert $page): Assert => $page
                ->component('front/cart/index')
                ->where('cart.is_empty', true));
    }

    public function test_customer_cannot_view_another_customers_order(): void
    {
        $owner = User::factory()->create();
        $visitor = User::factory()->create();
        [, $store] = $this->createPublicStore('orders-owner-front@example.com');

        $order = Order::factory()
            ->for($owner, 'buyer')
            ->for($store)
            ->create();

        $this->actingAs($visitor)
            ->get('/orders/'.$order->id)
            ->assertNotFound();
    }
}
