<?php

namespace Tests\Feature\Craftsman;

use App\Enums\SubscriptionPackage;
use App\Enums\UserRole;
use App\Models\Store;
use App\Models\Subscription;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SubscriptionManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_can_view_current_subscription_and_history(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('subscription-one@example.com');
        [, $otherCraftsmanStore] = $this->createCraftsmanUser('subscription-two@example.com');

        Subscription::factory()->expired()->for($craftsmanStore)->create([
            'package' => SubscriptionPackage::Basic->value,
        ]);

        Subscription::factory()->for($craftsmanStore)->create([
            'package' => SubscriptionPackage::Growth->value,
            'amount' => SubscriptionPackage::Growth->amount(),
            'is_active' => true,
            'start_date' => now()->subDays(5)->toDateString(),
            'end_date' => now()->addDays(24)->toDateString(),
        ]);

        Subscription::factory()->for($otherCraftsmanStore)->create([
            'package' => SubscriptionPackage::Premium->value,
        ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/subscription');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/subscription/index')
                ->where('current_subscription.package', SubscriptionPackage::Growth->value)
                ->has('subscriptions.data', 2)
                ->where('recommended_package', SubscriptionPackage::Basic->value);
        });
    }

    public function test_craftsman_can_renew_subscription_and_activate_new_package(): void
    {
        $this->seed(RoleSeeder::class);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('subscription-renew@example.com');
        $currentSubscription = Subscription::factory()->for($craftsmanStore)->create([
            'package' => SubscriptionPackage::Growth->value,
            'amount' => SubscriptionPackage::Growth->amount(),
            'is_active' => true,
        ]);

        $response = $this->actingAs($craftsmanUser)->post('/craftsman/subscription/renew', [
            'package' => SubscriptionPackage::Premium->value,
        ]);

        $response->assertRedirect('/craftsman/subscription');
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('subscriptions', [
            'id' => $currentSubscription->id,
            'is_active' => false,
        ]);
        $this->assertDatabaseHas('subscriptions', [
            'store_id' => $craftsmanStore->id,
            'package' => SubscriptionPackage::Premium->value,
            'amount' => SubscriptionPackage::Premium->amount(),
            'is_active' => true,
        ]);
    }

    /**
     * @return array{0: User, 1: Store}
     */
    private function createCraftsmanUser(string $email): array
    {
        $craftsmanUser = User::factory()->create([
            'email' => $email,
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
