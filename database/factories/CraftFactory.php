<?php

namespace Database\Factories;

use App\Models\Craft;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Craft>
 */
class CraftFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $craftName = fake()->unique()->words(2, true);
        $craftSlug = Str::slug($craftName);

        return [
            'name' => Str::title($craftName),
            'slug' => $craftSlug,
            'parent_id' => null,
            'path' => $craftSlug,
        ];
    }
}
