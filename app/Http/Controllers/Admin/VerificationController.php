<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReviewVerificationRequest;
use App\Models\Store;
use App\Models\User;
use App\Models\VerificationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VerificationController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'status' => in_array(
                $request->string('status')->value(),
                ['all', 'pending', 'approved', 'rejected'],
                true,
            )
                ? (string) $request->string('status')->value()
                : 'all',
            'search' => trim((string) $request->string('search')->value()),
        ];

        $verificationRequestsQuery = VerificationRequest::query()
            ->with([
                'user:id,name,email,phone',
                'user.profile:id,user_id,headline,specialty,address',
                'reviewedBy:id,name',
            ])
            ->latest('id')
            ->when($filters['status'] !== 'all', function ($query) use ($filters): void {
                $query->where('status', $filters['status']);
            })
            ->when($filters['search'] !== '', function ($query) use ($filters): void {
                $search = $filters['search'];

                $query->whereHas('user', function ($userQuery) use ($search): void {
                    $userQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhereHas('profile', function ($profileQuery) use ($search): void {
                            $profileQuery
                                ->where('headline', 'like', "%{$search}%")
                                ->orWhere('specialty', 'like', "%{$search}%")
                                ->orWhere('address', 'like', "%{$search}%");
                        });
                });
            });

        $verificationRequests = $verificationRequestsQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (VerificationRequest $verificationRequest): array => $this->transformVerificationRequest($verificationRequest));

        return Inertia::render('admin/verifications/index', [
            'verification_requests' => $verificationRequests,
            'filters' => $filters,
            'summary' => [
                'all' => VerificationRequest::query()->count(),
                'pending' => VerificationRequest::query()
                    ->where('status', VerificationStatus::Pending->value)
                    ->count(),
                'approved' => VerificationRequest::query()
                    ->where('status', VerificationStatus::Approved->value)
                    ->count(),
                'rejected' => VerificationRequest::query()
                    ->where('status', VerificationStatus::Rejected->value)
                    ->count(),
            ],
        ]);
    }

    public function update(
        ReviewVerificationRequest $request,
        VerificationRequest $verificationRequest,
    ): RedirectResponse {
        /** @var User|null $reviewedBy */
        $reviewedBy = $request->user();

        abort_unless($reviewedBy instanceof User, 403);

        $validated = $request->validated();
        $status = VerificationStatus::from((string) $validated['status']);

        $verificationRequest->update([
            'status' => $status->value,
            'admin_notes' => $validated['admin_notes'] ?? null,
            'reviewed_by' => $reviewedBy->id,
        ]);

        if ($status === VerificationStatus::Approved && $verificationRequest->user instanceof User) {
            $verificationRequest->loadMissing('user.profile', 'user.store');

            $verificationRequest->user->syncRoles(
                collect($verificationRequest->user->getRoleNames())
                    ->push(UserRole::Craftsman->value)
                    ->unique()
                    ->values()
                    ->all(),
            );

            Store::query()->updateOrCreate(
                ['user_id' => $verificationRequest->user->id],
                [
                    'name' => $verificationRequest->user->store?->name
                        ?? $verificationRequest->user->profile?->business_name
                        ?? $verificationRequest->user->name,
                    'description' => $verificationRequest->user->store?->description
                        ?? $verificationRequest->user->profile?->bio,
                    'is_verified' => true,
                ],
            );
        }

        return back()->with('success', match ($status) {
            VerificationStatus::Approved => 'تمت الموافقة على طلب التوثيق.',
            VerificationStatus::Rejected => 'تم رفض طلب التوثيق.',
            VerificationStatus::Pending => 'تم تحديث الطلب.',
        });
    }

    /**
     * @return array{
     *     id: int,
     *     status: string,
     *     status_label: string,
     *     admin_notes: string|null,
     *     created_at: string|null,
     *     reviewed_at: string|null,
     *     reviewed_by_name: string|null,
     *     user: array{
     *         id: int|null,
     *         name: string,
     *         email: string|null,
     *         phone: string|null,
     *         headline: string|null,
     *         specialty: string|null,
     *         address: string|null
     *     }
     * }
     */
    private function transformVerificationRequest(VerificationRequest $verificationRequest): array
    {
        $status = $verificationRequest->status instanceof VerificationStatus
            ? $verificationRequest->status
            : VerificationStatus::from((string) $verificationRequest->status);

        return [
            'id' => $verificationRequest->id,
            'status' => $status->value,
            'status_label' => $this->statusLabel($status),
            'admin_notes' => $verificationRequest->admin_notes,
            'created_at' => $verificationRequest->created_at?->toISOString(),
            'reviewed_at' => $verificationRequest->updated_at?->toISOString(),
            'reviewed_by_name' => $verificationRequest->reviewedBy?->name,
            'user' => [
                'id' => $verificationRequest->user?->id,
                'name' => $verificationRequest->user?->name ?? 'مستخدم غير معروف',
                'email' => $verificationRequest->user?->email,
                'phone' => $verificationRequest->user?->phone,
                'headline' => $verificationRequest->user?->profile?->headline,
                'specialty' => $verificationRequest->user?->profile?->specialty,
                'address' => $verificationRequest->user?->profile?->address,
            ],
        ];
    }

    private function statusLabel(VerificationStatus $status): string
    {
        return match ($status) {
            VerificationStatus::Pending => 'قيد المراجعة',
            VerificationStatus::Approved => 'تمت الموافقة',
            VerificationStatus::Rejected => 'مرفوض',
        };
    }
}
