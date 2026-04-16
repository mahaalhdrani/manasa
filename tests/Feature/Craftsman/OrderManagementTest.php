<?php

namespace Tests\Feature\Craftsman;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrderManagementTest extends TestCase
{
    use RefreshDatabase;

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
            'bio' => 'وصف تعريفي للمتجر.',
        ]);
        $craftsmanUser->assignRole(UserRole::Craftsman);

        $store = Store::factory()->for($craftsmanUser)->create();

        return [$craftsmanUser, $store];
    }

    public function test_craftsman_can_view_only_his_orders_in_index(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('orders-one@example.com');
        [, $otherCraftsmanStore] = $this->createCraftsmanUser('orders-two@example.com');
        $buyer = User::factory()->create();

        $craftsmanOrder = Order::factory()
            ->for($buyer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Pending->value,
            ]);

        Order::factory()
            ->for($buyer, 'buyer')
            ->for($otherCraftsmanStore)
            ->create([
                'status' => OrderStatus::Completed->value,
            ]);

        $craftsmanOrder->items()->create([
            'item_type' => OrderItemType::Product->value,
            'item_id' => Product::factory()->for($craftsmanStore)->create()->id,
            'quantity' => 2,
            'price' => 120,
        ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/orders');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($craftsmanOrder): void {
            $page->component('craftsman/orders/index')
                ->has('orders.data', 1)
                ->where('orders.data.0.id', $craftsmanOrder->id)
                ->where('orders.data.0.status', OrderStatus::Pending->value)
                ->where('summary.total_orders', 1)
                ->where('summary.pending_orders', 1);
        });
    }

    public function test_craftsman_can_view_order_details_and_update_status(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('orders-show@example.com');
        $buyer = User::factory()->create([
            'name' => 'Buyer Name',
            'email' => 'buyer@example.com',
        ]);
        $buyer->profile()->update([
            'address' => 'حي الريان، الرياض',
        ]);

        $product = Product::factory()->for($craftsmanStore)->create([
            'title' => 'منتج الطلب',
        ]);

        $order = Order::factory()
            ->for($buyer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Pending->value,
            ]);

        $order->items()->create([
            'item_type' => OrderItemType::Product->value,
            'item_id' => $product->id,
            'quantity' => 2,
            'price' => 150,
        ]);

        $order->statusLogs()->create([
            'status' => OrderStatus::Pending->value,
            'notes' => 'تم استقبال الطلب.',
        ]);

        $showResponse = $this->actingAs($craftsmanUser)->get('/craftsman/orders/'.$order->id);

        $showResponse->assertOk();
        $showResponse->assertInertia(function (Assert $page) use ($order): void {
            $page->component('craftsman/orders/show')
                ->where('order.id', $order->id)
                ->where('order.items.0.title', 'منتج الطلب')
                ->where('order.status_logs.0.status', OrderStatus::Pending->value);
        });

        $updateResponse = $this->actingAs($craftsmanUser)
            ->patch('/craftsman/orders/'.$order->id.'/status', [
                'status' => OrderStatus::InProgress->value,
                'notes' => 'بدأ التنفيذ اليوم.',
            ]);

        $updateResponse->assertRedirect('/craftsman/orders/'.$order->id);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => OrderStatus::InProgress->value,
        ]);
        $this->assertDatabaseHas('order_status_logs', [
            'order_id' => $order->id,
            'status' => OrderStatus::InProgress->value,
            'notes' => 'بدأ التنفيذ اليوم.',
        ]);
    }

    public function test_craftsman_cannot_manage_another_craftsmans_order(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser] = $this->createCraftsmanUser('orders-owner@example.com');
        [, $otherCraftsmanStore] = $this->createCraftsmanUser('orders-visitor@example.com');
        $buyer = User::factory()->create();

        $order = Order::factory()
            ->for($buyer, 'buyer')
            ->for($otherCraftsmanStore)
            ->create();

        $showResponse = $this->actingAs($craftsmanUser)->get('/craftsman/orders/'.$order->id);

        $updateResponse = $this->actingAs($craftsmanUser)
            ->patch('/craftsman/orders/'.$order->id.'/status', [
                'status' => OrderStatus::Completed->value,
            ]);

        $showResponse->assertNotFound();
        $updateResponse->assertNotFound();
    }
}
