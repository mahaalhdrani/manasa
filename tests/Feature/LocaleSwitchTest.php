<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocaleSwitchTest extends TestCase
{
    use RefreshDatabase;

    public function test_default_locale_is_arabic(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('index')
                ->where('locale', 'ar')
                ->where('currentLocale', 'ar');
        });
    }

    public function test_user_can_switch_locale_to_english(): void
    {
        $switchResponse = $this->from('/')->get('/lang/en');

        $switchResponse->assertRedirect('/');

        $response = $this->get('/');

        $response->assertOk();
        $response->assertInertia(function (Assert $page): void {
            $page->component('index')
                ->where('locale', 'en')
                ->where('currentLocale', 'en');
        });
    }
}
