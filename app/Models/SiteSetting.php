<?php

namespace App\Models;

use Database\Factories\SiteSettingFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['key', 'value'])]
class SiteSetting extends Model
{
    /** @use HasFactory<SiteSettingFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'theme' => 'system',
            'language' => 'ar',
            'direction' => 'rtl',
            'site_name' => 'Crafts Platform',
            'site_tagline' => 'منصة الحرفيين لعرض وبيع منتجاتهم الحرفية الفريدة',
            'site_description' => 'منصة تجمع العملاء بالحرفيين الموثوقين وتساعد المتاجر الحرفية على النمو.',
            'site_logo' => null,
            'phone_primary' => '+966 11 234 5678',
            'email_primary' => 'admin@crafts.test',
            'address' => 'المملكة العربية السعودية',
            'footer_text' => 'جميع الحقوق محفوظة.',
            'twitter' => '',
            'facebook' => '',
            'instagram' => '',
            'linkedin' => '',
            'youtube' => '',
            'whatsapp' => '',
            'languages_enabled' => json_encode(['ar', 'en'], JSON_UNESCAPED_UNICODE),
            'language_switch_enabled' => '1',
            'payment_gateway_label' => 'الدفع الإلكتروني',
            'payment_gateway_enabled' => '1',
            'cash_on_delivery_enabled' => '1',
            'bank_transfer_enabled' => '1',
            'bank_transfer_account_name' => '',
            'bank_transfer_iban' => '',
            'bank_transfer_instructions' => '',
            'admin_email_notifications_enabled' => '1',
            'admin_sms_notifications_enabled' => '0',
            'admin_order_alert_email' => 'admin@crafts.test',
            'admin_support_email' => 'admin@crafts.test',
            'admin_daily_report_enabled' => '1',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function values(): array
    {
        $defaults = static::defaults();
        $storedValues = static::query()
            ->get(['key', 'value'])
            ->pluck('value', 'key')
            ->all();

        return array_replace($defaults, $storedValues);
    }

    /**
     * @param  array<string, mixed>  $settings
     */
    public static function saveMany(array $settings): void
    {
        foreach ($settings as $key => $value) {
            static::query()->updateOrCreate(
                ['key' => $key],
                [
                    'value' => is_array($value)
                        ? json_encode($value, JSON_UNESCAPED_UNICODE)
                        : ($value === null ? null : (string) $value),
                ],
            );
        }
    }
}
