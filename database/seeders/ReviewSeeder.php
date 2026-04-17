<?php

namespace Database\Seeders;

use App\Enums\OrderStatus;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;

class ReviewSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            OrderSeeder::class,
            ServiceSeeder::class,
        ]);

        $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->first();
        $customerUser = User::query()->where('email', 'customer@crafts.test')->first();

        if ($craftsmanUser === null || $customerUser === null || $craftsmanUser->store === null) {
            return;
        }

        $completedOrder = $craftsmanUser->store->orders()
            ->where('status', OrderStatus::Completed->value)
            ->first();
        $products = $craftsmanUser->store->products()->orderBy('id')->take(2)->get();

        if ($completedOrder === null || $products->isEmpty()) {
            return;
        }

        $reviewsPayload = [
            [
                'order_id' => $completedOrder->id,
                'reviewer_id' => $customerUser->id,
                'product_id' => $products->first()?->id,
                'service_id' => null,
                'rating' => 5,
                'comment' => 'جودة ممتازة والتسليم كان منظمًا جدًا، المنتج مطابق تمامًا لما تم الاتفاق عليه.',
                'reply' => 'شكرًا لك على الثقة الكريمة، ويسعدني جدًا أن التجربة نالت رضاك.',
            ],
            [
                'order_id' => $completedOrder->id,
                'reviewer_id' => $customerUser->id,
                'product_id' => $products->skip(1)->first()?->id ?? $products->first()?->id,
                'service_id' => null,
                'rating' => 4,
                'comment' => 'التنفيذ جميل جدًا، وأتمنى فقط وجود خيارات أكثر للتغليف في الطلب القادم.',
                'reply' => null,
            ],
        ];

        foreach ($reviewsPayload as $payload) {
            Review::query()->updateOrCreate(
                [
                    'order_id' => $payload['order_id'],
                    'reviewer_id' => $payload['reviewer_id'],
                    'product_id' => $payload['product_id'],
                    'service_id' => $payload['service_id'],
                ],
                [
                    'rating' => $payload['rating'],
                    'comment' => $payload['comment'],
                    'reply' => $payload['reply'],
                ],
            );
        }
    }
}
