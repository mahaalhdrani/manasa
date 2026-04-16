<?php

use App\Http\Controllers\Settings\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

Route::middleware('auth')->group(function (): void {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/upgrade-account', [ProfileController::class, 'requestUpgrade'])->name('profile.upgrade');

    Route::redirect('/settings/profile', '/profile')->name('settings.profile.edit');
    Route::patch('/settings/profile', [ProfileController::class, 'update'])->name('settings.profile.update');
    Route::post('/settings/profile/upgrade-account', [ProfileController::class, 'requestUpgrade'])->name('settings.profile.upgrade');

    Route::prefix('settings')
        ->group(function (): void {
            Route::get('/password', fn (): Response => Inertia::render('settings/password'))->name('settings.password.edit');
            Route::get('/two-factor', fn (): Response => Inertia::render('settings/two-factor'))->name('settings.two-factor.show');
            Route::get('/appearance', fn (): Response => Inertia::render('settings/appearance'))->name('settings.appearance.edit');
        });
});
