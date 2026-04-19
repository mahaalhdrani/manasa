<?php

namespace App\Http\Controllers\Settings;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateProfileRequest;
use App\Models\Order;
use App\Models\User;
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

        $user->loadMissing('profile', 'store');
        $latestUpgradeRequest = $user->verificationRequests()
            ->latest('id')
            ->first();
        $buyerOrdersQuery = $user->orders()->with('store:id,name,is_verified');
        $buyerOrders = (clone $buyerOrdersQuery)
            ->latest('id')
            ->limit(4)
            ->get();
        $totalOrders = (clone $buyerOrdersQuery)->count();
        $completedOrders = (clone $buyerOrdersQuery)
            ->where('status', OrderStatus::Completed->value)
            ->count();
        $pendingOrders = (clone $buyerOrdersQuery)
            ->where('status', OrderStatus::Pending->value)
            ->count();
        $totalSpent = (float) (clone $buyerOrdersQuery)
            ->where('status', OrderStatus::Completed->value)
            ->sum('total_amount');
        $upgradeChecklist = $this->upgradeChecklist($user);
        $upgradeCompletion = $this->upgradeCompletionPercentage($upgradeChecklist);
        $isCraftsman = $user->hasRole(UserRole::Craftsman);
        $accountType = $isCraftsman
            ? 'craftsman'
            : ($totalOrders > 0 ? 'buyer' : 'member');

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
                'country_id' => $user->profile?->country_id,
                'governorate_id' => $user->profile?->governorate_id,
                'city_id' => $user->profile?->city_id,
                'portfolio_url' => $user->profile?->portfolio_url,
                'whatsapp' => $user->profile?->whatsapp,
                'business_name' => $user->profile?->business_name,
                'latitude' => $user->profile?->latitude,
                'longitude' => $user->profile?->longitude,
            ],
            'accountOverview' => [
                'type' => $accountType,
                'type_label' => match ($accountType) {
                    'craftsman' => 'صاحب حرفة',
                    'buyer' => 'عميل مشتري',
                    default => 'مستخدم عام',
                },
                'roles' => $user->getRoleNames()->values()->all(),
                'joined_at' => $user->created_at?->toISOString(),
                'store_name' => $user->store?->name,
            ],
            'buyerSummary' => [
                'total_orders' => $totalOrders,
                'completed_orders' => $completedOrders,
                'pending_orders' => $pendingOrders,
                'total_spent' => $totalSpent,
                'recent_orders' => $buyerOrders
                    ->map(function (Order $order): array {
                        $status = $order->status instanceof OrderStatus
                            ? $order->status
                            : OrderStatus::from((string) $order->status);

                        return [
                            'id' => $order->id,
                            'store_name' => $order->store?->name ?? 'متجر غير معروف',
                            'store_verified' => (bool) ($order->store?->is_verified ?? false),
                            'status' => $status->value,
                            'status_label' => $status->label(),
                            'total_amount' => (float) $order->total_amount,
                            'created_at' => $order->created_at?->toISOString(),
                        ];
                    })
                    ->values()
                    ->all(),
            ],
            'upgradeAccount' => [
                'is_craftsman' => $isCraftsman,
                'latest_status' => $latestUpgradeRequest?->status?->value,
                'latest_status_label' => $this->verificationStatusLabel($latestUpgradeRequest?->status),
                'admin_notes' => $latestUpgradeRequest?->admin_notes,
                'requested_at' => $latestUpgradeRequest?->created_at?->toDateTimeString(),
                'completion_percent' => $upgradeCompletion,
                'checklist' => $upgradeChecklist,
                'can_request_upgrade' => ! $isCraftsman
                    && $latestUpgradeRequest?->status !== VerificationStatus::Pending,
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
            'country_id' => $validated['country_id'] ?? null,
            'governorate_id' => $validated['governorate_id'] ?? null,
            'city_id' => $validated['city_id'] ?? null,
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

        $missingFields = collect($this->upgradeChecklist($user))
            ->filter(fn (array $item): bool => $item['completed'] === false)
            ->pluck('label')
            ->values()
            ->all();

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

    /**
     * @return list<array{key: string, label: string, completed: bool}>
     */
    private function upgradeChecklist(User $user): array
    {
        return [
            [
                'key' => 'phone',
                'label' => 'رقم الهاتف',
                'completed' => filled($user->phone),
            ],
            [
                'key' => 'headline',
                'label' => 'المسمى المهني',
                'completed' => filled($user->profile?->headline),
            ],
            [
                'key' => 'specialty',
                'label' => 'التخصص الأساسي',
                'completed' => filled($user->profile?->specialty),
            ],
            [
                'key' => 'experience_years',
                'label' => 'سنوات الخبرة',
                'completed' => $user->profile?->experience_years !== null,
            ],
            [
                'key' => 'bio',
                'label' => 'النبذة التعريفية',
                'completed' => filled($user->profile?->bio),
            ],
            [
                'key' => 'address',
                'label' => 'العنوان',
                'completed' => filled($user->profile?->address),
            ],
        ];
    }

    /**
     * @param  list<array{key: string, label: string, completed: bool}>  $checklist
     */
    private function upgradeCompletionPercentage(array $checklist): int
    {
        if ($checklist === []) {
            return 0;
        }

        $completedCount = collect($checklist)
            ->filter(fn (array $item): bool => $item['completed'] === true)
            ->count();

        return (int) round(($completedCount / count($checklist)) * 100);
    }

    private function verificationStatusLabel(?VerificationStatus $status): ?string
    {
        return match ($status) {
            VerificationStatus::Pending => 'قيد المراجعة',
            VerificationStatus::Approved => 'تمت الموافقة',
            VerificationStatus::Rejected => 'مرفوض',
            null => null,
        };
    }
}
