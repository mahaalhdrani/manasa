<?php

use App\Enums\UserRole;
use App\Http\Controllers\Front\CartController;
use App\Http\Controllers\Front\CraftsmanController;
use App\Http\Controllers\Front\LandingController;
use App\Http\Controllers\Front\LocationController;
use App\Http\Controllers\Front\OrderController;
use App\Http\Controllers\Front\ProductController;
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

Route::get('/craftsmen', [CraftsmanController::class, 'index'])->name('craftsmen.index');
Route::get('/craftsmen/{store}', [CraftsmanController::class, 'show'])->name('craftsmen.show');
Route::get('/products', [ProductController::class, 'index'])->name('products.index');
Route::get('/products/{product}', [ProductController::class, 'show'])->name('products.show');
Route::prefix('locations')->name('locations.')->group(function (): void {
    Route::get('/countries', [LocationController::class, 'countries'])->name('countries');
    Route::get('/governorates', [LocationController::class, 'governorates'])->name('governorates');
    Route::get('/cities', [LocationController::class, 'cities'])->name('cities');
});
Route::get('/about', fn (): Response => Inertia::render('front/pages/about'))->name('about');
Route::get('/faq', fn (): Response => Inertia::render('front/pages/faq'))->name('faq');
Route::get('/privacy', fn (): Response => Inertia::render('front/pages/privacy'))->name('privacy');
Route::get('/terms', fn (): Response => Inertia::render('front/pages/terms'))->name('terms');
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart/items', [CartController::class, 'store'])->name('cart.items.store');
Route::patch('/cart/items/{itemKey}', [CartController::class, 'update'])->name('cart.items.update');
Route::delete('/cart/items/{itemKey}', [CartController::class, 'destroy'])->name('cart.items.destroy');

Route::middleware('auth')->group(function (): void {
    Route::get('/checkout', [CartController::class, 'checkout'])->name('cart.checkout');
    Route::post('/checkout', [CartController::class, 'placeOrder'])->name('cart.place-order');

    Route::get('/orders', [OrderController::class, 'index'])->name('customer.orders.index');
    Route::get('/orders/{order}', [OrderController::class, 'show'])->name('customer.orders.show');
});

Route::middleware('auth')->get('/dashboard', function (Request $request): Response|RedirectResponse {
    $authenticatedUser = $request->user();

    if ($authenticatedUser?->hasRole(UserRole::Admin) === true) {
        return redirect()->route('admin.dashboard');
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
