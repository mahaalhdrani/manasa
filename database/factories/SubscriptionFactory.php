<?php

namespace Database\Factories;

use App\Enums\SubscriptionPackage;
use App\Models\Store;
use App\Models\Subscription;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subscription>
 */
class SubscriptionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $package = fake()->randomElement(SubscriptionPackage::cases());
        $startDate = now()->subDays(fake()->numberBetween(0, 15))->startOfDay();

        return [
            'store_id' => Store::factory(),
            'package' => $package->value,
            'amount' => $package->amount(),
            'start_date' => $startDate->toDateString(),
            'end_date' => $startDate->copy()->addDays($package->durationDays() - 1)->toDateString(),
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'is_active' => false,
        ]);
    }

    public function expired(): static
    {
        $package = fake()->randomElement(SubscriptionPackage::cases());
        $startDate = now()->subDays(60)->startOfDay();

        return $this->state(fn (): array => [
            'package' => $package->value,
            'amount' => $package->amount(),
            'start_date' => $startDate->toDateString(),
            'end_date' => $startDate->copy()->addDays($package->durationDays() - 1)->toDateString(),
            'is_active' => false,
        ]);
    }
}
