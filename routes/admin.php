<?php

use App\Http\Controllers\Admin\CraftController;
use App\Http\Controllers\Admin\CraftsmanController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\RolePermissionController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\SubscriptionController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\VerificationController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::resource('users', UserController::class)
            ->except(['destroy']);

        Route::resource('crafts', CraftController::class)
            ->except(['show']);

        Route::get('/verifications', [VerificationController::class, 'index'])
            ->name('verifications.index');
        Route::patch('/verifications/{verificationRequest}', [VerificationController::class, 'update'])
            ->name('verifications.update');

        Route::get('/subscriptions', [SubscriptionController::class, 'index'])
            ->name('subscriptions.index');

        Route::get('/craftsmen', [CraftsmanController::class, 'index'])
            ->name('craftsmen.index');
        Route::get('/craftsmen/{craftsman}', [CraftsmanController::class, 'show'])
            ->name('craftsmen.show');

        Route::get('/products', [ProductController::class, 'index'])
            ->name('products.index');
        Route::get('/products/{product}', [ProductController::class, 'show'])
            ->name('products.show');

        Route::get('/services', [ServiceController::class, 'index'])
            ->name('services.index');
        Route::get('/services/{service}', [ServiceController::class, 'show'])
            ->name('services.show');

        Route::get('/orders', [OrderController::class, 'index'])
            ->name('orders.index');
        Route::get('/orders/{order}', [OrderController::class, 'show'])
            ->name('orders.show');

        Route::get('/roles-permissions', [RolePermissionController::class, 'index'])
            ->name('roles-permissions.index');
        Route::get('/roles-permissions/{role}/edit', [RolePermissionController::class, 'edit'])
            ->name('roles-permissions.edit');
        Route::patch('/roles-permissions/{role}', [RolePermissionController::class, 'update'])
            ->name('roles-permissions.update');

        Route::prefix('reports')
            ->name('reports.')
            ->group(function (): void {
                Route::get('/sales', [ReportController::class, 'sales'])
                    ->name('sales');
                Route::get('/craftsmen-activity', [ReportController::class, 'craftsmenActivity'])
                    ->name('craftsmen-activity');
                Route::get('/subscriptions', [ReportController::class, 'subscriptions'])
                    ->name('subscriptions');
            });

        Route::prefix('settings')
            ->name('settings.')
            ->group(function (): void {
                Route::get('/general', [SettingController::class, 'general'])
                    ->name('general');
                Route::patch('/general', [SettingController::class, 'updateGeneral'])
                    ->name('general.update');
                Route::get('/payment', [SettingController::class, 'payment'])
                    ->name('payment');
                Route::patch('/payment', [SettingController::class, 'updatePayment'])
                    ->name('payment.update');
                Route::get('/notifications', [SettingController::class, 'notifications'])
                    ->name('notifications');
                Route::patch('/notifications', [SettingController::class, 'updateNotifications'])
                    ->name('notifications.update');
                Route::get('/appearance', [SettingController::class, 'appearance'])
                    ->name('appearance');
                Route::patch('/appearance', [SettingController::class, 'updateAppearance'])
                    ->name('appearance.update');
            });
    });
