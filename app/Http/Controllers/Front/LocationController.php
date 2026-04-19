<?php

namespace App\Http\Controllers\Front;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Country;
use App\Models\Governorate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function countries(): JsonResponse
    {
        return response()->json([
            'data' => Country::query()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function governorates(Request $request): JsonResponse
    {
        $countryId = $request->integer('country_id');

        if ($countryId <= 0) {
            return response()->json(['data' => []]);
        }

        return response()->json([
            'data' => Governorate::query()
                ->where('country_id', $countryId)
                ->orderBy('name')
                ->get(['id', 'country_id', 'name']),
        ]);
    }

    public function cities(Request $request): JsonResponse
    {
        $governorateId = $request->integer('governorate_id');

        if ($governorateId <= 0) {
            return response()->json(['data' => []]);
        }

        return response()->json([
            'data' => City::query()
                ->where('governorate_id', $governorateId)
                ->orderBy('name')
                ->get(['id', 'governorate_id', 'name']),
        ]);
    }
}
