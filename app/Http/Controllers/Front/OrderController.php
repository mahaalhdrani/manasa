<?php

namespace App\Http\Controllers\Front;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $buyer = $request->user();

        abort_unless($buyer instanceof User, 403);

        $validatedFilters = $request->validate([
            'status' => ['nullable', 'string'],
            'search' => ['nullable', 'string', 'max:255'],
        ]);

        $filters = [
            'status' => (string) ($validatedFilters['status'] ?? 'all'),
            'search' => trim((string) ($validatedFilters['search'] ?? '')),
        ];

        $ordersQuery = $this->buyerOrdersQuery($buyer)
            ->with(['store:id,name,is_verified'])
            ->withCount('items')
            ->withSum('items as total_quantity', 'quantity');

        if ($filters['status'] !== 'all' && in_array($filters['status'], OrderStatus::values(), true)) {
            $ordersQuery->where('status', $filters['status']);
        }

        if ($filters['search'] !== '') {
            $searchTerm = $filters['search'];

            $ordersQuery->where(function (Builder $query) use ($searchTerm): void {
                if (is_numeric($searchTerm)) {
                    $query->where('id', (int) $searchTerm)
                        ->orWhereHas('store', function (Builder $storeQuery) use ($searchTerm): void {
                            $storeQuery->where('name', 'like', '%'.$searchTerm.'%');
                        });

                    return;
                }

                $query->whereHas('store', function (Builder $storeQuery) use ($searchTerm): void {
                    $storeQuery->where('name', 'like', '%'.$searchTerm.'%');
                });
            });
        }

        $orders = $ordersQuery
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Order $order): array => $this->transformOrderSummary($order));

        return Inertia::render('front/orders/index', [
            'orders' => $orders,
            'filters' => $filters,
            'status_options' => array_merge([
                ['value' => 'all', 'label' => 'كل الطلبات'],
            ], OrderStatus::options()),
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        $buyer = $request->user();

        abort_unless($buyer instanceof User, 403);

        $resolvedOrder = $this->buyerOrdersQuery($buyer)
            ->withCount('items')
            ->withSum('items as total_quantity', 'quantity')
            ->findOrFail($order->id)
            ->loadMissing([
                'store:id,name,is_verified',
                'items:id,order_id,item_type,item_id,quantity,price',
                'items.productItem:id,store_id,title',
                'items.serviceItem:id,store_id,title',
                'items.productItem.primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
                'statusLogs:id,order_id,status,notes,created_at',
            ]);

        return Inertia::render('front/orders/show', [
            'order' => $this->transformOrderDetails($resolvedOrder),
        ]);
    }

    private function buyerOrdersQuery(User $buyer): Builder
    {
        return Order::query()->where('buyer_id', $buyer->id);
    }

    private function transformOrderSummary(Order $order): array
    {
        $status = $order->status instanceof OrderStatus
            ? $order->status
            : OrderStatus::from((string) $order->status);

        return [
            'id' => $order->id,
            'status' => $status->value,
            'status_label' => $status->label(),
            'subtotal' => (float) $order->subtotal,
            'shipping_cost' => (float) $order->shipping_cost,
            'total_amount' => (float) $order->total_amount,
            'items_count' => (int) ($order->items_count ?? 0),
            'total_quantity' => (int) ($order->total_quantity ?? 0),
            'location' => $order->location,
            'payment_method' => $order->payment_method,
            'payment_method_label' => $this->paymentMethodLabel($order->payment_method),
            'scheduled_date' => $order->scheduled_date?->toISOString(),
            'created_at' => $order->created_at?->toISOString(),
            'store' => [
                'id' => $order->store?->id,
                'name' => $order->store?->name,
                'is_verified' => $order->store?->is_verified,
            ],
        ];
    }

    private function transformOrderDetails(Order $order): array
    {
        return [
            ...$this->transformOrderSummary($order),
            'items' => $order->items
                ->map(fn (OrderItem $item): array => $this->transformOrderItem($item))
                ->values()
                ->all(),
            'status_logs' => $order->statusLogs
                ->sortByDesc('created_at')
                ->map(function (OrderStatusLog $log): array {
                    $status = $log->status instanceof OrderStatus
                        ? $log->status
                        : OrderStatus::from((string) $log->status);

                    return [
                        'id' => $log->id,
                        'status' => $status->value,
                        'status_label' => $status->label(),
                        'notes' => $log->notes,
                        'created_at' => $log->created_at?->toISOString(),
                    ];
                })
                ->values()
                ->all(),
        ];
    }

    private function transformOrderItem(OrderItem $item): array
    {
        $itemType = $item->item_type instanceof OrderItemType
            ? $item->item_type
            : OrderItemType::from((string) $item->item_type);
        $product = $itemType === OrderItemType::Product ? $item->productItem : null;
        $service = $itemType === OrderItemType::Service ? $item->serviceItem : null;

        return [
            'id' => $item->id,
            'item_type' => $itemType->value,
            'item_type_label' => $itemType->label(),
            'item_id' => $item->item_id,
            'title' => $product?->title ?? $service?->title ?? 'عنصر غير متوفر',
            'quantity' => $item->quantity,
            'price' => (float) $item->price,
            'line_total' => (float) $item->price * $item->quantity,
            'image_url' => $product?->primaryAttachment?->url,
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
