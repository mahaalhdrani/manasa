<?php

namespace Tests\Feature\Admin;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Attachment;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusLog;
use App\Models\Product;
use App\Models\Review;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrderOversightTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_orders_by_status_and_payment_method(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $storeOwner = User::factory()->create();
        $storeOwner->assignRole(UserRole::Craftsman);
        $store = Store::factory()
            ->for($storeOwner)
            ->create([
                'name' => 'متجر الطلبات',
            ]);

        $buyer = User::factory()->create([
            'name' => 'عميل الطلب',
        ]);

        $matchingOrder = Order::factory()
            ->pending()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'payment_method' => 'bank_transfer',
            ]);

        Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'payment_method' => 'cash_on_delivery',
            ]);

        $response = $this->actingAs($adminUser)->get(
            '/admin/orders?status=pending&payment_method=bank_transfer',
        );

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($matchingOrder, $store, $buyer): void {
            $page->component('admin/orders/index')
                ->has('orders.data', 1)
                ->where('orders.data.0.id', $matchingOrder->id)
                ->where('orders.data.0.store_name', $store->name)
                ->where('orders.data.0.buyer_name', $buyer->name)
                ->where('filters.status', 'pending')
                ->where('filters.payment_method', 'bank_transfer')
                ->where('summary.total_orders', 2)
                ->where('summary.pending_orders', 1);
        });
    }

    public function test_admin_can_view_order_details_with_items_logs_and_reviews(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $storeOwner = User::factory()->create([
            'name' => 'صاحب المتجر',
        ]);
        $storeOwner->assignRole(UserRole::Craftsman);
        $store = Store::factory()
            ->for($storeOwner)
            ->verified()
            ->create([
                'name' => 'متجر تفصيلي',
            ]);

        $product = Product::factory()
            ->for($store)
            ->create([
                'title' => 'قِربة جلدية',
            ]);

        Attachment::factory()->create([
            'attachable_type' => Product::class,
            'attachable_id' => $product->id,
            'file_path' => 'products/leather-bag.jpg',
            'is_primary' => true,
        ]);

        $buyer = User::factory()->create([
            'name' => 'مشتري الطلب',
        ]);

        $order = Order::factory()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'status' => OrderStatus::Confirmed->value,
                'payment_method' => 'cash_on_delivery',
                'total_amount' => 180,
            ]);

        OrderItem::factory()
            ->for($order)
            ->create([
                'item_type' => OrderItemType::Product->value,
                'item_id' => $product->id,
                'quantity' => 2,
                'price' => 90,
            ]);

        OrderStatusLog::factory()
            ->for($order)
            ->create([
                'status' => OrderStatus::Confirmed->value,
                'notes' => 'تمت مراجعة الطلب',
                'created_at' => now(),
            ]);

        Review::factory()
            ->for($order)
            ->for($buyer, 'reviewer')
            ->for($product)
            ->create([
                'rating' => 5,
                'comment' => 'طلب ممتاز',
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/orders/'.$order->id);

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($order, $store, $buyer, $product): void {
            $page->component('admin/orders/show')
                ->where('order.id', $order->id)
                ->where('order.store.name', $store->name)
                ->where('order.buyer.name', $buyer->name)
                ->where('order.items.0.title', $product->title)
                ->where('order.items.0.item_type', 'product')
                ->where('order.items.0.image_url', '/storage/products/leather-bag.jpg')
                ->where('order.status_logs.0.status', 'confirmed')
                ->where('order.status_logs.0.notes', 'تمت مراجعة الطلب')
                ->where('order.reviews.0.item_title', $product->title)
                ->where('order.reviews.0.reviewer_name', $buyer->name);
        });
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
