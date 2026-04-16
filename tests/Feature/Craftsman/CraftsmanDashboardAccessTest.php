<?php

namespace Tests\Feature\Craftsman;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\CraftsmanAccountSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CraftsmanDashboardAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_account_seeder_creates_craftsman_user_with_role(): void
    {
        $this->seed(CraftsmanAccountSeeder::class);

        $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->first();

        $this->assertNotNull($craftsmanUser);
        $this->assertTrue($craftsmanUser->hasRole(UserRole::Craftsman));
        $this->assertSame('Master Craftsman', $craftsmanUser->name);
        $this->assertSame('متجر لمسات الحرف', $craftsmanUser->profile?->business_name);
    }

    public function test_seeded_craftsman_can_access_his_dashboard(): void
    {
        $this->seed(CraftsmanAccountSeeder::class);

        $craftsmanUser = User::query()->where('email', 'craftsman@crafts.test')->firstOrFail();

        $dashboardRedirectResponse = $this->actingAs($craftsmanUser)->get('/dashboard');
        $craftsmanDashboardResponse = $this->actingAs($craftsmanUser)->get('/craftsman/dashboard');

        $dashboardRedirectResponse->assertRedirect(route('craftsman.dashboard'));
        $craftsmanDashboardResponse->assertOk();
        $craftsmanDashboardResponse->assertInertia(function (Assert $page): void {
            $page->component('craftsman/dashboard/index');
        });
    }
}
