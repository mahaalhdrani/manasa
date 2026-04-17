<?php

namespace Database\Factories;

use App\Models\Store;
use App\Models\StoreSetting;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreSetting>
 */
class StoreSettingFactory extends Factory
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
            'key' => fake()->unique()->randomElement([
                'shipping_enabled',
                'pickup_enabled',
                'local_shipping_fee',
                'national_shipping_fee',
                'free_shipping_threshold',
                'shipping_notes',
                'support_phone',
                'support_email',
            ]),
            'value' => fake()->sentence(),
        ];
    }
}
