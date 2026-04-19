<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $statusValues = collect(OrderStatus::values())
            ->map(fn (string $status): string => $status)
            ->all();
        $paymentMethods = ['cash_on_delivery', 'bank_transfer', 'card'];

        $filters = [
            'search' => trim((string) $request->string('search')->value()),
            'status' => in_array($request->string('status')->value(), [...$statusValues, 'all'], true)
                ? (string) $request->string('status')->value()
                : 'all',
            'payment_method' => in_array($request->string('payment_method')->value(), [...$paymentMethods, 'all'], true)
                ? (string) $request->string('payment_method')->value()
                : 'all',
        ];

        $ordersQuery = Order::query()
            ->with([
                'buyer:id,name,email',
                'store:id,user_id,name,is_verified',
                'store.user:id,name',
            ])
            ->withCount('items')
            ->latest('id')
            ->when($filters['search'] !== '', function (Builder $query) use ($filters): void {
                $search = $filters['search'];
                $numericSearch = is_numeric($search) ? (int) $search : null;

                $query->where(function (Builder $searchQuery) use ($search, $numericSearch): void {
                    if ($numericSearch !== null) {
                        $searchQuery->orWhere('id', $numericSearch);
                    }

                    $searchQuery
                        ->orWhere('location', 'like', "%{$search}%")
                        ->orWhereHas('buyer', function (Builder $buyerQuery) use ($search): void {
                            $buyerQuery
                                ->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        })
                        ->orWhereHas('store', function (Builder $storeQuery) use ($search): void {
                            $storeQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['status'] !== 'all', function (Builder $query) use ($filters): void {
                $query->where('status', $filters['status']);
            })
            ->when($filters['payment_method'] !== 'all', function (Builder $query) use ($filters): void {
                $query->where('payment_method', $filters['payment_method']);
            });

        $orders = $ordersQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Order $order): array => $this->transformOrderSummary($order));

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
            'filters' => $filters,
            'summary' => [
                'total_orders' => Order::query()->count(),
                'pending_orders' => Order::query()->where('status', OrderStatus::Pending->value)->count(),
                'active_orders' => Order::query()->whereIn('status', OrderStatus::activeValues())->count(),
                'completed_orders' => Order::query()->where('status', OrderStatus::Completed->value)->count(),
                'cancelled_orders' => Order::query()->where('status', OrderStatus::Cancelled->value)->count(),
                'total_value' => (float) Order::query()->sum('total_amount'),
            ],
            'status_options' => collect(OrderStatus::options())->values()->all(),
            'payment_options' => collect($paymentMethods)
                ->map(fn (string $paymentMethod): array => [
                    'value' => $paymentMethod,
                    'label' => $this->paymentMethodLabel($paymentMethod),
                ])
                ->values()
                ->all(),
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'buyer:id,name,email,phone',
            'store:id,user_id,name,is_verified',
            'store.user:id,name,email,phone',
            'items.productItem.primaryAttachment:id,attachable_id,attachable_type,file_path,is_primary',
            'items.productItem.craft:id,name',
            'items.serviceItem.craft:id,name',
            'statusLogs',
            'reviews.reviewer:id,name,email',
            'reviews.product:id,title',
            'reviews.service:id,title',
        ]);

        return Inertia::render('admin/orders/show', [
            'order' => [
                'id' => $order->id,
                'status' => $order->status?->value ?? (string) $order->status,
                'status_label' => $order->status?->label() ?? 'غير معروف',
                'subtotal' => (float) $order->subtotal,
                'shipping_cost' => (float) $order->shipping_cost,
                'total_amount' => (float) $order->total_amount,
                'location' => $order->location,
                'scheduled_date' => $order->scheduled_date?->toISOString(),
                'payment_method' => $order->payment_method,
                'payment_method_label' => $this->paymentMethodLabel($order->payment_method),
                'created_at' => $order->created_at?->toISOString(),
                'buyer' => [
                    'id' => $order->buyer?->id,
                    'name' => $order->buyer?->name ?? 'عميل غير معروف',
                    'email' => $order->buyer?->email,
                    'phone' => $order->buyer?->phone,
                ],
                'store' => [
                    'id' => $order->store?->id,
                    'name' => $order->store?->name ?? 'متجر غير معروف',
                    'is_verified' => (bool) ($order->store?->is_verified ?? false),
                    'owner_name' => $order->store?->user?->name ?? 'مستخدم غير معروف',
                    'owner_email' => $order->store?->user?->email,
                ],
                'items' => $order->items
                    ->map(function ($item): array {
                        $isProduct = $item->item_type === OrderItemType::Product;
                        $title = $isProduct
                            ? ($item->productItem?->title ?? 'منتج غير متوفر')
                            : ($item->serviceItem?->title ?? 'خدمة غير متوفرة');

                        return [
                            'id' => $item->id,
                            'item_type' => $item->item_type?->value ?? (string) $item->item_type,
                            'item_type_label' => $isProduct ? 'منتج' : 'خدمة',
                            'title' => $title,
                            'craft_name' => $isProduct
                                ? $item->productItem?->craft?->name
                                : $item->serviceItem?->craft?->name,
                            'quantity' => $item->quantity,
                            'price' => (float) $item->price,
                            'line_total' => (float) ($item->quantity * $item->price),
                            'image_url' => $isProduct
                                ? $item->productItem?->primaryAttachment?->url
                                : null,
                        ];
                    })
                    ->values()
                    ->all(),
                'status_logs' => $order->statusLogs
                    ->map(fn ($statusLog): array => [
                        'id' => $statusLog->id,
                        'status' => $statusLog->status?->value ?? (string) $statusLog->status,
                        'status_label' => $statusLog->status?->label() ?? 'غير معروف',
                        'notes' => $statusLog->notes,
                        'created_at' => $statusLog->created_at?->toISOString(),
                    ])
                    ->values()
                    ->all(),
                'reviews' => $order->reviews
                    ->map(fn ($review): array => [
                        'id' => $review->id,
                        'rating' => $review->rating,
                        'comment' => $review->comment,
                        'reply' => $review->reply,
                        'reviewer_name' => $review->reviewer?->name ?? $review->reviewer?->email ?? 'مستخدم غير معروف',
                        'item_title' => $review->product?->title ?? $review->service?->title ?? 'عنصر غير معروف',
                    ])
                    ->values()
                    ->all(),
            ],
        ]);
    }

    /**
     * @return array{
     *     id: int,
     *     status: string,
     *     status_label: string,
     *     total_amount: float,
     *     payment_method: string|null,
     *     payment_method_label: string,
     *     items_count: int,
     *     buyer_name: string,
     *     store_name: string,
     *     store_is_verified: bool,
     *     created_at: string|null
     * }
     */
    private function transformOrderSummary(Order $order): array
    {
        return [
            'id' => $order->id,
            'status' => $order->status?->value ?? (string) $order->status,
            'status_label' => $order->status?->label() ?? 'غير معروف',
            'total_amount' => (float) $order->total_amount,
            'payment_method' => $order->payment_method,
            'payment_method_label' => $this->paymentMethodLabel($order->payment_method),
            'items_count' => (int) ($order->items_count ?? 0),
            'buyer_name' => $order->buyer?->name ?? 'عميل غير معروف',
            'store_name' => $order->store?->name ?? 'متجر غير معروف',
            'store_is_verified' => (bool) ($order->store?->is_verified ?? false),
            'created_at' => $order->created_at?->toISOString(),
        ];
    }

    private function paymentMethodLabel(?string $paymentMethod): string
    {
        return match ($paymentMethod) {
            'cash_on_delivery' => 'الدفع عند الاستلام',
            'bank_transfer' => 'تحويل بنكي',
            'card' => 'بطاقة',
            null, '' => 'غير محدد',
            default => str($paymentMethod)->replace('_', ' ')->title()->value(),
        };
    }
}
