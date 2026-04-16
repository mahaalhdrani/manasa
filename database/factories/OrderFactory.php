<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\Store;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = fake()->randomFloat(2, 80, 1600);
        $shippingCost = fake()->randomElement([0, 15, 25, 40]);

        return [
            'buyer_id' => User::factory(),
            'store_id' => Store::factory(),
            'subtotal' => $subtotal,
            'shipping_cost' => $shippingCost,
            'total_amount' => $subtotal + $shippingCost,
            'status' => fake()->randomElement(OrderStatus::values()),
            'city_id' => null,
            'location' => fake()->address(),
            'scheduled_date' => fake()->optional()->dateTimeBetween('now', '+10 days'),
            'payment_method' => fake()->randomElement(['cash_on_delivery', 'bank_transfer']),
        ];
    }

    public function pending(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => OrderStatus::Pending->value,
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => OrderStatus::Completed->value,
        ]);
    }
}
