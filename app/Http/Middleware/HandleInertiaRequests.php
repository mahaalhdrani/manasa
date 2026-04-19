<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use App\Models\User;
use App\Support\CartManager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $appSettings = Schema::hasTable('site_settings')
            ? SiteSetting::values()
            : SiteSetting::defaults();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => null,
            'locale' => app()->getLocale(),
            'currentLocale' => app()->getLocale(),
            'availableLocales' => config('app.supported_locales', ['ar', 'en']),
            'lang' => [],
            'cartCount' => fn (): int => app(CartManager::class)->count(),
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
                'error' => fn (): ?string => $request->session()->get('error'),
            ],
            'appSettings' => $appSettings,
            'auth' => [
                'user' => fn (): ?array => $request->user() instanceof User
                    ? [
                        'id' => $request->user()->id,
                        'name' => $request->user()->name,
                        'email' => $request->user()->email,
                        'phone' => $request->user()->phone,
                        'avatar' => $request->user()->profile?->avatar,
                        'roles' => $request->user()->getRoleNames()->values()->all(),
                        'permissions' => $request->user()->getAllPermissions()->pluck('name')->values()->all(),
                    ]
                    : null,
            ],
            'ziggy' => fn (): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->fullUrl(),
            ],
        ];
    }
}
