<?php

namespace Tests\Feature\Craftsman;

use App\Enums\UserRole;
use App\Models\City;
use App\Models\Country;
use App\Models\Governorate;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CraftsmanSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_can_view_profile_settings_page(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $store] = $this->createCraftsmanUser('settings-profile@example.com');

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/settings/profile');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($store): void {
            $page->component('craftsman/settings/profile')
                ->where('store.name', $store->name)
                ->where('profile.name', 'Master Crafter');
        });
    }

    public function test_craftsman_can_update_professional_profile_settings(): void
    {
        $this->seed(RoleSeeder::class);

        $country = Country::factory()->create(['name' => 'المملكة العربية السعودية']);
        $governorate = Governorate::factory()->for($country)->create(['name' => 'منطقة الرياض']);
        $city = City::factory()->for($governorate)->create(['name' => 'الرياض']);

        [$craftsmanUser] = $this->createCraftsmanUser('settings-update-profile@example.com');

        $response = $this->actingAs($craftsmanUser)->patch('/craftsman/settings/profile', [
            'name' => 'Craftsman Updated',
            'phone' => '966500000111',
            'headline' => 'حرفي معتمد',
            'specialty' => 'نقش يدوي',
            'experience_years' => 14,
            'bio' => 'نبذة احترافية محدثة.',
            'address' => 'الرياض - حي الصحافة',
            'country_id' => $country->id,
            'governorate_id' => $governorate->id,
            'city_id' => $city->id,
            'portfolio_url' => 'https://example.com/craftsman',
            'whatsapp' => '966500000111',
            'business_name' => 'دار الحرفة',
            'latitude' => 24.7333,
            'longitude' => 46.7167,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('users', [
            'id' => $craftsmanUser->id,
            'name' => 'Craftsman Updated',
            'phone' => '966500000111',
        ]);
        $this->assertDatabaseHas('profiles', [
            'user_id' => $craftsmanUser->id,
            'specialty' => 'نقش يدوي',
            'country_id' => $country->id,
            'governorate_id' => $governorate->id,
            'city_id' => $city->id,
            'business_name' => 'دار الحرفة',
        ]);
    }

    public function test_craftsman_can_update_store_settings(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $store] = $this->createCraftsmanUser('settings-store@example.com');

        $response = $this->actingAs($craftsmanUser)->patch('/craftsman/settings/store', [
            'name' => 'متجر التفاصيل الدقيقة',
            'description' => 'وصف جديد للمتجر.',
            'support_phone' => '966500000222',
            'support_email' => 'store@example.com',
            'custom_order_policy' => 'نراجع الطلبات الخاصة خلال 24 ساعة.',
            'pickup_notes' => 'الاستلام من مقر الورشة بعد التنسيق.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('stores', [
            'id' => $store->id,
            'name' => 'متجر التفاصيل الدقيقة',
            'description' => 'وصف جديد للمتجر.',
        ]);
        $this->assertDatabaseHas('store_settings', [
            'store_id' => $store->id,
            'key' => 'support_email',
            'value' => 'store@example.com',
        ]);
    }

    public function test_craftsman_can_update_shipping_settings(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $store] = $this->createCraftsmanUser('settings-shipping@example.com');

        $response = $this->actingAs($craftsmanUser)->patch('/craftsman/settings/shipping', [
            'shipping_enabled' => true,
            'pickup_enabled' => false,
            'local_shipping_fee' => 20,
            'national_shipping_fee' => 50,
            'free_shipping_threshold' => 800,
            'estimated_shipping_days' => 4,
            'shipping_notes' => 'الشحن يتم خلال أيام العمل الرسمية فقط.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');
        $this->assertDatabaseHas('store_settings', [
            'store_id' => $store->id,
            'key' => 'local_shipping_fee',
            'value' => '20',
        ]);
        $this->assertDatabaseHas('store_settings', [
            'store_id' => $store->id,
            'key' => 'shipping_notes',
            'value' => 'الشحن يتم خلال أيام العمل الرسمية فقط.',
        ]);
    }

    /**
     * @return array{0: User, 1: Store}
     */
    private function createCraftsmanUser(string $email): array
    {
        $craftsmanUser = User::factory()->create([
            'email' => $email,
            'name' => 'Master Crafter',
        ]);

        $craftsmanUser->profile()->update([
            'business_name' => 'متجر '.str($email)->before('@')->title()->value(),
            'bio' => 'وصف تعريفي للمتجر.',
        ]);
        $craftsmanUser->assignRole(UserRole::Craftsman);

        $store = Store::factory()->for($craftsmanUser)->create();

        return [$craftsmanUser, $store];
    }
}
