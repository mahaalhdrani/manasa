<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\City;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CraftsmanAccountSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RoleSeeder::class);

        $craftsmen = [
            [
                'name' => 'Master Craftsman',
                'email' => 'craftsman@crafts.test',
                'phone' => '966500000003',
                'headline' => 'حرفي رئيسي',
                'specialty' => 'أعمال يدوية مخصصة',
                'experience' => 15,
                'address' => 'صنعاء - المدينة القديمة',
                'city_name' => 'صنعاء',
                'business_name' => 'متجر لمسات الحرف',
            ],
            [
                'name' => 'أحمد النجار',
                'email' => 'craftsman1@crafts.test',
                'phone' => '9665000000011',
                'headline' => 'نجار محترف',
                'specialty' => 'أعمال الخشب',
                'experience' => 10,
                'address' => 'صنعاء - التحرير',
                'city_name' => 'صنعاء',
                'business_name' => 'ورشة النجار الحديث',
            ],
            [
                'name' => 'محمد الحدّاد',
                'email' => 'craftsman2@crafts.test',
                'phone' => '9665000000022',
                'headline' => 'حداد متخصص',
                'specialty' => 'تشكيل الحديد',
                'experience' => 8,
                'address' => 'صنعاء - شميلة',
                'city_name' => 'صنعاء',
                'business_name' => 'مصنع الحديد العصري',
            ],
            [
                'name' => 'سالم الديكور',
                'email' => 'craftsman3@crafts.test',
                'phone' => '9665000000033',
                'headline' => 'خبير ديكور',
                'specialty' => 'تشطيبات داخلية',
                'experience' => 12,
                'address' => 'صنعاء - حدة',
                'city_name' => 'صنعاء',
                'business_name' => 'لمسات فنية للديكور',
            ],
        ];

        $cities = City::query()
            ->with('governorate.country')
            ->get()
            ->keyBy('name');

        foreach ($craftsmen as $craft) {
            $city = $cities->get($craft['city_name']);

            $user = User::query()->updateOrCreate(
                ['email' => $craft['email']],
                [
                    'name' => $craft['name'],
                    'phone' => $craft['phone'],
                    'password' => Hash::make('password'),
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]
            );

            $user->profile()->updateOrCreate([], [
                'name' => $craft['name'],
                'headline' => $craft['headline'],
                'specialty' => $craft['specialty'],
                'experience_years' => $craft['experience'],
                'bio' => 'حرفي محترف يقدم خدمات عالية الجودة.',
                'address' => $craft['address'],
                'country_id' => $city?->governorate?->country?->id,
                'governorate_id' => $city?->governorate?->id,
                'city_id' => $city?->id,
                'business_name' => $craft['business_name'],
            ]);

            $user->assignRole(UserRole::Craftsman);
        }
    }
}
