<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Craft;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CraftManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_crafts_index_and_filter_root_crafts(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $rootCraft = Craft::factory()->create([
            'name' => 'نجارة',
            'slug' => 'woodwork',
            'path' => 'woodwork',
            'parent_id' => null,
        ]);

        Craft::factory()->create([
            'name' => 'نجارة الأبواب',
            'slug' => 'doors',
            'path' => 'woodwork/doors',
            'parent_id' => $rootCraft->id,
        ]);

        $response = $this->actingAs($adminUser)->get('/admin/crafts?parent=root');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($rootCraft): void {
            $page->component('admin/crafts/index')
                ->has('crafts.data', 1)
                ->where('crafts.data.0.id', $rootCraft->id)
                ->where('crafts.data.0.path', 'woodwork')
                ->where('filters.parent', 'root')
                ->where('summary.total_crafts', 2)
                ->where('summary.root_crafts', 1)
                ->where('summary.child_crafts', 1);
        });
    }

    public function test_admin_can_create_and_update_craft(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $parentCraft = Craft::factory()->create([
            'name' => 'فخار',
            'slug' => 'pottery',
            'path' => 'pottery',
        ]);

        $storeResponse = $this->actingAs($adminUser)->post('/admin/crafts', [
            'name' => 'فخار يدوي',
            'slug' => 'handmade-pottery',
            'parent_id' => $parentCraft->id,
        ]);

        $createdCraft = Craft::query()->where('slug', 'handmade-pottery')->firstOrFail();

        $storeResponse->assertRedirect(route('admin.crafts.edit', $createdCraft));
        $storeResponse->assertSessionHas('success');
        $this->assertDatabaseHas('crafts', [
            'id' => $createdCraft->id,
            'path' => 'pottery/handmade-pottery',
        ]);

        $updateResponse = $this->actingAs($adminUser)->put('/admin/crafts/'.$createdCraft->id, [
            'name' => 'فخار تراثي',
            'slug' => 'heritage-pottery',
            'parent_id' => '',
        ]);

        $updateResponse->assertRedirect(route('admin.crafts.edit', $createdCraft));
        $this->assertDatabaseHas('crafts', [
            'id' => $createdCraft->id,
            'name' => 'فخار تراثي',
            'slug' => 'heritage-pottery',
            'path' => 'heritage-pottery',
            'parent_id' => null,
        ]);
    }

    public function test_admin_cannot_delete_craft_when_it_has_related_products_but_can_delete_unused_one(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $usedCraft = Craft::factory()->create([
            'name' => 'صياغة',
        ]);

        $craftsman = User::factory()->create();
        $craftsman->assignRole(UserRole::Craftsman);
        $store = Store::factory()->for($craftsman)->create();

        Product::factory()
            ->for($store)
            ->for($usedCraft)
            ->create();

        $blockedResponse = $this->actingAs($adminUser)->delete('/admin/crafts/'.$usedCraft->id);

        $blockedResponse->assertRedirect(route('admin.crafts.index'));
        $blockedResponse->assertSessionHas('error');
        $this->assertDatabaseHas('crafts', [
            'id' => $usedCraft->id,
        ]);

        $unusedCraft = Craft::factory()->create([
            'name' => 'خياطة',
        ]);

        $deleteResponse = $this->actingAs($adminUser)->delete('/admin/crafts/'.$unusedCraft->id);

        $deleteResponse->assertRedirect(route('admin.crafts.index'));
        $deleteResponse->assertSessionHas('success');
        $this->assertDatabaseMissing('crafts', [
            'id' => $unusedCraft->id,
        ]);
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
