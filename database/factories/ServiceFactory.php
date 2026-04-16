<?php

namespace Database\Factories;

use App\Enums\ServicePriceType;
use App\Models\Craft;
use App\Models\Service;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'store_id' => Store::factory(),
            'craft_id' => Craft::factory(),
            'title' => str(fake()->unique()->words(3, true))->title()->value(),
            'description' => fake()->paragraphs(2, true),
            'price_type' => fake()->randomElement(ServicePriceType::values()),
            'base_price' => fake()->randomFloat(2, 80, 2000),
            'duration_minutes' => fake()->numberBetween(30, 480),
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }
}
