<?php

namespace App\Models;

use App\Enums\OrderItemType;
use Database\Factories\OrderItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'order_id',
    'item_type',
    'item_id',
    'quantity',
    'price',
])]
class OrderItem extends Model
{
    /** @use HasFactory<OrderItemFactory> */
    use HasFactory;

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function productItem(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'item_id');
    }

    public function serviceItem(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'item_id');
    }

    protected function casts(): array
    {
        return [
            'item_type' => OrderItemType::class,
            'price' => 'decimal:2',
        ];
    }
}
