<?php

namespace Tests\Feature\Craftsman;

use App\Enums\UserRole;
use App\Models\Attachment;
use App\Models\Craft;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\CraftSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_can_view_only_his_products_in_index(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('craftsman-one@example.com');
        $otherCraftsmanUser = $this->createCraftsmanUser('craftsman-two@example.com');
        $craft = Craft::query()->firstOrFail();

        Product::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create([
                'title' => 'منتج الحرفي الأول',
            ]);

        Product::factory()
            ->for(Store::factory()->for($otherCraftsmanUser)->create())
            ->for($craft)
            ->create([
                'title' => 'منتج الحرفي الثاني',
            ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/products');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/products/index')
                ->has('products.data', 1)
                ->where('products.data.0.title', 'منتج الحرفي الأول')
                ->where('summary.total_products', 1);
        });
    }

    public function test_craftsman_can_create_product_and_store_is_created_automatically(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);
        Storage::fake('public');

        $craftsmanUser = $this->createCraftsmanUser('craftsman-create@example.com');
        $craft = Craft::query()->firstOrFail();

        $response = $this->actingAs($craftsmanUser)->post('/craftsman/products', [
            'title' => 'صندوق خشبي محفور',
            'description' => 'صندوق يدوي مناسب للهدايا.',
            'craft_id' => $craft->id,
            'price' => 240,
            'stock' => 8,
            'preparation_days' => 3,
            'attributes' => [
                ['name' => 'الخامة', 'value' => 'خشب سنديان'],
            ],
            'images' => [
                UploadedFile::fake()->image('box-main.jpg'),
                UploadedFile::fake()->image('box-gallery.jpg'),
            ],
            'primary_new_image_index' => 1,
            'is_active' => true,
        ]);

        $product = Product::query()
            ->where('title', 'صندوق خشبي محفور')
            ->first();

        $response->assertRedirect('/craftsman/products/'.$product?->id);
        $response->assertSessionHas('success');
        $this->assertNotNull($product);

        $product->load(['attachments', 'primaryAttachment']);
        $attachments = $product->attachments()->orderBy('id')->get();

        $this->assertDatabaseHas('stores', [
            'user_id' => $craftsmanUser->id,
        ]);
        $this->assertDatabaseHas('products', [
            'title' => 'صندوق خشبي محفور',
            'stock' => 8,
            'is_active' => true,
        ]);
        $this->assertCount(2, $attachments);
        $this->assertNotNull($product->primaryAttachment);
        $this->assertSame($attachments[1]->id, $product->primaryAttachment?->id);

        Storage::disk('public')->assertExists(
            $attachments->pluck('file_path')->all(),
        );
    }

    public function test_craftsman_can_update_and_toggle_his_product(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);
        Storage::fake('public');

        $craftsmanUser = $this->createCraftsmanUser('craftsman-update@example.com');
        $craft = Craft::query()->firstOrFail();

        $product = Product::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create([
                'title' => 'منتج قديم',
                'is_active' => true,
            ]);

        Storage::disk('public')->put(
            'products/'.$product->id.'/existing-primary.jpg',
            'primary',
        );
        Storage::disk('public')->put(
            'products/'.$product->id.'/existing-secondary.jpg',
            'secondary',
        );

        $deletedAttachment = $product->attachments()->create([
            'file_path' => 'products/'.$product->id.'/existing-primary.jpg',
            'is_primary' => true,
        ]);

        $keptAttachment = $product->attachments()->create([
            'file_path' => 'products/'.$product->id.'/existing-secondary.jpg',
            'is_primary' => false,
        ]);

        $updateResponse = $this->actingAs($craftsmanUser)->put('/craftsman/products/'.$product->id, [
            'title' => 'منتج محدث',
            'description' => 'وصف جديد للمنتج.',
            'craft_id' => $craft->id,
            'price' => 510,
            'stock' => 2,
            'preparation_days' => 6,
            'attributes' => [
                ['name' => 'اللون', 'value' => 'أسود'],
            ],
            'existing_image_ids' => [$keptAttachment->id],
            'images' => [
                UploadedFile::fake()->image('updated-gallery.jpg'),
            ],
            'primary_new_image_index' => 0,
            'is_active' => true,
        ]);

        $updateResponse->assertRedirect('/craftsman/products/'.$product->id);

        $toggleResponse = $this->actingAs($craftsmanUser)
            ->patch('/craftsman/products/'.$product->id.'/toggle-availability');

        $toggleResponse->assertRedirect();
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'title' => 'منتج محدث',
            'stock' => 2,
            'is_active' => false,
        ]);

        $product->refresh()->load(['attachments', 'primaryAttachment']);

        $this->assertCount(2, $product->attachments);
        $this->assertNotNull($product->primaryAttachment);
        $this->assertNotSame($keptAttachment->id, $product->primaryAttachment?->id);
        $this->assertFalse(
            (bool) $product->attachments->firstWhere('id', $keptAttachment->id)?->is_primary,
        );
        $this->assertDatabaseMissing('attachments', [
            'id' => $deletedAttachment->id,
        ]);
        Storage::disk('public')->assertMissing($deletedAttachment->file_path);

        $newAttachmentPaths = $product->attachments
            ->reject(fn ($attachment) => $attachment->id === $keptAttachment->id)
            ->pluck('file_path')
            ->all();

        Storage::disk('public')->assertExists($newAttachmentPaths);
    }

    public function test_craftsman_can_delete_his_product(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);
        Storage::fake('public');

        $craftsmanUser = $this->createCraftsmanUser('craftsman-delete@example.com');
        $craft = Craft::query()->firstOrFail();

        $product = Product::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create();

        $filePath = 'products/'.$product->id.'/to-delete.jpg';

        Storage::disk('public')->put($filePath, 'image-content');

        $attachment = $product->attachments()->create([
            'file_path' => $filePath,
            'is_primary' => true,
        ]);

        $response = $this->actingAs($craftsmanUser)
            ->delete('/craftsman/products/'.$product->id);

        $response->assertRedirect('/craftsman/products');
        $this->assertDatabaseMissing('products', [
            'id' => $product->id,
        ]);
        $this->assertDatabaseMissing('attachments', [
            'id' => $attachment->id,
        ]);
        Storage::disk('public')->assertMissing($filePath);
    }

    public function test_craftsman_cannot_manage_another_craftsmans_product(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        $craftsmanUser = $this->createCraftsmanUser('craftsman-owner@example.com');
        $otherCraftsmanUser = $this->createCraftsmanUser('craftsman-visitor@example.com');
        $craft = Craft::query()->firstOrFail();

        $product = Product::factory()
            ->for(Store::factory()->for($craftsmanUser)->create())
            ->for($craft)
            ->create();

        $showResponse = $this->actingAs($otherCraftsmanUser)
            ->get('/craftsman/products/'.$product->id);

        $updateResponse = $this->actingAs($otherCraftsmanUser)
            ->put('/craftsman/products/'.$product->id, [
                'title' => 'محاولة تعديل',
                'description' => 'غير مسموح',
                'craft_id' => $craft->id,
                'price' => 100,
                'stock' => 1,
                'preparation_days' => 1,
                'attributes' => [],
                'is_active' => true,
            ]);

        $showResponse->assertNotFound();
        $updateResponse->assertNotFound();
        $this->assertDatabaseMissing('products', [
            'id' => $product->id,
            'title' => 'محاولة تعديل',
        ]);
    }

    public function test_attachment_url_uses_relative_storage_path(): void
    {
        $attachment = Attachment::factory()->make([
            'file_path' => 'products/example.jpg',
        ]);

        $this->assertSame('/storage/products/example.jpg', $attachment->url);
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
