<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\City;
use App\Models\Country;
use App\Models\Governorate;
use App\Models\Order;
use App\Models\Store;
use App\Models\User;
use App\Models\VerificationRequest;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_view_profile_settings_page(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/profile');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('Profile/index')
                ->where('accountOverview.type', 'member')
                ->where('buyerSummary.total_orders', 0)
                ->where('upgradeAccount.latest_status', null)
                ->has('upgradeAccount.checklist', 6);
        });
    }

    public function test_profile_page_exposes_buyer_activity_summary_for_customer_accounts(): void
    {
        $buyer = User::factory()->create();
        $store = Store::factory()->create([
            'name' => 'متجر الاختبار',
        ]);

        Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 180,
            ]);

        Order::factory()
            ->pending()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 95,
            ]);

        $response = $this->actingAs($buyer)->get('/profile');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($store): void {
            $page->component('Profile/index')
                ->where('accountOverview.type', 'buyer')
                ->where('buyerSummary.total_orders', 2)
                ->where('buyerSummary.completed_orders', 1)
                ->where('buyerSummary.pending_orders', 1)
                ->where('buyerSummary.total_spent', 180)
                ->where('buyerSummary.recent_orders.0.store_name', $store->name);
        });
    }

    public function test_authenticated_user_can_update_professional_profile_data(): void
    {
        $country = Country::factory()->create(['name' => 'المملكة العربية السعودية']);
        $governorate = Governorate::factory()->for($country)->create(['name' => 'منطقة الرياض']);
        $city = City::factory()->for($governorate)->create(['name' => 'الرياض']);

        $user = User::factory()->create([
            'name' => 'Old Name',
            'phone' => '966500000050',
        ]);

        $response = $this->actingAs($user)->patch('/profile', [
            'name' => 'New Name',
            'phone' => '966500000051',
            'headline' => 'نجار محترف',
            'specialty' => 'تفصيل أبواب خشبية',
            'experience_years' => 12,
            'bio' => 'خبرة طويلة في تنفيذ المشاريع الخاصة.',
            'address' => 'الرياض - حي العليا',
            'country_id' => $country->id,
            'governorate_id' => $governorate->id,
            'city_id' => $city->id,
            'portfolio_url' => 'https://example.com/portfolio',
            'whatsapp' => '966500000051',
            'business_name' => 'ورشة النخبة',
            'latitude' => 24.7136,
            'longitude' => 46.6753,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'New Name',
            'phone' => '966500000051',
        ]);

        $this->assertDatabaseHas('profiles', [
            'user_id' => $user->id,
            'name' => 'New Name',
            'headline' => 'نجار محترف',
            'specialty' => 'تفصيل أبواب خشبية',
            'experience_years' => 12,
            'country_id' => $country->id,
            'governorate_id' => $governorate->id,
            'city_id' => $city->id,
            'business_name' => 'ورشة النخبة',
        ]);
    }

    public function test_user_can_submit_single_pending_upgrade_request(): void
    {
        $user = User::factory()->create();
        $user->profile()->update([
            'headline' => 'حرفي محترف',
            'specialty' => 'نجارة',
            'experience_years' => 8,
            'bio' => 'نبذة تعريفية كاملة',
            'address' => 'الرياض',
        ]);

        $firstResponse = $this->actingAs($user)->post('/profile/upgrade-account');
        $firstResponse->assertRedirect();
        $firstResponse->assertSessionHas('success');

        $this->assertDatabaseHas('verification_requests', [
            'user_id' => $user->id,
            'status' => VerificationStatus::Pending->value,
        ]);

        $secondResponse = $this->actingAs($user)->post('/profile/upgrade-account');
        $secondResponse->assertRedirect();
        $secondResponse->assertSessionHas('error');

        $this->assertSame(1, VerificationRequest::query()->where('user_id', $user->id)->count());
    }

    public function test_upgrade_request_requires_complete_professional_profile(): void
    {
        $user = User::factory()->create([
            'phone' => null,
        ]);

        $response = $this->actingAs($user)->post('/profile/upgrade-account');
        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseMissing('verification_requests', [
            'user_id' => $user->id,
        ]);
    }

    public function test_craftsman_account_cannot_create_new_upgrade_request(): void
    {
        $this->seed(RoleSeeder::class);

        $user = User::factory()->create();
        $user->assignRole(UserRole::Craftsman);

        $response = $this->actingAs($user)->post('/profile/upgrade-account');
        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('verification_requests', [
            'user_id' => $user->id,
        ]);
    }
}
