<?php

namespace Database\Seeders;

use App\Enums\ServicePriceType;
use App\Models\Craft;
use App\Models\Service;
use App\Models\Store;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            CraftSeeder::class,
            StoreSeeder::class,
        ]);

        $store = Store::query()->first();

        if ($store === null) {
            return;
        }

        $crafts = Craft::query()->orderBy('id')->get()->keyBy('slug');

        $services = [
            [
                'title' => 'تصميم قطعة خشبية مخصصة',
                'craft_slug' => 'woodwork',
                'description' => 'تصميم وتنفيذ قطعة خشبية حسب المقاس والهوية المطلوبة مع مراجعة التفاصيل قبل التنفيذ.',
                'price_type' => ServicePriceType::Fixed->value,
                'base_price' => 650,
                'duration_minutes' => 4320,
                'is_active' => true,
            ],
            [
                'title' => 'جلسة استشارة فنية للحِرفة',
                'craft_slug' => 'ceramics',
                'description' => 'استشارة مباشرة لتحديد الخامات المناسبة، خطوات التنفيذ، وخطة العمل للقطعة المطلوبة.',
                'price_type' => ServicePriceType::Hourly->value,
                'base_price' => 180,
                'duration_minutes' => 60,
                'is_active' => true,
            ],
            [
                'title' => 'تنفيذ مشروع جلدي خاص',
                'craft_slug' => 'leatherwork',
                'description' => 'خدمة مرنة للمشاريع الجلدية الخاصة مع تسعير نهائي بعد مراجعة الطلب والتفاصيل.',
                'price_type' => ServicePriceType::Negotiable->value,
                'base_price' => 300,
                'duration_minutes' => 2880,
                'is_active' => false,
            ],
        ];

        foreach ($services as $service) {
            $craft = $crafts->get($service['craft_slug']);

            if ($craft === null) {
                continue;
            }

            Service::query()->updateOrCreate(
                [
                    'store_id' => $store->id,
                    'title' => $service['title'],
                ],
                [
                    'craft_id' => $craft->id,
                    'description' => $service['description'],
                    'price_type' => $service['price_type'],
                    'base_price' => $service['base_price'],
                    'duration_minutes' => $service['duration_minutes'],
                    'is_active' => $service['is_active'],
                ],
            );
        }
    }
}
