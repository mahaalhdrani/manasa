<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            PermissionSeeder::class,
            SiteSettingSeeder::class,
            LocationSeeder::class,
            CraftSeeder::class,
            CraftsmanAccountSeeder::class,
            StoreSeeder::class,
            SubscriptionSeeder::class,
            StoreSettingSeeder::class,
            ProductSeeder::class,
            ServiceSeeder::class,
            OrderSeeder::class,
            ReviewSeeder::class,
        ]);

        $adminUser = User::query()->firstOrCreate([
            'email' => 'admin@crafts.test',
        ], [
            'name' => 'Platform Admin',
            'phone' => '966500000001',
            'password' => 'password',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $adminUser->profile()->updateOrCreate([], [
            'name' => 'Platform Admin',
        ]);
        $adminUser->assignRole(UserRole::Admin);

        $customerUser = User::query()->firstOrCreate([
            'email' => 'test@example.com',
        ], [
            'name' => 'Test User',
            'phone' => '966500000002',
            'password' => 'password',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $customerUser->profile()->updateOrCreate([], [
            'name' => 'Test User',
        ]);
        $customerUser->assignRole(UserRole::Customer);
    }
}
