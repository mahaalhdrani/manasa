<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Review>
 */
class ReviewFactory extends Factory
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
            'reviewer_id' => User::factory(),
            'product_id' => Product::factory(),
            'service_id' => null,
            'rating' => fake()->numberBetween(3, 5),
            'comment' => fake()->realText(140),
            'reply' => fake()->optional(0.4)->realText(100),
        ];
    }

    public function pendingReply(): static
    {
        return $this->state(fn (): array => [
            'reply' => null,
        ]);
    }
}
