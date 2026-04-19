<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SiteSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_general_settings_page_with_defaults(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $response = $this->actingAs($adminUser)->get('/admin/settings/general');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('admin/settings/general')
                ->where('settings.site_name', 'Crafts Platform')
                ->where('settings.email_primary', 'admin@crafts.test');
        });
    }

    public function test_admin_can_update_general_settings(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $response = $this->actingAs($adminUser)->patch('/admin/settings/general', [
            'site_name' => 'منصة الحرف المتقدمة',
            'site_tagline' => 'منصة تربط العميل بالحرفي',
            'site_description' => 'وصف محدث للمنصة',
            'site_logo' => 'https://example.com/logo.png',
            'phone_primary' => '+966500000123',
            'email_primary' => 'hello@example.com',
            'address' => 'الرياض',
            'footer_text' => 'جميع الحقوق محفوظة لمنصة الحرف',
            'twitter' => 'https://x.com/crafts',
            'facebook' => 'https://facebook.com/crafts',
            'instagram' => 'https://instagram.com/crafts',
            'linkedin' => 'https://linkedin.com/company/crafts',
            'youtube' => 'https://youtube.com/@crafts',
            'whatsapp' => 'https://wa.me/966500000123',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('site_settings', [
            'key' => 'site_name',
            'value' => 'منصة الحرف المتقدمة',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'email_primary',
            'value' => 'hello@example.com',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'twitter',
            'value' => 'https://x.com/crafts',
        ]);
    }

    public function test_admin_can_update_payment_settings(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $response = $this->actingAs($adminUser)->patch('/admin/settings/payment', [
            'payment_gateway_label' => 'دفع إلكتروني جديد',
            'payment_gateway_enabled' => false,
            'cash_on_delivery_enabled' => false,
            'bank_transfer_enabled' => true,
            'bank_transfer_account_name' => 'شركة الحرف',
            'bank_transfer_iban' => 'SA0000000000000000000000',
            'bank_transfer_instructions' => 'أرسل الإيصال بعد التحويل مباشرة.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('site_settings', [
            'key' => 'payment_gateway_label',
            'value' => 'دفع إلكتروني جديد',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'payment_gateway_enabled',
            'value' => '0',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'bank_transfer_iban',
            'value' => 'SA0000000000000000000000',
        ]);
    }

    public function test_admin_can_update_notification_and_appearance_settings(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $notificationResponse = $this->actingAs($adminUser)->patch('/admin/settings/notifications', [
            'admin_email_notifications_enabled' => true,
            'admin_sms_notifications_enabled' => true,
            'admin_order_alert_email' => 'orders@example.com',
            'admin_support_email' => 'support@example.com',
            'admin_daily_report_enabled' => false,
        ]);

        $notificationResponse->assertRedirect();
        $notificationResponse->assertSessionHas('success');

        $appearanceResponse = $this->actingAs($adminUser)->patch('/admin/settings/appearance', [
            'theme' => 'dark',
            'language' => 'en',
            'direction' => 'ltr',
            'languages_enabled' => ['en'],
            'language_switch_enabled' => false,
        ]);

        $appearanceResponse->assertRedirect();
        $appearanceResponse->assertSessionHas('success');

        $this->assertDatabaseHas('site_settings', [
            'key' => 'admin_sms_notifications_enabled',
            'value' => '1',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'admin_support_email',
            'value' => 'support@example.com',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'theme',
            'value' => 'dark',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'language_switch_enabled',
            'value' => '0',
        ]);

        $this->assertSame(['en'], json_decode((string) SiteSetting::query()
            ->where('key', 'languages_enabled')
            ->value('value'), true));
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
