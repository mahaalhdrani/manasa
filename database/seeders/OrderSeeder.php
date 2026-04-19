<?php

namespace Database\Seeders;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\City;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            StoreSeeder::class,
            ProductSeeder::class,
        ]);

        $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->first();

        if ($craftsmanUser === null || $craftsmanUser->store === null) {
            return;
        }

        $customerUser = User::query()->where('email', 'customer@crafts.test')->first();

        if ($customerUser === null) {
            $fallbackPhone = '9665'.str_pad(
                (string) ((int) User::query()->max('id') + 10000000),
                8,
                '0',
                STR_PAD_LEFT,
            );

            $customerUser = User::query()->create([
                'email' => 'customer@crafts.test',
                'name' => 'عميل تجريبي',
                'phone' => User::query()->where('phone', '966500000003')->exists()
                    ? $fallbackPhone
                    : '966500000003',
                'password' => 'password',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
        }

        $riyadhCity = City::query()->where('name', 'الرياض')->first();

        $customerUser->profile()->updateOrCreate([], [
            'name' => 'عميل تجريبي',
            'address' => 'حي الورود، الرياض',
            'country_id' => $riyadhCity?->governorate?->country_id,
            'governorate_id' => $riyadhCity?->governorate_id,
            'city_id' => $riyadhCity?->id,
        ]);
        $customerUser->assignRole(UserRole::Customer);

        $products = $craftsmanUser->store->products()->orderBy('id')->take(3)->get();

        if ($products->isEmpty()) {
            return;
        }

        $ordersPayload = [
            [
                'status' => OrderStatus::Pending,
                'payment_method' => 'cash_on_delivery',
                'location' => 'حي الياسمين، الرياض',
                'scheduled_date' => now()->addDays(2),
                'items' => [
                    [
                        'product' => $products->first(),
                        'quantity' => 1,
                    ],
                ],
                'notes' => [
                    ['status' => OrderStatus::Pending, 'notes' => 'تم استلام الطلب وينتظر مراجعة الحرفي.'],
                ],
            ],
            [
                'status' => OrderStatus::InProgress,
                'payment_method' => 'bank_transfer',
                'location' => 'حي النرجس، الرياض',
                'scheduled_date' => now()->addDays(4),
                'items' => [
                    [
                        'product' => $products->first(),
                        'quantity' => 1,
                    ],
                    [
                        'product' => $products->skip(1)->first() ?? $products->first(),
                        'quantity' => 2,
                    ],
                ],
                'notes' => [
                    ['status' => OrderStatus::Pending, 'notes' => 'تم استلام الطلب.'],
                    ['status' => OrderStatus::InProgress, 'notes' => 'بدأ تجهيز المنتجات المطلوبة.'],
                ],
            ],
            [
                'status' => OrderStatus::Completed,
                'payment_method' => 'cash_on_delivery',
                'location' => 'حي الندى، الرياض',
                'scheduled_date' => now()->subDay(),
                'items' => [
                    [
                        'product' => $products->skip(2)->first() ?? $products->first(),
                        'quantity' => 1,
                    ],
                ],
                'notes' => [
                    ['status' => OrderStatus::Pending, 'notes' => 'تم استلام الطلب.'],
                    ['status' => OrderStatus::Confirmed, 'notes' => 'تم تأكيد الطلب مع العميل.'],
                    ['status' => OrderStatus::Completed, 'notes' => 'تم تسليم الطلب بنجاح.'],
                ],
            ],
        ];

        foreach ($ordersPayload as $payload) {
            $subtotal = collect($payload['items'])->sum(
                static fn (array $item): float => ((float) $item['product']->price) * $item['quantity'],
            );
            $shippingCost = 25;

            $order = Order::query()->updateOrCreate(
                [
                    'store_id' => $craftsmanUser->store->id,
                    'buyer_id' => $customerUser->id,
                    'status' => $payload['status']->value,
                    'location' => $payload['location'],
                ],
                [
                    'subtotal' => $subtotal,
                    'shipping_cost' => $shippingCost,
                    'total_amount' => $subtotal + $shippingCost,
                    'scheduled_date' => $payload['scheduled_date'],
                    'payment_method' => $payload['payment_method'],
                    'city_id' => $riyadhCity?->id,
                ],
            );

            $order->items()->delete();

            foreach ($payload['items'] as $item) {
                $order->items()->create([
                    'item_type' => OrderItemType::Product->value,
                    'item_id' => $item['product']->id,
                    'quantity' => $item['quantity'],
                    'price' => $item['product']->price,
                ]);
            }

            if ($order->statusLogs()->doesntExist()) {
                foreach ($payload['notes'] as $log) {
                    $order->statusLogs()->create([
                        'status' => $log['status']->value,
                        'notes' => $log['notes'],
                    ]);
                }
            }
        }
    }
}
