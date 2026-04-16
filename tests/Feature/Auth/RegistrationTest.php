<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_register_and_receive_customer_role(): void
    {
        $this->seed(RoleSeeder::class);

        $response = $this->post('/register', [
            'name' => 'Ahmad Craft',
            'email' => 'ahmad@example.com',
            'phone' => '966500000010',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);

        $response->assertRedirect(route('profile.edit'));
        $this->assertAuthenticated();

        $registeredUser = User::query()->where('email', 'ahmad@example.com')->first();

        $this->assertNotNull($registeredUser);
        $this->assertTrue($registeredUser->hasRole(UserRole::Customer));
        $this->assertNotNull($registeredUser->profile);
        $this->assertSame('Ahmad Craft', $registeredUser->profile?->name);
    }

    public function test_registration_requires_unique_email_and_phone(): void
    {
        User::factory()->create([
            'email' => 'existing@example.com',
            'phone' => '966500000099',
        ]);

        $response = $this->from('/register')->post('/register', [
            'name' => 'Duplicate User',
            'email' => 'existing@example.com',
            'phone' => '966500000099',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);

        $response->assertRedirect('/register');
        $response->assertSessionHasErrors(['email', 'phone']);
    }
}
