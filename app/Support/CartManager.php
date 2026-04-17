<?php

namespace App\Support;

use App\Enums\OrderItemType;
use App\Enums\ServicePriceType;
use App\Models\Product;
use App\Models\Service;
use App\Models\Store;
use Illuminate\Support\Collection;

class CartManager
{
    private const SESSION_KEY = 'front_cart';

    /**
     * @return array<string, array{key: string, item_type: string, item_id: int, store_id: int, quantity: int}>
     */
    public function raw(): array
    {
        /** @var array<string, array{key: string, item_type: string, item_id: int, store_id: int, quantity: int}> $items */
        $items = session()->get(self::SESSION_KEY, []);

        return $items;
    }

    public function count(): int
    {
        return array_sum(array_map(
            static fn (array $item): int => (int) $item['quantity'],
            $this->raw(),
        ));
    }

    public function isEmpty(): bool
    {
        return $this->count() === 0;
    }

    public function addProduct(Product $product, int $quantity = 1): void
    {
        $key = $this->makeKey(OrderItemType::Product->value, $product->id);
        $items = $this->raw();
        $existingQuantity = (int) ($items[$key]['quantity'] ?? 0);
        $nextQuantity = min($existingQuantity + max($quantity, 1), (int) $product->stock);

        if ($nextQuantity < 1) {
            return;
        }

        $items[$key] = [
            'key' => $key,
            'item_type' => OrderItemType::Product->value,
            'item_id' => $product->id,
            'store_id' => $product->store_id,
            'quantity' => $nextQuantity,
        ];

        $this->store($items);
    }

    public function addService(Service $service): void
    {
        $key = $this->makeKey(OrderItemType::Service->value, $service->id);
        $items = $this->raw();

        $items[$key] = [
            'key' => $key,
            'item_type' => OrderItemType::Service->value,
            'item_id' => $service->id,
            'store_id' => $service->store_id,
            'quantity' => 1,
        ];

        $this->store($items);
    }

    public function updateQuantity(string $key, int $quantity): void
    {
        $items = $this->raw();

        if (! array_key_exists($key, $items)) {
            return;
        }

        if ($quantity < 1) {
            unset($items[$key]);
            $this->store($items);

            return;
        }

        $rawItem = $items[$key];

        if ($rawItem['item_type'] === OrderItemType::Service->value) {
            $items[$key]['quantity'] = 1;
            $this->store($items);

            return;
        }

        $product = Product::query()->find($rawItem['item_id']);

        if (! $product instanceof Product) {
            unset($items[$key]);
            $this->store($items);

            return;
        }

        $items[$key]['quantity'] = min($quantity, max((int) $product->stock, 1));
        $this->store($items);
    }

    public function remove(string $key): void
    {
        $items = $this->raw();

        unset($items[$key]);

        $this->store($items);
    }

    public function clear(): void
    {
        session()->forget(self::SESSION_KEY);
    }

