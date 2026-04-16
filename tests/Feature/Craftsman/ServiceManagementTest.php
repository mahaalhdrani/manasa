<?php

namespace Tests\Feature\Craftsman;

use App\Enums\ServicePriceType;
use App\Enums\UserRole;
use App\Models\Craft;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\CraftSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ServiceManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_can_view_only_his_services_in_index(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('service-one@example.com');
        $otherCraftsmanUser = $this->createCraftsmanUser('service-two@example.com');
        $craft = Craft::query()->firstOrFail();

        Service::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create([
                'title' => 'خدمة الحرفي الأول',
            ]);

        Service::factory()
            ->for(Store::factory()->for($otherCraftsmanUser)->create())
            ->for($craft)
            ->create([
                'title' => 'خدمة الحرفي الثاني',
            ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/services');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/services/index')
                ->has('services.data', 1)
                ->where('services.data.0.title', 'خدمة الحرفي الأول')
                ->where('summary.total_services', 1);
        });
    }

    public function test_craftsman_can_create_service_and_store_is_created_automatically(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('service-create@example.com');
        $craft = Craft::query()->firstOrFail();

        $response = $this->actingAs($craftsmanUser)->post('/craftsman/services', [
            'title' => 'استشارة تصميم حِرفي',
            'description' => 'جلسة لتحديد تفاصيل القطعة المطلوبة وخطة التنفيذ.',
            'craft_id' => $craft->id,
            'price_type' => ServicePriceType::Hourly->value,
            'base_price' => 220,
            'duration_minutes' => 90,
            'is_active' => true,
        ]);

        $service = Service::query()->where('title', 'استشارة تصميم حِرفي')->first();

        $response->assertRedirect('/craftsman/services/'.$service?->id);
        $response->assertSessionHas('success');
        $this->assertNotNull($service);
        $this->assertDatabaseHas('stores', [
            'user_id' => $craftsmanUser->id,
        ]);
        $this->assertDatabaseHas('services', [
            'title' => 'استشارة تصميم حِرفي',
            'price_type' => ServicePriceType::Hourly->value,
            'is_active' => true,
        ]);
    }

    public function test_craftsman_can_update_and_toggle_his_service(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('service-update@example.com');
        $craft = Craft::query()->firstOrFail();

        $service = Service::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create([
                'title' => 'خدمة قديمة',
                'is_active' => true,
            ]);

        $updateResponse = $this->actingAs($craftsmanUser)->put('/craftsman/services/'.$service->id, [
            'title' => 'خدمة محدثة',
            'description' => 'وصف جديد للخدمة.',
            'craft_id' => $craft->id,
            'price_type' => ServicePriceType::Negotiable->value,
            'base_price' => 500,
            'duration_minutes' => 180,
            'is_active' => true,
        ]);

        $updateResponse->assertRedirect('/craftsman/services/'.$service->id);

        $toggleResponse = $this->actingAs($craftsmanUser)
            ->patch('/craftsman/services/'.$service->id.'/toggle-availability');

        $toggleResponse->assertRedirect();
        $this->assertDatabaseHas('services', [
            'id' => $service->id,
            'title' => 'خدمة محدثة',
            'price_type' => ServicePriceType::Negotiable->value,
            'is_active' => false,
        ]);
    }

    public function test_craftsman_can_delete_his_service(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('service-delete@example.com');
        $craft = Craft::query()->firstOrFail();

        $service = Service::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create();

        $response = $this->actingAs($craftsmanUser)
            ->delete('/craftsman/services/'.$service->id);

        $response->assertRedirect('/craftsman/services');
        $this->assertDatabaseMissing('services', [
            'id' => $service->id,
        ]);
    }

    public function test_craftsman_cannot_manage_another_craftsmans_service(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('service-owner@example.com');
        $otherCraftsmanUser = $this->createCraftsmanUser('service-visitor@example.com');
        $craft = Craft::query()->firstOrFail();

        $service = Service::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create();

        $showResponse = $this->actingAs($otherCraftsmanUser)
            ->get('/craftsman/services/'.$service->id);

        $updateResponse = $this->actingAs($otherCraftsmanUser)
            ->put('/craftsman/services/'.$service->id, [
                'title' => 'محاولة تعديل',
                'description' => 'غير مسموح',
                'craft_id' => $craft->id,
                'price_type' => ServicePriceType::Fixed->value,
                'base_price' => 100,
                'duration_minutes' => 60,
                'is_active' => true,
            ]);

        $showResponse->assertNotFound();
        $updateResponse->assertNotFound();
        $this->assertDatabaseMissing('services', [
            'id' => $service->id,
            'title' => 'محاولة تعديل',
        ]);
    }

    private function createCraftsmanUser(string $email): User
    {
        $craftsmanUser = User::factory()->create([
            'email' => $email,
        ]);

        $craftsmanUser->profile()->update([
            'business_name' => 'متجر '.str($email)->before('@')->title()->value(),
            'bio' => 'وصف تعريفي للمتجر.',
        ]);

        $craftsmanUser->assignRole(UserRole::Craftsman);

        return $craftsmanUser;
    }
}
