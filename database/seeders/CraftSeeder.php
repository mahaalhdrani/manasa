<?php

namespace Database\Seeders;

use App\Models\Craft;
use Illuminate\Database\Seeder;

class CraftSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $crafts = [
            ['name' => 'نجارة وخشب', 'slug' => 'woodwork'],
            ['name' => 'خزف وفخار', 'slug' => 'ceramics'],
            ['name' => 'خياطة وتطريز', 'slug' => 'sewing'],
            ['name' => 'صياغة الفضة', 'slug' => 'silver-smithing'],
            ['name' => 'جلديات يدوية', 'slug' => 'leatherwork'],
            ['name' => 'عطور وبخور', 'slug' => 'perfumes'],
            ['name' => 'سعف ونسيج', 'slug' => 'weaving'],
            ['name' => 'إكسسوارات يدوية', 'slug' => 'accessories'],
        ];

        foreach ($crafts as $craft) {
            Craft::query()->updateOrCreate(
                ['slug' => $craft['slug']],
                [
                    'name' => $craft['name'],
                    'path' => $craft['slug'],
                    'parent_id' => null,
                ],
            );
        }
    }
}
