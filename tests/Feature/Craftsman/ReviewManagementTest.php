<?php

namespace Tests\Feature\Craftsman;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Craft;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Service;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\CraftSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReviewManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_craftsman_can_view_only_his_reviews_in_index(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('reviews-one@example.com');
        [, $otherCraftsmanStore] = $this->createCraftsmanUser('reviews-two@example.com');
        $craft = Craft::query()->firstOrFail();
        $reviewer = User::factory()->create([
            'name' => 'العميل الأول',
        ]);

        $product = Product::factory()
            ->for($craftsmanStore)
            ->for($craft)
            ->create([
                'title' => 'منتج الحرفي الأول',
            ]);

        $otherProduct = Product::factory()
            ->for($otherCraftsmanStore)
            ->for($craft)
            ->create([
                'title' => 'منتج الحرفي الثاني',
            ]);

        $ownOrder = Order::factory()
            ->completed()
            ->for($reviewer, 'buyer')
            ->for($craftsmanStore)
            ->create();

        $otherOrder = Order::factory()
            ->completed()
            ->for($reviewer, 'buyer')
            ->for($otherCraftsmanStore)
            ->create();

        Review::factory()->create([
            'order_id' => $ownOrder->id,
            'reviewer_id' => $reviewer->id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 5,
            'comment' => 'تقييم مميز.',
            'reply' => null,
        ]);

        Review::factory()->create([
            'order_id' => $otherOrder->id,
            'reviewer_id' => $reviewer->id,
            'product_id' => $otherProduct->id,
            'service_id' => null,
            'rating' => 3,
            'comment' => 'تقييم خارج المتجر.',
            'reply' => null,
        ]);

        $response = $this->actingAs($craftsmanUser)->get('/craftsman/reviews');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/reviews/index')
                ->has('reviews.data', 1)
                ->where('reviews.data.0.reviewed_item.title', 'منتج الحرفي الأول')
                ->where('summary.total_reviews', 1)
                ->where('summary.average_rating', 5);
        });
    }

    public function test_craftsman_can_filter_reviews_by_reply_status_and_target_type(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('reviews-filter@example.com');
        $craft = Craft::query()->firstOrFail();
        $reviewer = User::factory()->create([
            'name' => 'العميل الباحث',
        ]);

        $product = Product::factory()->for($craftsmanStore)->for($craft)->create([
            'title' => 'منتج للتصفية',
        ]);
        $service = Service::factory()->for($craftsmanStore)->for($craft)->create([
            'title' => 'خدمة للتصفية',
        ]);
        $completedOrder = Order::factory()
            ->completed()
            ->for($reviewer, 'buyer')
            ->for($craftsmanStore)
            ->create();

        Review::factory()->create([
            'order_id' => $completedOrder->id,
            'reviewer_id' => $reviewer->id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 5,
            'comment' => 'تقييم على منتج مع رد.',
            'reply' => 'شكرًا لك.',
        ]);

        Review::factory()->create([
            'order_id' => $completedOrder->id,
            'reviewer_id' => $reviewer->id,
            'product_id' => null,
            'service_id' => $service->id,
            'rating' => 4,
            'comment' => 'تقييم على خدمة بدون رد.',
            'reply' => null,
        ]);

        $response = $this->actingAs($craftsmanUser)->get(
            '/craftsman/reviews?reply_status=pending&target_type=service',
        );

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('craftsman/reviews/index')
                ->has('reviews.data', 1)
                ->where('reviews.data.0.reviewed_item.type', 'service')
                ->where('reviews.data.0.has_reply', false)
                ->where('filters.reply_status', 'pending')
                ->where('filters.target_type', 'service');
        });
    }

    public function test_craftsman_can_view_review_details_and_reply_to_it(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        [$craftsmanUser, $craftsmanStore] = $this->createCraftsmanUser('reviews-show@example.com');
        $craft = Craft::query()->firstOrFail();
        $reviewer = User::factory()->create([
            'name' => 'عميل التفاصيل',
            'email' => 'reviewer@example.com',
        ]);
        $reviewer->profile()->update([
            'address' => 'حي الروضة، جدة',
        ]);

        $product = Product::factory()->for($craftsmanStore)->for($craft)->create([
            'title' => 'منتج التفاصيل',
        ]);
        $completedOrder = Order::factory()
            ->completed()
            ->for($reviewer, 'buyer')
            ->for($craftsmanStore)
            ->create([
                'status' => OrderStatus::Completed->value,
            ]);

        $review = Review::factory()->create([
            'order_id' => $completedOrder->id,
            'reviewer_id' => $reviewer->id,
            'product_id' => $product->id,
            'service_id' => null,
            'rating' => 5,
            'comment' => 'تفاصيل التقييم ظاهرة بشكل واضح.',
            'reply' => null,
        ]);

        $showResponse = $this->actingAs($craftsmanUser)->get('/craftsman/reviews/'.$review->id);

        $showResponse->assertOk();
        $showResponse->assertInertia(function (Assert $page) use ($review): void {
            $page->component('craftsman/reviews/show')
                ->where('review.id', $review->id)
                ->where('review.reviewed_item.title', 'منتج التفاصيل')
                ->where('review.reviewer.name', 'عميل التفاصيل');
        });

        $replyResponse = $this->actingAs($craftsmanUser)
            ->patch('/craftsman/reviews/'.$review->id.'/reply', [
                'reply' => 'شكرًا لك، سعدت بتجربتك معنا.',
            ]);

        $replyResponse->assertRedirect('/craftsman/reviews/'.$review->id);
        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'reply' => 'شكرًا لك، سعدت بتجربتك معنا.',
        ]);
    }

    public function test_craftsman_cannot_manage_another_craftsmans_review(): void
    {
        $this->seed([RoleSeeder::class, CraftSeeder::class]);

        [$craftsmanUser] = $this->createCraftsmanUser('reviews-owner@example.com');
        [, $otherCraftsmanStore] = $this->createCraftsmanUser('reviews-visitor@example.com');
        $craft = Craft::query()->firstOrFail();
        $reviewer = User::factory()->create();
        $product = Product::factory()->for($otherCraftsmanStore)->for($craft)->create();
        $order = Order::factory()
            ->completed()
            ->for($reviewer, 'buyer')
            ->for($otherCraftsmanStore)
            ->create();

        $review = Review::factory()->create([
            'order_id' => $order->id,
            'reviewer_id' => $reviewer->id,
            'product_id' => $product->id,
            'service_id' => null,
        ]);

        $showResponse = $this->actingAs($craftsmanUser)->get('/craftsman/reviews/'.$review->id);
        $replyResponse = $this->actingAs($craftsmanUser)
            ->patch('/craftsman/reviews/'.$review->id.'/reply', [
                'reply' => 'محاولة غير مسموحة',
            ]);

        $showResponse->assertNotFound();
        $replyResponse->assertNotFound();
        $this->assertDatabaseMissing('reviews', [
            'id' => $review->id,
            'reply' => 'محاولة غير مسموحة',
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
