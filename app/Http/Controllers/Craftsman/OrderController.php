<?php

namespace App\Http\Controllers\Craftsman;

use App\Enums\OrderItemType;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Craftsman\UpdateOrderStatusRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $validatedFilters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['all', ...OrderStatus::values()])],
        ]);

        $filters = [
            'search' => trim((string) ($validatedFilters['search'] ?? '')),
            'status' => (string) ($validatedFilters['status'] ?? 'all'),
        ];

        $ordersQuery = $this->craftsmanOrdersQuery($craftsmanUser)
            ->with([
                'buyer:id,name,email,phone',
                'store:id,name,is_verified',
            ])
            ->withCount('items')
            ->withSum('items as total_quantity', 'quantity');

        if ($filters['search'] !== '') {
            $ordersQuery->where(function (Builder $query) use ($filters): void {
                if (is_numeric($filters['search'])) {
                    $query->where('id', (int) $filters['search'])
                        ->orWhereHas('buyer', function (Builder $buyerQuery) use ($filters): void {
                            $buyerQuery->where('name', 'like', '%'.$filters['search'].'%')
                                ->orWhere('email', 'like', '%'.$filters['search'].'%')
                                ->orWhere('phone', 'like', '%'.$filters['search'].'%');
                        });

                    return;
                }

                $query->whereHas('buyer', function (Builder $buyerQuery) use ($filters): void {
                    $buyerQuery->where('name', 'like', '%'.$filters['search'].'%')
                        ->orWhere('email', 'like', '%'.$filters['search'].'%')
                        ->orWhere('phone', 'like', '%'.$filters['search'].'%');
                });
            });
        }

        if ($filters['status'] !== 'all') {
            $ordersQuery->where('status', $filters['status']);
        }

        $orders = $ordersQuery
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Order $order): array => $this->transformOrderSummary($order));

        $summaryQuery = $this->craftsmanOrdersQuery($craftsmanUser);

        return Inertia::render('craftsman/orders/index', [
            'orders' => $orders,
            'filters' => $filters,
            'status_options' => OrderStatus::options(),
            'summary' => [
                'total_orders' => (clone $summaryQuery)->count(),
                'pending_orders' => (clone $summaryQuery)->where('status', OrderStatus::Pending->value)->count(),
                'active_orders' => (clone $summaryQuery)->whereIn('status', OrderStatus::activeValues())->count(),
                'completed_orders' => (clone $summaryQuery)->where('status', OrderStatus::Completed->value)->count(),
                'cancelled_orders' => (clone $summaryQuery)->where('status', OrderStatus::Cancelled->value)->count(),
                'total_revenue' => (float) ((clone $summaryQuery)
                    ->where('status', OrderStatus::Completed->value)
                    ->sum('total_amount')),
            ],
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        $resolvedOrder = $this->findCraftsmanOrderOrFail($request, $order)
            ->loadMissing([
                'buyer:id,name,email,phone',
                'buyer.profile:id,user_id,address',
                'store:id,name,is_verified',
                'items:id,order_id,item_type,item_id,quantity,price',
                'items.productItem:id,store_id,title',
                'items.serviceItem:id,store_id,title',
                'items.productItem.primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
                'statusLogs:id,order_id,status,notes,created_at',
            ]);

        return Inertia::render('craftsman/orders/show', [
            'order' => $this->transformOrderDetails($resolvedOrder),
            'status_options' => OrderStatus::options(),
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        $resolvedOrder = $this->findCraftsmanOrderOrFail($request, $order);
        $validated = $request->validated();
        $nextStatus = OrderStatus::from($validated['status']);
        $notes = trim((string) ($validated['notes'] ?? ''));
        $statusChanged = $resolvedOrder->status !== $nextStatus;

        if (! $statusChanged && $notes === '') {
            return back()->with('error', 'لم يتم إجراء أي تغيير على الطلب.');
        }

        if ($statusChanged) {
            $resolvedOrder->update([
                'status' => $nextStatus,
            ]);
        }

        $resolvedOrder->statusLogs()->create([
            'status' => $nextStatus->value,
            'notes' => $notes !== '' ? $notes : null,
        ]);

        return redirect()
            ->route('craftsman.orders.show', $resolvedOrder)
            ->with(
                'success',
                $statusChanged
                    ? 'تم تحديث حالة الطلب بنجاح.'
                    : 'تمت إضافة ملاحظة جديدة على الطلب.',
            );
    }

    private function craftsmanOrdersQuery(User $craftsmanUser): Builder
    {
        return Order::query()
            ->whereHas('store', fn (Builder $query): Builder => $query->where('user_id', $craftsmanUser->id));
    }

    private function findCraftsmanOrderOrFail(Request $request, Order $order): Order
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        return $this->craftsmanOrdersQuery($craftsmanUser)->findOrFail($order->id);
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
            'buyer' => [
                'id' => $order->buyer?->id,
                'name' => $order->buyer?->name,
                'email' => $order->buyer?->email,
                'phone' => $order->buyer?->phone,
            ],
        ];
    }

    private function transformOrderDetails(Order $order): array
    {
        return [
            ...$this->transformOrderSummary($order),
            'city_id' => $order->city_id,
            'buyer' => [
                'id' => $order->buyer?->id,
                'name' => $order->buyer?->name,
                'email' => $order->buyer?->email,
                'phone' => $order->buyer?->phone,
                'address' => $order->buyer?->profile?->address,
            ],
            'store' => [
                'id' => $order->store?->id,
                'name' => $order->store?->name,
                'is_verified' => $order->store?->is_verified,
            ],
            'items' => $order->items
                ->map(fn (OrderItem $item): array => $this->transformOrderItem($item))
                ->values()
                ->all(),
            'status_logs' => $order->statusLogs
                ->sortByDesc('created_at')
                ->map(static function (OrderStatusLog $log): array {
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
