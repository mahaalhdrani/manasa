<?php

use App\Enums\UserRole;
use App\Http\Controllers\Front\LandingController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

Route::get('/', [LandingController::class, 'index'])->name('home');

Route::get('/lang/{locale}', function (Request $request, string $locale): RedirectResponse {
    $supportedLocales = config('app.supported_locales', ['ar', 'en']);

    if (! in_array($locale, $supportedLocales, true)) {
        abort(404);
    }

    $request->session()->put('locale', $locale);
    app()->setLocale($locale);

    return back();
})->name('lang.switch');

Route::get('/craftsmen', function () {
    return Inertia::render('front/craftsmen/index');
})->name('craftsmen.index');

Route::middleware('auth')->get('/dashboard', function (Request $request): Response|RedirectResponse {
    $authenticatedUser = $request->user();

    if ($authenticatedUser?->hasRole(UserRole::Admin) === true) {
        return redirect()->route('admin.users.index');
    }

    if ($authenticatedUser?->hasRole(UserRole::Craftsman) === true) {
        return redirect()->route('craftsman.dashboard');
    }

    return Inertia::render('dashboard');
})->name('dashboard');

require __DIR__.'/auth.php';
require __DIR__.'/admin.php';
require __DIR__.'/craftsman.php';
require __DIR__.'/settings.php';
