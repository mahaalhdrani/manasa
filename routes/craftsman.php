<?php

use App\Http\Controllers\Craftsman\DashboardController;
use App\Http\Controllers\Craftsman\OrderController;
use App\Http\Controllers\Craftsman\ProductController;
use App\Http\Controllers\Craftsman\ReviewController;
use App\Http\Controllers\Craftsman\ServiceController;
use App\Http\Controllers\Craftsman\SettingsController;
use App\Http\Controllers\Craftsman\SubscriptionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:craftsman'])
    ->prefix('craftsman')
    ->name('craftsman.')
    ->group(function (): void {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');
        Route::get('/dashboard/analytics', [DashboardController::class, 'analytics'])
            ->name('dashboard.analytics');
        Route::get('/dashboard/earnings', [DashboardController::class, 'earnings'])
            ->name('dashboard.earnings');

        Route::patch('/products/{product}/toggle-availability', [ProductController::class, 'toggleAvailability'])
            ->name('products.toggle-availability');
        Route::resource('products', ProductController::class);

        Route::patch('/services/{service}/toggle-availability', [ServiceController::class, 'toggleAvailability'])
            ->name('services.toggle-availability');
        Route::resource('services', ServiceController::class);

        Route::get('/orders', [OrderController::class, 'index'])
            ->name('orders.index');
        Route::get('/orders/{order}', [OrderController::class, 'show'])
            ->name('orders.show');
        Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])
            ->name('orders.update-status');

        Route::get('/reviews', [ReviewController::class, 'index'])
            ->name('reviews.index');
        Route::get('/reviews/{review}', [ReviewController::class, 'show'])
            ->name('reviews.show');
        Route::patch('/reviews/{review}/reply', [ReviewController::class, 'updateReply'])
            ->name('reviews.reply');

        Route::get('/subscription', [SubscriptionController::class, 'index'])
            ->name('subscription.index');
        Route::get('/subscription/renew', [SubscriptionController::class, 'renew'])
            ->name('subscription.renew');
        Route::post('/subscription/renew', [SubscriptionController::class, 'store'])
            ->name('subscription.store');

        Route::get('/settings/profile', [SettingsController::class, 'profile'])
            ->name('settings.profile');
        Route::patch('/settings/profile', [SettingsController::class, 'updateProfile'])
            ->name('settings.profile.update');
        Route::get('/settings/store', [SettingsController::class, 'store'])
            ->name('settings.store');
        Route::patch('/settings/store', [SettingsController::class, 'updateStore'])
            ->name('settings.store.update');
        Route::get('/settings/shipping', [SettingsController::class, 'shipping'])
            ->name('settings.shipping');
        Route::patch('/settings/shipping', [SettingsController::class, 'updateShipping'])
            ->name('settings.shipping.update');
    });
