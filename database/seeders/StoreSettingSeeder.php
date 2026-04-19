<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class StoreSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    // public function run(): void
    // {
    //     $this->call(StoreSeeder::class);

    //     $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->first();

    //     if ($craftsmanUser === null || $craftsmanUser->store === null) {
    //         return;
    //     }

    //     $settings = [
    //         'support_phone' => '966500000003',
    //         'support_email' => 'craftsman@crafts.test',
    //         'custom_order_policy' => 'نقبل الطلبات المخصصة بعد مراجعة التفاصيل وتأكيد المدة والسعر.',
    //         'pickup_notes' => 'يمكن الاستلام من المتجر بعد التنسيق المسبق بيوم واحد.',
    //         'shipping_enabled' => '1',
    //         'pickup_enabled' => '1',
    //         'local_shipping_fee' => '25',
    //         'national_shipping_fee' => '45',
    //         'free_shipping_threshold' => '750',
    //         'estimated_shipping_days' => '3',
    //         'shipping_notes' => 'يتم تأكيد تكلفة الشحن النهائية عند تجهيز الطلب إذا كان الحجم غير اعتيادي.',
    //     ];

    //     foreach ($settings as $key => $value) {
    //         $craftsmanUser->store->settings()->updateOrCreate(
    //             ['key' => $key],
    //             ['value' => $value],
    //         );
    //     }
    // }

    public function run(): void
    {
        $this->call(StoreSeeder::class);

        $craftsmen = User::role('craftsman')->get();

        foreach ($craftsmen as $user) {

            if ($user->store === null) {
                continue;
            }

            $settings = [
                'support_phone' => $user->phone,
                'support_email' => $user->email,
                'custom_order_policy' => 'نقبل الطلبات المخصصة بعد الاتفاق.',
                'pickup_notes' => 'يرجى التنسيق قبل الاستلام.',
                'shipping_enabled' => '1',
                'pickup_enabled' => '1',
                'local_shipping_fee' => '20',
                'national_shipping_fee' => '40',
                'free_shipping_threshold' => '500',
                'estimated_shipping_days' => '3',
            ];

            foreach ($settings as $key => $value) {
                $user->store->settings()->updateOrCreate(
                    ['key' => $key],
                    ['value' => $value]
                );
            }
        }
    }
}
