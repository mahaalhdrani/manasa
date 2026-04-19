<?php

namespace App\Http\Controllers\Front;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Front\AddCartItemRequest;
use App\Http\Requests\Front\CheckoutRequest;
use App\Http\Requests\Front\UpdateCartItemRequest;
use App\Models\Order;
use App\Models\Product;
use App\Models\Service;
use App\Models\User;
use App\Support\CartManager;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(CartManager $cartManager): Response
    {
        return Inertia::render('front/cart/index', [
            'cart' => $cartManager->summary(),
            'can_checkout' => auth()->check(),
        ]);
    }

    public function store(AddCartItemRequest $request, CartManager $cartManager): RedirectResponse
    {
        $validated = $request->validated();
        $itemType = (string) $validated['item_type'];
        $itemId = (int) $validated['item_id'];
        $quantity = (int) ($validated['quantity'] ?? 1);

        if ($itemType === OrderItemType::Product->value) {
            $product = Product::query()
                ->whereKey($itemId)
                ->where('is_active', true)
                ->where('stock', '>', 0)
                ->whereHas('store', fn (Builder $query): Builder => $this->publicStoreScope($query))
                ->first();

            if (! $product instanceof Product) {
                return back()->with('error', 'هذا المنتج غير متاح حاليًا.');
            }

            $cartManager->addProduct($product, $quantity);

            return back()->with('success', 'تمت إضافة المنتج إلى السلة.');
        }

        $service = Service::query()
            ->whereKey($itemId)
            ->where('is_active', true)
            ->whereHas('store', fn (Builder $query): Builder => $this->publicStoreScope($query))
            ->first();

        if (! $service instanceof Service) {
            return back()->with('error', 'هذه الخدمة غير متاحة حاليًا.');
        }

        $cartManager->addService($service);

        return back()->with('success', 'تمت إضافة الخدمة إلى السلة.');
    }

    public function update(UpdateCartItemRequest $request, string $itemKey, CartManager $cartManager): RedirectResponse
    {
        if ($cartManager->find($itemKey) === null) {
            return back()->with('error', 'العنصر المطلوب غير موجود في السلة.');
        }

        $cartManager->updateQuantity($itemKey, (int) $request->integer('quantity'));

        return back()->with('success', 'تم تحديث السلة بنجاح.');
    }

    public function destroy(string $itemKey, CartManager $cartManager): RedirectResponse
    {
        if ($cartManager->find($itemKey) === null) {
            return back()->with('error', 'العنصر المطلوب غير موجود في السلة.');
        }

        $cartManager->remove($itemKey);

        return back()->with('success', 'تم حذف العنصر من السلة.');
    }

    public function checkout(Request $request, CartManager $cartManager): RedirectResponse|Response
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $cart = $cartManager->summary();

        if ($cart['is_empty'] === true) {
            return redirect()->route('cart.index')
                ->with('error', 'السلة فارغة حاليًا. أضف عناصر أولًا.');
        }

        return Inertia::render('front/cart/checkout', [
            'cart' => $cart,
            'checkout_defaults' => [
                'country_id' => $user->profile?->country_id,
                'governorate_id' => $user->profile?->governorate_id,
                'city_id' => $user->profile?->city_id,
                'location' => $user->profile?->address ?? '',
                'payment_method' => 'cash_on_delivery',
                'scheduled_date' => null,
            ],
            'payment_method_options' => [
                ['value' => 'cash_on_delivery', 'label' => 'الدفع عند الاستلام'],
                ['value' => 'bank_transfer', 'label' => 'تحويل بنكي'],
            ],
        ]);
    }

    public function placeOrder(CheckoutRequest $request, CartManager $cartManager): RedirectResponse
    {
        /** @var User|null $buyer */
        $buyer = $request->user();

        abort_unless($buyer instanceof User, 403);

        $cart = $cartManager->summary();

        if ($cart['is_empty'] === true) {
            return redirect()->route('cart.index')
                ->with('error', 'السلة فارغة حاليًا. أضف عناصر أولًا.');
        }

        $validated = $request->validated();
        $createdOrdersCount = 0;

        DB::transaction(function () use (
            $buyer,
            $cart,
            $validated,
            &$createdOrdersCount,
        ): void {
            foreach ($cart['stores'] as $storeGroup) {
                $order = Order::query()->create([
                    'buyer_id' => $buyer->id,
                    'store_id' => $storeGroup['id'],
                    'subtotal' => $storeGroup['subtotal'],
                    'shipping_cost' => 0,
                    'total_amount' => $storeGroup['subtotal'],
                    'status' => OrderStatus::Pending->value,
                    'city_id' => $validated['city_id'] ?? null,
                    'location' => $validated['location'],
                    'scheduled_date' => $validated['scheduled_date'] ?: null,
                    'payment_method' => $validated['payment_method'],
                ]);

                foreach ($storeGroup['items'] as $item) {
                    $order->items()->create([
                        'item_type' => $item['item_type'],
                        'item_id' => $item['item_id'],
                        'quantity' => $item['quantity'],
                        'price' => $item['unit_price'],
                    ]);
                }

                $order->statusLogs()->create([
                    'status' => OrderStatus::Pending->value,
                    'notes' => 'تم إنشاء الطلب من الواجهة العامة.',
                ]);

                $createdOrdersCount++;
            }
        });

        $cartManager->clear();

        return redirect()
            ->route('customer.orders.index')
            ->with(
                'success',
                $createdOrdersCount > 1
                    ? "تم إنشاء {$createdOrdersCount} طلبات بنجاح."
                    : 'تم إنشاء الطلب بنجاح.',
            );
    }

    private function publicStoreScope(Builder $query): Builder
    {
        return $query->whereHas('user', fn (Builder $userQuery): Builder => $userQuery->where('is_active', true));
    }
}
