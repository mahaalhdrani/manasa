<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\User;
use App\Models\VerificationRequest;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VerificationManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_verification_requests_index(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $requestUser = User::factory()->create([
            'email' => 'verification-list@example.com',
            'name' => 'طالب التوثيق',
        ]);
        $requestUser->profile()->update([
            'headline' => 'حرفي ناشئ',
            'specialty' => 'نجارة',
            'address' => 'الرياض',
        ]);

        VerificationRequest::query()->create([
            'user_id' => $requestUser->id,
            'status' => VerificationStatus::Pending->value,
        ]);

        $response = $this->actingAs($adminUser)->get('/admin/verifications');

        $response->assertOk();
        $response->assertInertia(function (Assert $page) use ($requestUser): void {
            $page->component('admin/verifications/index')
                ->has('verification_requests.data', 1)
                ->where('verification_requests.data.0.user.name', $requestUser->name)
                ->where('verification_requests.data.0.status', VerificationStatus::Pending->value)
                ->where('summary.pending', 1);
        });
    }

    public function test_admin_can_approve_verification_request_and_promote_user(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $requestUser = User::factory()->create([
            'name' => 'مستخدم يطلب الترقية',
        ]);
        $requestUser->assignRole(UserRole::Customer);
        $requestUser->profile()->update([
            'bio' => 'نبذة مهنية',
            'business_name' => 'ورشة الترقية',
        ]);

        $verificationRequest = VerificationRequest::query()->create([
            'user_id' => $requestUser->id,
            'status' => VerificationStatus::Pending->value,
        ]);

        $response = $this->actingAs($adminUser)->patch('/admin/verifications/'.$verificationRequest->id, [
            'status' => VerificationStatus::Approved->value,
            'admin_notes' => 'تمت الموافقة بعد مراجعة الملف.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $requestUser->refresh();

        $this->assertDatabaseHas('verification_requests', [
            'id' => $verificationRequest->id,
            'status' => VerificationStatus::Approved->value,
            'reviewed_by' => $adminUser->id,
            'admin_notes' => 'تمت الموافقة بعد مراجعة الملف.',
        ]);
        $this->assertTrue($requestUser->hasRole(UserRole::Craftsman));
        $this->assertDatabaseHas('stores', [
            'user_id' => $requestUser->id,
            'name' => 'ورشة الترقية',
            'is_verified' => true,
        ]);
    }

    public function test_admin_can_reject_verification_request_with_notes(): void
    {
        $this->seed(RoleSeeder::class);

        $adminUser = User::factory()->create();
        $adminUser->assignRole(UserRole::Admin);

        $requestUser = User::factory()->create();
        $verificationRequest = VerificationRequest::query()->create([
            'user_id' => $requestUser->id,
            'status' => VerificationStatus::Pending->value,
        ]);

        $response = $this->actingAs($adminUser)->patch('/admin/verifications/'.$verificationRequest->id, [
            'status' => VerificationStatus::Rejected->value,
            'admin_notes' => 'الملف يحتاج معلومات إضافية.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $requestUser->refresh();

        $this->assertDatabaseHas('verification_requests', [
            'id' => $verificationRequest->id,
            'status' => VerificationStatus::Rejected->value,
            'reviewed_by' => $adminUser->id,
            'admin_notes' => 'الملف يحتاج معلومات إضافية.',
        ]);
        $this->assertFalse($requestUser->hasRole(UserRole::Craftsman));
        $this->assertDatabaseMissing('stores', [
            'user_id' => $requestUser->id,
            'is_verified' => true,
        ]);
    }
}
