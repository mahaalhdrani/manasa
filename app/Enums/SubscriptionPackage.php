<?php

namespace App\Enums;

enum SubscriptionPackage: string
{
    case Basic = 'basic';
    case Growth = 'growth';
    case Premium = 'premium';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public static function options(): array
    {
        return array_map(
            static fn (self $package): array => [
                'value' => $package->value,
                'label' => $package->label(),
                'amount' => $package->amount(),
                'description' => $package->description(),
                'features' => $package->features(),
                'duration_days' => $package->durationDays(),
            ],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Basic => 'الباقة الأساسية',
            self::Growth => 'باقة النمو',
            self::Premium => 'الباقة الاحترافية',
        };
    }

    public function amount(): float
    {
        return match ($this) {
            self::Basic => 99.0,
            self::Growth => 199.0,
            self::Premium => 349.0,
        };
    }

    public function durationDays(): int
    {
        return 30;
    }

    public function description(): string
    {
        return match ($this) {
            self::Basic => 'مناسبة للحرفي الذي يدير متجرًا صغيرًا ويريد حضورًا ثابتًا على المنصة.',
            self::Growth => 'مناسبة للمتاجر النشطة التي تستقبل طلبات متكررة وتحتاج متابعة تشغيلية أفضل.',
            self::Premium => 'مناسبة للحرفي المحترف الذي يدير حجم طلبات أعلى ويركز على النمو والتوسع.',
        };
    }

    public function features(): array
    {
        return match ($this) {
            self::Basic => [
                'إدارة المنتجات والخدمات',
                'استقبال الطلبات والتقييمات',
                'دعم فني أساسي',
            ],
            self::Growth => [
                'كل مزايا الباقة الأساسية',
                'أولوية أعلى في الظهور',
                'إحصاءات تشغيلية موسعة',
                'متابعة أفضل لطلبات العملاء',
            ],
            self::Premium => [
                'كل مزايا باقة النمو',
                'أولوية قصوى في الظهور',
                'تقارير أداء أعمق',
                'إدارة تشغيلية مناسبة للمتاجر المتقدمة',
            ],
        };
    }
}
