<?php

namespace Database\Seeders;

use App\Enums\SubscriptionPackage;
use App\Models\User;
use Illuminate\Database\Seeder;

class SubscriptionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(StoreSeeder::class);

        $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->first();

        if ($craftsmanUser === null || $craftsmanUser->store === null) {
            return;
        }

        $craftsmanUser->store->subscriptions()->updateOrCreate(
            [
                'package' => SubscriptionPackage::Basic->value,
                'start_date' => now()->subDays(65)->toDateString(),
            ],
            [
                'amount' => SubscriptionPackage::Basic->amount(),
                'end_date' => now()->subDays(36)->toDateString(),
                'is_active' => false,
            ],
        );

        $craftsmanUser->store->subscriptions()->updateOrCreate(
            [
                'package' => SubscriptionPackage::Growth->value,
                'start_date' => now()->subDays(10)->toDateString(),
            ],
            [
                'amount' => SubscriptionPackage::Growth->amount(),
                'end_date' => now()->addDays(19)->toDateString(),
                'is_active' => true,
            ],
        );
    }
}
