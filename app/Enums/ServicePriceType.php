<?php

namespace App\Enums;

enum ServicePriceType: string
{
    case Fixed = 'fixed';
    case Hourly = 'hourly';
    case Negotiable = 'negotiable';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $type): string => $type->value, self::cases());
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $type): array => [
                'value' => $type->value,
                'label' => $type->label(),
            ],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Fixed => 'سعر ثابت',
            self::Hourly => 'بالساعة',
            self::Negotiable => 'قابل للتفاوض',
        };
    }
}
