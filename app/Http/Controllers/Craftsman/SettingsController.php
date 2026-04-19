<?php

namespace App\Http\Controllers\Craftsman;

use App\Http\Controllers\Controller;
use App\Http\Requests\Craftsman\UpdateCraftsmanProfileRequest;
use App\Http\Requests\Craftsman\UpdateCraftsmanShippingRequest;
use App\Http\Requests\Craftsman\UpdateCraftsmanStoreRequest;
use App\Models\Store;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    private const STORE_SETTING_DEFAULTS = [
        'support_phone' => '',
        'support_email' => '',
        'custom_order_policy' => '',
        'pickup_notes' => '',
    ];

    private const SHIPPING_SETTING_DEFAULTS = [
        'shipping_enabled' => '1',
        'pickup_enabled' => '0',
        'local_shipping_fee' => '25',
        'national_shipping_fee' => '45',
        'free_shipping_threshold' => '',
        'estimated_shipping_days' => '3',
        'shipping_notes' => '',
    ];

    public function profile(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $craftsmanUser->loadMissing('profile');
        $store = $this->resolveCraftsmanStore($craftsmanUser);

        return Inertia::render('craftsman/settings/profile', [
            'profile' => [
                'name' => $craftsmanUser->name,
                'email' => $craftsmanUser->email,
                'phone' => $craftsmanUser->phone,
                'headline' => $craftsmanUser->profile?->headline ?? '',
                'specialty' => $craftsmanUser->profile?->specialty ?? '',
                'experience_years' => $craftsmanUser->profile?->experience_years,
                'bio' => $craftsmanUser->profile?->bio ?? '',
                'address' => $craftsmanUser->profile?->address ?? '',
                'country_id' => $craftsmanUser->profile?->country_id,
                'governorate_id' => $craftsmanUser->profile?->governorate_id,
                'city_id' => $craftsmanUser->profile?->city_id,
                'portfolio_url' => $craftsmanUser->profile?->portfolio_url ?? '',
                'whatsapp' => $craftsmanUser->profile?->whatsapp ?? '',
                'business_name' => $craftsmanUser->profile?->business_name ?? '',
                'latitude' => $craftsmanUser->profile?->latitude,
                'longitude' => $craftsmanUser->profile?->longitude,
            ],
            'store' => [
                'name' => $store->name,
                'is_verified' => $store->is_verified,
            ],
        ]);
    }

    public function updateProfile(UpdateCraftsmanProfileRequest $request): RedirectResponse
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $validated = $request->validated();

        $craftsmanUser->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? null,
        ]);

        $craftsmanUser->profile()->updateOrCreate([], [
            'name' => $validated['name'],
            'headline' => $validated['headline'] ?? null,
            'specialty' => $validated['specialty'] ?? null,
            'experience_years' => $validated['experience_years'] ?? null,
            'bio' => $validated['bio'] ?? null,
            'address' => $validated['address'] ?? null,
            'country_id' => $validated['country_id'] ?? null,
            'governorate_id' => $validated['governorate_id'] ?? null,
            'city_id' => $validated['city_id'] ?? null,
            'portfolio_url' => $validated['portfolio_url'] ?? null,
            'whatsapp' => $validated['whatsapp'] ?? null,
            'business_name' => $validated['business_name'] ?? null,
            'latitude' => $validated['latitude'] ?? null,
            'longitude' => $validated['longitude'] ?? null,
        ]);

        return back()->with('success', 'تم تحديث الملف المهني بنجاح.');
    }

    public function store(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $settings = $this->settingsMap($store);

        return Inertia::render('craftsman/settings/store', [
            'store' => [
                'name' => $store->name,
                'description' => $store->description ?? '',
                'is_verified' => $store->is_verified,
                'support_phone' => $settings['support_phone'] !== ''
                    ? $settings['support_phone']
                    : ($craftsmanUser->phone ?? ''),
                'support_email' => $settings['support_email'] !== ''
                    ? $settings['support_email']
                    : $craftsmanUser->email,
                'custom_order_policy' => $settings['custom_order_policy'],
                'pickup_notes' => $settings['pickup_notes'],
            ],
        ]);
    }

    public function updateStore(UpdateCraftsmanStoreRequest $request): RedirectResponse
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $validated = $request->validated();

        $store->update([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
        ]);

        $this->upsertSettings($store, [
            'support_phone' => $validated['support_phone'] ?? '',
            'support_email' => $validated['support_email'] ?? '',
            'custom_order_policy' => $validated['custom_order_policy'] ?? '',
            'pickup_notes' => $validated['pickup_notes'] ?? '',
        ]);

        return back()->with('success', 'تم تحديث إعدادات المتجر بنجاح.');
    }

    public function shipping(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $settings = $this->settingsMap($store);

        return Inertia::render('craftsman/settings/shipping', [
            'shipping' => [
                'shipping_enabled' => $this->boolSetting($settings['shipping_enabled']),
                'pickup_enabled' => $this->boolSetting($settings['pickup_enabled']),
                'local_shipping_fee' => $settings['local_shipping_fee'],
                'national_shipping_fee' => $settings['national_shipping_fee'],
                'free_shipping_threshold' => $settings['free_shipping_threshold'],
                'estimated_shipping_days' => $settings['estimated_shipping_days'],
                'shipping_notes' => $settings['shipping_notes'],
            ],
            'store' => [
                'name' => $store->name,
            ],
        ]);
    }

    public function updateShipping(UpdateCraftsmanShippingRequest $request): RedirectResponse
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $store = $this->resolveCraftsmanStore($craftsmanUser);
        $validated = $request->validated();

        $this->upsertSettings($store, [
            'shipping_enabled' => $validated['shipping_enabled'] ? '1' : '0',
            'pickup_enabled' => $validated['pickup_enabled'] ? '1' : '0',
            'local_shipping_fee' => (string) $validated['local_shipping_fee'],
            'national_shipping_fee' => (string) $validated['national_shipping_fee'],
            'free_shipping_threshold' => $validated['free_shipping_threshold'] !== null
                ? (string) $validated['free_shipping_threshold']
                : '',
            'estimated_shipping_days' => (string) $validated['estimated_shipping_days'],
            'shipping_notes' => $validated['shipping_notes'] ?? '',
        ]);

        return back()->with('success', 'تم تحديث إعدادات الشحن بنجاح.');
    }

    private function resolveCraftsmanStore(User $craftsmanUser): Store
    {
        return Store::query()->firstOrCreate(
            ['user_id' => $craftsmanUser->id],
            [
                'name' => $craftsmanUser->profile?->business_name ?? $craftsmanUser->name,
                'description' => $craftsmanUser->profile?->bio,
                'is_verified' => false,
            ],
        );
    }

    private function settingsMap(Store $store): array
    {
        return [
            ...self::STORE_SETTING_DEFAULTS,
            ...self::SHIPPING_SETTING_DEFAULTS,
            ...$store->settings()
                ->get(['key', 'value'])
                ->pluck('value', 'key')
                ->all(),
        ];
    }

    /**
     * @param  array<string, scalar|null>  $settings
     */
    private function upsertSettings(Store $store, array $settings): void
    {
        foreach ($settings as $key => $value) {
            $store->settings()->updateOrCreate(
                ['key' => $key],
                ['value' => $value !== null ? (string) $value : ''],
            );
        }
    }

    private function boolSetting(?string $value): bool
    {
        return in_array($value, ['1', 'true', 'yes', 'on'], true);
    }
}
