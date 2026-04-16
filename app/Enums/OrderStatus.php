<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case InProgress = 'in_progress';
    case Ready = 'ready';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $status): string => $status->value, self::cases());
    }

    /**
     * @return list<string>
     */
    public static function activeValues(): array
    {
        return [
            self::Confirmed->value,
            self::InProgress->value,
            self::Ready->value,
        ];
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'جديد',
            self::Confirmed => 'تم التأكيد',
            self::InProgress => 'قيد التنفيذ',
            self::Ready => 'جاهز للتسليم',
            self::Completed => 'مكتمل',
            self::Cancelled => 'ملغي',
        };
    }
}
