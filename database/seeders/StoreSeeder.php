<?php

namespace Database\Seeders;

use App\Models\Store;
use App\Models\User;
use Illuminate\Database\Seeder;

class StoreSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    // public function run(): void
    // {
    //     $this->call(CraftsmanAccountSeeder::class);

    //     $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->first();

    //     if ($craftsmanUser === null) {
    //         return;
    //     }

    //     Store::query()->updateOrCreate(
    //         ['user_id' => $craftsmanUser->id],
    //         [
    //             'name' => $craftsmanUser->profile?->business_name ?? 'متجر لمسات الحرف',
    //             'description' => $craftsmanUser->profile?->bio,
    //             'is_verified' => true,
    //         ],
    //     );
    // }
    public function run(): void
    {
        $this->call(CraftsmanAccountSeeder::class);

        $craftsmen = User::role('craftsman')->get();

        foreach ($craftsmen as $user) {
            Store::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'name' => $user->profile?->business_name,
                    'description' => $user->profile?->bio,
                    'is_verified' => true,
                ]
            );
        }
    }
}
