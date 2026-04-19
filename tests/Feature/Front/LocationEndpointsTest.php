<?php

namespace Tests\Feature\Front;

use App\Models\City;
use App\Models\Country;
use App\Models\Governorate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocationEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_user_can_fetch_location_hierarchy_endpoints(): void
    {
        $country = Country::factory()->create(['name' => 'اليمن']);
        $governorate = Governorate::factory()->for($country)->create(['name' => 'أمانة العاصمة']);
        $city = City::factory()->for($governorate)->create(['name' => 'صنعاء']);

        $this->getJson('/locations/countries')
            ->assertOk()
            ->assertJsonFragment([
                'id' => $country->id,
                'name' => 'اليمن',
            ]);

        $this->getJson('/locations/governorates?country_id='.$country->id)
            ->assertOk()
            ->assertJsonFragment([
                'id' => $governorate->id,
                'country_id' => $country->id,
                'name' => 'أمانة العاصمة',
            ]);

        $this->getJson('/locations/cities?governorate_id='.$governorate->id)
            ->assertOk()
            ->assertJsonFragment([
                'id' => $city->id,
                'governorate_id' => $governorate->id,
                'name' => 'صنعاء',
            ]);
    }

    public function test_location_child_endpoints_return_empty_data_without_parent_filter(): void
    {
        $this->getJson('/locations/governorates')
            ->assertOk()
            ->assertExactJson(['data' => []]);

        $this->getJson('/locations/cities')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }
}
