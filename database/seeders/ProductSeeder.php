<?php

namespace Database\Seeders;

use App\Models\Craft;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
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

        $products = [
            [
                'title' => 'طاولة قهوة من خشب الزان',
                'craft_slug' => 'woodwork',
                'description' => 'طاولة مصنوعة يدوياً بسطح معالج ضد الرطوبة وتفاصيل نجارة دقيقة.',
                'price' => 420,
                'stock' => 5,
                'preparation_days' => 4,
                'attributes' => [
                    ['name' => 'الخامة', 'value' => 'خشب زان'],
                    ['name' => 'اللون', 'value' => 'بني طبيعي'],
                ],
                'is_active' => true,
            ],
            [
                'title' => 'مبخرة فخار مزخرفة',
                'craft_slug' => 'ceramics',
                'description' => 'قطعة فخارية يدوية بزخارف تقليدية مناسبة للهدايا والمناسبات.',
                'price' => 180,
                'stock' => 11,
                'preparation_days' => 2,
                'attributes' => [
                    ['name' => 'الخامة', 'value' => 'فخار محروق'],
                    ['name' => 'الاستخدام', 'value' => 'بخور وعطور'],
                ],
                'is_active' => true,
            ],
            [
                'title' => 'محفظة جلدية محفورة',
                'craft_slug' => 'leatherwork',
                'description' => 'محفظة جلدية طبيعية بحفر يدوي مع إمكانية تخصيص الاسم.',
                'price' => 260,
                'stock' => 0,
                'preparation_days' => 3,
                'attributes' => [
                    ['name' => 'الخامة', 'value' => 'جلد طبيعي'],
                    ['name' => 'التخصيص', 'value' => 'متاح'],
                ],
                'is_active' => false,
            ],
        ];

        foreach ($products as $product) {
            $craft = $crafts->get($product['craft_slug']);

            if ($craft === null) {
                continue;
            }

            Product::query()->updateOrCreate(
                [
                    'store_id' => $store->id,
                    'title' => $product['title'],
                ],
                [
                    'craft_id' => $craft->id,
                    'description' => $product['description'],
                    'price' => $product['price'],
                    'stock' => $product['stock'],
                    'preparation_days' => $product['preparation_days'],
                    'attributes' => $product['attributes'],
                    'is_active' => $product['is_active'],
                ],
            );
        }
    }
}
