<?php

namespace Database\Seeders;

use App\Models\Country;
use Illuminate\Database\Seeder;

class LocationSeeder extends Seeder
{
    public function run(): void
    {
        $locations = [
            [
                'name' => 'اليمن',
                'governorates' => [
                    [
                        'name' => 'أمانة العاصمة',
                        'cities' => ['صنعاء'],
                    ],
                    [
                        'name' => 'تعز',
                        'cities' => ['تعز'],
                    ],
                    [
                        'name' => 'عدن',
                        'cities' => ['عدن'],
                    ],
                ],
            ],
            [
                'name' => 'المملكة العربية السعودية',
                'governorates' => [
                    [
                        'name' => 'منطقة الرياض',
                        'cities' => ['الرياض', 'الخرج', 'الدرعية'],
                    ],
                    [
                        'name' => 'منطقة مكة المكرمة',
                        'cities' => ['جدة', 'مكة المكرمة', 'الطائف'],
                    ],
                    [
                        'name' => 'المنطقة الشرقية',
                        'cities' => ['الدمام', 'الخبر', 'الأحساء'],
                    ],
                    [
                        'name' => 'منطقة المدينة المنورة',
                        'cities' => ['المدينة المنورة'],
                    ],
                ],
            ],
        ];

        foreach ($locations as $countryPayload) {
            $country = Country::query()->updateOrCreate(
                ['name' => $countryPayload['name']],
                ['name' => $countryPayload['name']],
            );

            foreach ($countryPayload['governorates'] as $governoratePayload) {
                $governorate = $country->governorates()->updateOrCreate(
                    ['name' => $governoratePayload['name']],
                    ['name' => $governoratePayload['name']],
                );

                foreach ($governoratePayload['cities'] as $cityName) {
                    $governorate->cities()->updateOrCreate(
                        ['name' => $cityName],
                        ['name' => $cityName],
                    );
                }
            }
        }
    }
}