    /**
     * @return array{
     *     is_empty: bool,
     *     items_count: int,
     *     total_quantity: int,
     *     subtotal: float,
     *     stores: list<array{
     *         id: int,
     *         name: string,
     *         is_verified: bool,
     *         items_count: int,
     *         total_quantity: int,
     *         subtotal: float,
     *         items: list<array{
     *             key: string,
     *             item_type: string,
     *             item_type_label: string,
     *             item_id: int,
     *             title: string,
     *             description: string,
     *             quantity: int,
     *             max_quantity: int,
     *             unit_price: float,
     *             line_total: float,
     *             image_url: string|null,
     *             price_type_label: string|null,
     *             duration_minutes: int|null,
     *             preparation_days: int|null,
     *             craft_name: string|null
     *         }>
     *     }>
     * }
     */
    public function summary(): array
    {
        $items = $this->raw();

        if ($items === []) {
            return [
                'is_empty' => true,
                'items_count' => 0,
                'total_quantity' => 0,
                'subtotal' => 0.0,
                'stores' => [],
            ];
        }

        $productIds = [];
        $serviceIds = [];

        foreach ($items as $item) {
            if ($item['item_type'] === OrderItemType::Product->value) {
                $productIds[] = $item['item_id'];

                continue;
            }

            $serviceIds[] = $item['item_id'];
        }

        $products = Product::query()
            ->whereIn('id', array_values(array_unique($productIds)))
            ->where('is_active', true)
            ->with([
                'store:id,name,is_verified',
                'craft:id,name',
                'primaryAttachment:id,file_path,attachable_type,attachable_id,is_primary',
            ])
            ->get()
            ->keyBy('id');

        $services = Service::query()
            ->whereIn('id', array_values(array_unique($serviceIds)))
            ->where('is_active', true)
            ->with([
                'store:id,name,is_verified',
                'craft:id,name',
            ])
            ->get()
            ->keyBy('id');

        $resolvedItems = collect();
        $cleanItems = [];

        foreach ($items as $key => $rawItem) {
            if ($rawItem['item_type'] === OrderItemType::Product->value) {
                $product = $products->get($rawItem['item_id']);

                if (! $product instanceof Product || ! $product->store instanceof Store || $product->stock < 1) {
                    continue;
                }

                $quantity = min((int) $rawItem['quantity'], (int) $product->stock);

                $cleanItems[$key] = [
                    ...$rawItem,
                    'quantity' => $quantity,
                ];

                $resolvedItems->push([
                    'key' => $key,
                    'store_id' => $product->store_id,
                    'store_name' => $product->store->name,
                    'store_is_verified' => (bool) $product->store->is_verified,
                    'item_type' => OrderItemType::Product->value,
                    'item_type_label' => OrderItemType::Product->label(),
                    'item_id' => $product->id,
                    'title' => $product->title,
                    'description' => str($product->description)->squish()->limit(150)->value(),
                    'quantity' => $quantity,
                    'max_quantity' => (int) $product->stock,
                    'unit_price' => (float) $product->price,
                    'line_total' => (float) $product->price * $quantity,
                    'image_url' => $product->primaryAttachment?->url,
                    'price_type_label' => null,
                    'duration_minutes' => null,
                    'preparation_days' => (int) $product->preparation_days,
                    'craft_name' => $product->craft?->name,
                ]);

                continue;
            }

            $service = $services->get($rawItem['item_id']);

            if (! $service instanceof Service || ! $service->store instanceof Store) {
                continue;
            }

            $priceType = $service->price_type instanceof ServicePriceType
                ? $service->price_type
                : ServicePriceType::from((string) $service->price_type);

            $cleanItems[$key] = [
                ...$rawItem,
                'quantity' => 1,
            ];

            $resolvedItems->push([
                'key' => $key,
                'store_id' => $service->store_id,
                'store_name' => $service->store->name,
                'store_is_verified' => (bool) $service->store->is_verified,
                'item_type' => OrderItemType::Service->value,
                'item_type_label' => OrderItemType::Service->label(),
                'item_id' => $service->id,
                'title' => $service->title,
                'description' => str($service->description)->squish()->limit(150)->value(),
                'quantity' => 1,
                'max_quantity' => 1,
                'unit_price' => (float) $service->base_price,
                'line_total' => (float) $service->base_price,
                'image_url' => null,
                'price_type_label' => $priceType->label(),
                'duration_minutes' => (int) $service->duration_minutes,
                'preparation_days' => null,
                'craft_name' => $service->craft?->name,
            ]);
        }

        $this->store($cleanItems);

        /** @var Collection<int, array<string, mixed>> $groupedStores */
        $groupedStores = $resolvedItems
            ->groupBy('store_id')
            ->map(function (Collection $storeItems): array {
                $firstItem = $storeItems->first();

                return [
                    'id' => (int) $firstItem['store_id'],
                    'name' => (string) $firstItem['store_name'],
                    'is_verified' => (bool) $firstItem['store_is_verified'],
                    'items_count' => $storeItems->count(),
                    'total_quantity' => $storeItems->sum('quantity'),
                    'subtotal' => round((float) $storeItems->sum('line_total'), 2),
                    'items' => $storeItems->values()->all(),
                ];
            })
            ->values();

        return [
            'is_empty' => $groupedStores->isEmpty(),
            'items_count' => $resolvedItems->count(),
            'total_quantity' => (int) $resolvedItems->sum('quantity'),
            'subtotal' => round((float) $resolvedItems->sum('line_total'), 2),
            'stores' => $groupedStores->all(),
        ];
    }

    /**
     * @return array{key: string, item_type: string, item_id: int, store_id: int, quantity: int}|null
     */
    public function find(string $key): ?array
    {
        return $this->raw()[$key] ?? null;
    }

    private function makeKey(string $itemType, int $itemId): string
    {
        return $itemType.'-'.$itemId;
    }

    /**
     * @param  array<string, array{key: string, item_type: string, item_id: int, store_id: int, quantity: int}>  $items
     */
    private function store(array $items): void
    {
        session()->put(self::SESSION_KEY, $items);
    }
}
