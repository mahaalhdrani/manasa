<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAppearanceSettingsRequest;
use App\Http\Requests\Admin\UpdateGeneralSettingsRequest;
use App\Http\Requests\Admin\UpdateNotificationSettingsRequest;
use App\Http\Requests\Admin\UpdatePaymentSettingsRequest;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function general(): Response
    {
        return Inertia::render('admin/settings/general', [
            'settings' => $this->generalSettings(),
        ]);
    }

    public function updateGeneral(
        UpdateGeneralSettingsRequest $request,
    ): RedirectResponse {
        SiteSetting::saveMany($request->validated());

        return back()->with('success', 'تم تحديث الإعدادات العامة بنجاح.');
    }

    public function payment(): Response
    {
        return Inertia::render('admin/settings/payment', [
            'settings' => $this->paymentSettings(),
        ]);
    }

    public function updatePayment(
        UpdatePaymentSettingsRequest $request,
    ): RedirectResponse {
        $validated = $request->validated();

        SiteSetting::saveMany([
            'payment_gateway_label' => $validated['payment_gateway_label'],
            'payment_gateway_enabled' => $validated['payment_gateway_enabled']
                ? '1'
                : '0',
            'cash_on_delivery_enabled' => $validated['cash_on_delivery_enabled']
                ? '1'
                : '0',
            'bank_transfer_enabled' => $validated['bank_transfer_enabled']
                ? '1'
                : '0',
            'bank_transfer_account_name' => $validated['bank_transfer_account_name'] ?? '',
            'bank_transfer_iban' => $validated['bank_transfer_iban'] ?? '',
            'bank_transfer_instructions' => $validated['bank_transfer_instructions'] ?? '',
        ]);

        return back()->with('success', 'تم تحديث إعدادات الدفع بنجاح.');
    }

    public function notifications(): Response
    {
        return Inertia::render('admin/settings/notifications', [
            'settings' => $this->notificationSettings(),
        ]);
    }

    public function updateNotifications(
        UpdateNotificationSettingsRequest $request,
    ): RedirectResponse {
        $validated = $request->validated();

        SiteSetting::saveMany([
            'admin_email_notifications_enabled' => $validated['admin_email_notifications_enabled']
                ? '1'
                : '0',
            'admin_sms_notifications_enabled' => $validated['admin_sms_notifications_enabled']
                ? '1'
                : '0',
            'admin_order_alert_email' => $validated['admin_order_alert_email'] ?? '',
            'admin_support_email' => $validated['admin_support_email'] ?? '',
            'admin_daily_report_enabled' => $validated['admin_daily_report_enabled']
                ? '1'
                : '0',
        ]);

        return back()->with('success', 'تم تحديث إعدادات الإشعارات بنجاح.');
    }

    public function appearance(): Response
    {
        return Inertia::render('admin/settings/appearance', [
            'settings' => $this->appearanceSettings(),
            'language_options' => [
                ['value' => 'ar', 'label' => 'العربية'],
                ['value' => 'en', 'label' => 'English'],
            ],
        ]);
    }

    public function updateAppearance(
        UpdateAppearanceSettingsRequest $request,
    ): RedirectResponse {
        $validated = $request->validated();

        SiteSetting::saveMany([
            'theme' => $validated['theme'],
            'language' => $validated['language'],
            'direction' => $validated['direction'],
            'languages_enabled' => $validated['languages_enabled'],
            'language_switch_enabled' => $validated['language_switch_enabled']
                ? '1'
                : '0',
        ]);

        return back()->with('success', 'تم تحديث إعدادات المظهر واللغة بنجاح.');
    }

    /**
     * @return array<string, string|null>
     */
    private function generalSettings(): array
    {
        $settings = SiteSetting::values();

        return [
            'site_name' => (string) $settings['site_name'],
            'site_tagline' => $this->nullableString($settings['site_tagline'] ?? null),
            'site_description' => $this->nullableString($settings['site_description'] ?? null),
            'site_logo' => $this->nullableString($settings['site_logo'] ?? null),
            'phone_primary' => $this->nullableString($settings['phone_primary'] ?? null),
            'email_primary' => $this->nullableString($settings['email_primary'] ?? null),
            'address' => $this->nullableString($settings['address'] ?? null),
            'footer_text' => $this->nullableString($settings['footer_text'] ?? null),
            'twitter' => $this->nullableString($settings['twitter'] ?? null),
            'facebook' => $this->nullableString($settings['facebook'] ?? null),
            'instagram' => $this->nullableString($settings['instagram'] ?? null),
            'linkedin' => $this->nullableString($settings['linkedin'] ?? null),
            'youtube' => $this->nullableString($settings['youtube'] ?? null),
            'whatsapp' => $this->nullableString($settings['whatsapp'] ?? null),
        ];
    }

    /**
     * @return array<string, string|bool|null>
     */
    private function paymentSettings(): array
    {
        $settings = SiteSetting::values();

        return [
            'payment_gateway_label' => (string) $settings['payment_gateway_label'],
            'payment_gateway_enabled' => $this->toBoolean($settings['payment_gateway_enabled'] ?? true),
            'cash_on_delivery_enabled' => $this->toBoolean($settings['cash_on_delivery_enabled'] ?? true),
            'bank_transfer_enabled' => $this->toBoolean($settings['bank_transfer_enabled'] ?? true),
            'bank_transfer_account_name' => $this->nullableString($settings['bank_transfer_account_name'] ?? null),
            'bank_transfer_iban' => $this->nullableString($settings['bank_transfer_iban'] ?? null),
            'bank_transfer_instructions' => $this->nullableString($settings['bank_transfer_instructions'] ?? null),
        ];
    }

    /**
     * @return array<string, string|bool|null>
     */
    private function notificationSettings(): array
    {
        $settings = SiteSetting::values();

        return [
            'admin_email_notifications_enabled' => $this->toBoolean($settings['admin_email_notifications_enabled'] ?? true),
            'admin_sms_notifications_enabled' => $this->toBoolean($settings['admin_sms_notifications_enabled'] ?? false),
            'admin_order_alert_email' => $this->nullableString($settings['admin_order_alert_email'] ?? null),
            'admin_support_email' => $this->nullableString($settings['admin_support_email'] ?? null),
            'admin_daily_report_enabled' => $this->toBoolean($settings['admin_daily_report_enabled'] ?? true),
        ];
    }

    /**
     * @return array{
     *     theme: string,
     *     language: string,
     *     direction: string,
     *     languages_enabled: array<int, string>,
     *     language_switch_enabled: bool
     * }
     */
    private function appearanceSettings(): array
    {
        $settings = SiteSetting::values();

        return [
            'theme' => (string) $settings['theme'],
            'language' => (string) $settings['language'],
            'direction' => (string) $settings['direction'],
            'languages_enabled' => $this->toStringArray($settings['languages_enabled'] ?? '["ar","en"]'),
            'language_switch_enabled' => $this->toBoolean($settings['language_switch_enabled'] ?? true),
        ];
    }

    private function toBoolean(mixed $value): bool
    {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (string) $value;
    }

    /**
     * @return array<int, string>
     */
    private function toStringArray(mixed $value): array
    {
        if (is_array($value)) {
            return array_values(array_map('strval', $value));
        }

        $decoded = json_decode((string) $value, true);

        if (! is_array($decoded)) {
            return ['ar', 'en'];
        }

        return array_values(array_map('strval', $decoded));
    }
}
