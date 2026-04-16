<?php

namespace Database\Factories;

use App\Enums\OrderItemType;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'item_type' => OrderItemType::Product->value,
            'item_id' => Product::factory(),
            'quantity' => fake()->numberBetween(1, 4),
            'price' => fake()->randomFloat(2, 25, 600),
        ];
    }
}
