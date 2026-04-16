<?php

namespace Database\Factories;

use App\Models\Craft;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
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
            'price' => fake()->randomFloat(2, 50, 5000),
            'stock' => fake()->numberBetween(0, 30),
            'preparation_days' => fake()->numberBetween(1, 14),
            'attributes' => [
                ['name' => 'الخامة', 'value' => fake()->randomElement(['خشب طبيعي', 'جلد', 'فخار', 'فضة'])],
                ['name' => 'التشطيب', 'value' => fake()->randomElement(['مطفي', 'لامع', 'نقش يدوي'])],
            ],
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }

    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes): array => [
            'stock' => 0,
        ]);
    }
}
