<?php

use App\Http\Controllers\Craftsman\OrderController;
use App\Http\Controllers\Craftsman\ProductController;
use App\Http\Controllers\Craftsman\ServiceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

Route::middleware(['auth', 'role:craftsman'])
    ->prefix('craftsman')
    ->name('craftsman.')
    ->group(function (): void {
        Route::get('/dashboard', function (): Response {
            return Inertia::render('craftsman/dashboard/index');
        })->name('dashboard');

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
    });
