<?php

namespace App\Http\Controllers\Settings;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateProfileRequest;
use App\Models\VerificationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();

        abort_unless($user !== null, 403);

        $user->loadMissing('profile');
        $latestUpgradeRequest = $user->verificationRequests()
            ->latest('id')
            ->first();

        return Inertia::render('Profile/index', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'headline' => $user->profile?->headline,
                'specialty' => $user->profile?->specialty,
                'experience_years' => $user->profile?->experience_years,
                'bio' => $user->profile?->bio,
                'address' => $user->profile?->address,
                'portfolio_url' => $user->profile?->portfolio_url,
                'whatsapp' => $user->profile?->whatsapp,
                'business_name' => $user->profile?->business_name,
                'latitude' => $user->profile?->latitude,
                'longitude' => $user->profile?->longitude,
            ],
            'upgradeAccount' => [
                'is_craftsman' => $user->hasRole(UserRole::Craftsman),
                'latest_status' => $latestUpgradeRequest?->status?->value,
                'admin_notes' => $latestUpgradeRequest?->admin_notes,
                'requested_at' => $latestUpgradeRequest?->created_at?->toDateTimeString(),
            ],
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 403);

        $validated = $request->validated();

        $user->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? null,
        ]);

        $user->profile()->updateOrCreate([], [
            'name' => $validated['name'],
            'headline' => $validated['headline'] ?? null,
            'specialty' => $validated['specialty'] ?? null,
            'experience_years' => $validated['experience_years'] ?? null,
            'bio' => $validated['bio'] ?? null,
            'address' => $validated['address'] ?? null,
            'portfolio_url' => $validated['portfolio_url'] ?? null,
            'whatsapp' => $validated['whatsapp'] ?? null,
            'business_name' => $validated['business_name'] ?? null,
            'latitude' => $validated['latitude'] ?? null,
            'longitude' => $validated['longitude'] ?? null,
        ]);

        return back()->with('success', 'تم تحديث الملف الشخصي بنجاح.');
    }

    public function requestUpgrade(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 403);
        $user->loadMissing('profile');

        if ($user->hasRole(UserRole::Craftsman)) {
            return back()->with('success', 'حسابك موثّق بالفعل كصاحب متجر.');
        }

        $missingFields = [];

        if (blank($user->phone)) {
            $missingFields[] = 'رقم الهاتف';
        }

        if (blank($user->profile?->headline)) {
            $missingFields[] = 'المسمى المهني';
        }

        if (blank($user->profile?->specialty)) {
            $missingFields[] = 'التخصص الأساسي';
        }

        if ($user->profile?->experience_years === null) {
            $missingFields[] = 'سنوات الخبرة';
        }

        if (blank($user->profile?->bio)) {
            $missingFields[] = 'النبذة التعريفية';
        }

        if (blank($user->profile?->address)) {
            $missingFields[] = 'العنوان';
        }

        if ($missingFields !== []) {
            return back()->with('error', 'أكمل البيانات التالية قبل طلب الترقية: '.implode('، ', $missingFields));
        }

        $hasPendingRequest = $user->verificationRequests()
            ->where('status', VerificationStatus::Pending->value)
            ->exists();

        if ($hasPendingRequest) {
            return back()->with('error', 'لديك طلب ترقية قيد المراجعة بالفعل.');
        }

        VerificationRequest::query()->create([
            'user_id' => $user->id,
            'status' => VerificationStatus::Pending->value,
        ]);

        return back()->with('success', 'تم إرسال طلب ترقية الحساب بنجاح.');
    }
}
