<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

class CraftsmanAccountSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(RoleSeeder::class);

        $craftsmanUser = User::query()->firstOrCreate(
            ['email' => 'craftsman@crafts.test'],
            [
                'name' => 'Master Craftsman',
                'phone' => '966500000003',
                'password' => 'password',
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        $craftsmanUser->profile()->updateOrCreate([], [
            'name' => 'Master Craftsman',
            'headline' => 'حرفي معتمد',
            'specialty' => 'إنتاج يدوي مميز',
            'experience_years' => 12,
            'bio' => 'حرفي يقدم منتجات مصنوعة بعناية مع اهتمام بالتفاصيل والتشطيب النهائي.',
            'address' => 'الرياض - حي الياسمين',
            'business_name' => 'متجر لمسات الحرف',
        ]);

        $craftsmanUser->assignRole(UserRole::Craftsman);
    }
}
