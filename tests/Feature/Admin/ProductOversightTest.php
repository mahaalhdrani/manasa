<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Attachment;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductOversightTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_products_by_stock_and_store_verification(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $verifiedOwner = User::factory()->create();
        $verifiedOwner->assignRole(UserRole::Craftsman);
        $verifiedStore = Store::factory()
            ->for($verifiedOwner)
            ->verified()
            ->create();

        $outOfStockProduct = Product::factory()
            ->for($verifiedStore)
            ->outOfStock()
            ->create([
                'title' => 'طاولة خشبية',
            ]);

        $unverifiedOwner = User::factory()->create();
        $unverifiedOwner->assignRole(UserRole::Craftsman);
        $unverifiedStore = Store::factory()
            ->for($unverifiedOwner)
            ->create([
                'is_verified' => false,
            ]);

        Product::factory()
            ->for($unverifiedStore)
            ->create([
                'title' => 'منتج آخر',
                'stock' => 8,
            ]);

        $response = $this->actingAs($adminUser)->get(
            '/admin/products?status=out_of_stock&verification=verified',
        );

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($outOfStockProduct): void {
            $page->component('admin/products/index')
                ->has('products.data', 1)
                ->where('products.data.0.id', $outOfStockProduct->id)
                ->where('products.data.0.stock', 0)
                ->where('products.data.0.store.is_verified', true)
                ->where('filters.status', 'out_of_stock')
                ->where('filters.verification', 'verified')
                ->where('summary.out_of_stock_products', 1)
                ->where('summary.verified_store_products', 1);
        });
    }

    public function test_admin_can_view_product_details_with_images_and_reviews(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = $this->createAdminUser();

        $owner = User::factory()->create([
            'name' => 'مالك المنتج',
        ]);
        $owner->assignRole(UserRole::Craftsman);

        $store = Store::factory()
            ->for($owner)
            ->verified()
            ->create([
                'name' => 'متجر المنتجات',
            ]);

        $product = Product::factory()
            ->for($store)
            ->create([
                'title' => 'صندوق تراثي',
                'attributes' => [
                    ['name' => 'الخامة', 'value' => 'خشب زان'],
                ],
            ]);

        Attachment::factory()->create([
            'attachable_type' => Product::class,
            'attachable_id' => $product->id,
            'file_path' => 'products/heritage-box.jpg',
            'is_primary' => true,
        ]);

        $buyer = User::factory()->create([
            'name' => 'مراجع المنتج',
        ]);

        $order = Order::factory()
            ->completed()
            ->for($buyer, 'buyer')
            ->for($store)
            ->create([
                'total_amount' => 240,
            ]);

        Review::factory()
            ->for($order)
            ->for($buyer, 'reviewer')
            ->for($product)
            ->create([
                'rating' => 4,
                'comment' => 'منتج جميل جدًا',
                'reply' => 'شكرًا لك',
            ]);

        $response = $this->actingAs($adminUser)->get('/admin/products/'.$product->id);

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($product, $store, $owner, $buyer): void {
            $page->component('admin/products/show')
                ->where('product.id', $product->id)
                ->where('product.store.name', $store->name)
                ->where('product.store.owner_name', $owner->name)
                ->where('product.images.0.url', '/storage/products/heritage-box.jpg')
                ->where('product.images.0.is_primary', true)
                ->where('product.reviews_summary.count', 1)
                ->where('product.reviews_summary.average_rating', 4)
                ->where('product.reviews.0.reviewer_name', $buyer->name)
                ->where('product.reviews.0.order_status_label', 'مكتمل');
        });
    }

    private function createAdminUser(): User
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        return $adminUser;
    }
}
