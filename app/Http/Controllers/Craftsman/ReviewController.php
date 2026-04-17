<?php

namespace App\Http\Controllers\Craftsman;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Craftsman\UpdateReviewReplyRequest;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(Request $request): Response
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        $validatedFilters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'rating' => ['nullable', Rule::in(['all', '1', '2', '3', '4', '5'])],
            'reply_status' => ['nullable', Rule::in(['all', 'replied', 'pending'])],
            'target_type' => ['nullable', Rule::in(['all', 'product', 'service'])],
        ]);

        $filters = [
            'search' => trim((string) ($validatedFilters['search'] ?? '')),
            'rating' => (string) ($validatedFilters['rating'] ?? 'all'),
            'reply_status' => (string) ($validatedFilters['reply_status'] ?? 'all'),
            'target_type' => (string) ($validatedFilters['target_type'] ?? 'all'),
        ];

        $reviewsQuery = $this->craftsmanReviewsQuery($craftsmanUser)
            ->with([
                'reviewer:id,name,email,phone',
                'reviewer.profile:id,user_id,name,address',
                'order:id,store_id,buyer_id,total_amount,status,created_at',
                'product:id,store_id,title,price,is_active',
                'service:id,store_id,title,base_price,duration_minutes,is_active',
            ]);

        if ($filters['search'] !== '') {
            $reviewsQuery->where(function (Builder $query) use ($filters): void {
                if (is_numeric($filters['search'])) {
                    $query->where('id', (int) $filters['search'])
                        ->orWhere('order_id', (int) $filters['search']);
                }

                $query->orWhere(function (Builder $textQuery) use ($filters): void {
                    $textQuery->where('comment', 'like', '%'.$filters['search'].'%')
                        ->orWhere('reply', 'like', '%'.$filters['search'].'%');
                })
                    ->orWhereHas('reviewer', function (Builder $reviewerQuery) use ($filters): void {
                        $reviewerQuery->where('name', 'like', '%'.$filters['search'].'%')
                            ->orWhere('email', 'like', '%'.$filters['search'].'%')
                            ->orWhere('phone', 'like', '%'.$filters['search'].'%');
                    })
                    ->orWhereHas('reviewer.profile', function (Builder $profileQuery) use ($filters): void {
                        $profileQuery->where('name', 'like', '%'.$filters['search'].'%')
                            ->orWhere('address', 'like', '%'.$filters['search'].'%');
                    })
                    ->orWhereHas('product', function (Builder $productQuery) use ($filters): void {
                        $productQuery->where('title', 'like', '%'.$filters['search'].'%');
                    })
                    ->orWhereHas('service', function (Builder $serviceQuery) use ($filters): void {
                        $serviceQuery->where('title', 'like', '%'.$filters['search'].'%');
                    });
            });
        }

        if ($filters['rating'] !== 'all') {
            $reviewsQuery->where('rating', (int) $filters['rating']);
        }

        if ($filters['reply_status'] !== 'all') {
            $this->applyReplyStatusFilter($reviewsQuery, $filters['reply_status']);
        }

        if ($filters['target_type'] === 'product') {
            $reviewsQuery->whereNotNull('product_id');
        }

        if ($filters['target_type'] === 'service') {
            $reviewsQuery->whereNotNull('service_id');
        }

        $reviews = $reviewsQuery
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Review $review): array => $this->transformReviewSummary($review));

        $summaryQuery = $this->craftsmanReviewsQuery($craftsmanUser);

        return Inertia::render('craftsman/reviews/index', [
            'reviews' => $reviews,
            'filters' => $filters,
            'rating_options' => $this->ratingOptions(),
            'summary' => [
                'total_reviews' => (clone $summaryQuery)->count(),
                'average_rating' => round((float) ((clone $summaryQuery)->avg('rating') ?? 0), 1),
                'replied_reviews' => $this->countRepliedReviews(clone $summaryQuery),
                'pending_replies' => $this->countPendingReplies(clone $summaryQuery),
                'five_star_reviews' => (clone $summaryQuery)->where('rating', 5)->count(),
            ],
            'rating_breakdown' => collect(range(5, 1))
                ->map(fn (int $rating): array => [
                    'rating' => $rating,
                    'count' => (clone $summaryQuery)->where('rating', $rating)->count(),
                ])
                ->values()
                ->all(),
        ]);
    }

    public function show(Request $request, Review $review): Response
    {
        $resolvedReview = $this->findCraftsmanReviewOrFail($request, $review)
            ->loadMissing([
                'reviewer:id,name,email,phone',
                'reviewer.profile:id,user_id,name,address',
                'order:id,store_id,buyer_id,total_amount,status,created_at',
                'product:id,store_id,title,price,stock,is_active',
                'service:id,store_id,title,base_price,duration_minutes,is_active',
            ]);

        return Inertia::render('craftsman/reviews/show', [
            'review' => $this->transformReviewDetails($resolvedReview),
        ]);
    }

    public function updateReply(UpdateReviewReplyRequest $request, Review $review): RedirectResponse
    {
        $resolvedReview = $this->findCraftsmanReviewOrFail($request, $review);
        $hadReply = filled($resolvedReview->reply);

        $resolvedReview->update([
            'reply' => trim((string) $request->validated('reply')),
        ]);

        return redirect()
            ->route('craftsman.reviews.show', $resolvedReview)
            ->with(
                'success',
                $hadReply
                    ? 'تم تحديث الرد على التقييم بنجاح.'
                    : 'تم إرسال الرد على التقييم بنجاح.',
            );
    }

    private function craftsmanReviewsQuery(User $craftsmanUser): Builder
    {
        return Review::query()
            ->whereHas('order.store', fn (Builder $query): Builder => $query->where('user_id', $craftsmanUser->id));
    }

    private function findCraftsmanReviewOrFail(Request $request, Review $review): Review
    {
        $craftsmanUser = $request->user();

        abort_unless($craftsmanUser instanceof User, 403);

        return $this->craftsmanReviewsQuery($craftsmanUser)->findOrFail($review->id);
    }

    private function applyReplyStatusFilter(Builder $query, string $replyStatus): void
    {
        if ($replyStatus === 'replied') {
            $query->whereNotNull('reply')
                ->where('reply', '!=', '');

            return;
        }

        $query->where(function (Builder $pendingQuery): void {
            $pendingQuery->whereNull('reply')
                ->orWhere('reply', '');
        });
    }

    private function countRepliedReviews(Builder $query): int
    {
        $this->applyReplyStatusFilter($query, 'replied');

        return $query->count();
    }

    private function countPendingReplies(Builder $query): int
    {
        $this->applyReplyStatusFilter($query, 'pending');

        return $query->count();
    }

    private function transformReviewSummary(Review $review): array
    {
        $reviewedItem = $this->transformReviewedItem($review);

        return [
            'id' => $review->id,
            'rating' => $review->rating,
            'comment' => $review->comment,
            'comment_excerpt' => $this->excerpt($review->comment, 160),
            'reply' => $review->reply,
            'reply_excerpt' => $this->excerpt($review->reply, 140),
            'has_reply' => filled($review->reply),
            'created_at' => $review->created_at?->toISOString(),
            'reviewer' => [
                'id' => $review->reviewer?->id,
                'name' => $this->reviewerDisplayName($review->reviewer),
                'email' => $review->reviewer?->email,
            ],
            'order' => [
                'id' => $review->order?->id,
                'total_amount' => $review->order !== null ? (float) $review->order->total_amount : null,
            ],
            'reviewed_item' => $reviewedItem,
        ];
    }

    private function transformReviewDetails(Review $review): array
    {
        $status = $review->order?->status instanceof OrderStatus
            ? $review->order->status
            : ($review->order?->status !== null ? OrderStatus::from((string) $review->order->status) : null);

        return [
            ...$this->transformReviewSummary($review),
            'updated_at' => $review->updated_at?->toISOString(),
            'reviewer' => [
                'id' => $review->reviewer?->id,
                'name' => $this->reviewerDisplayName($review->reviewer),
                'email' => $review->reviewer?->email,
                'phone' => $review->reviewer?->phone,
                'address' => $review->reviewer?->profile?->address,
            ],
            'order' => [
                'id' => $review->order?->id,
                'status' => $status?->value,
                'status_label' => $status?->label(),
                'total_amount' => $review->order !== null ? (float) $review->order->total_amount : null,
                'created_at' => $review->order?->created_at?->toISOString(),
            ],
        ];
    }

    private function transformReviewedItem(Review $review): array
    {
        if ($review->product_id !== null) {
            return [
                'id' => $review->product?->id ?? $review->product_id,
                'type' => 'product',
                'type_label' => 'منتج',
                'title' => $review->product?->title ?? 'منتج غير متوفر',
            ];
        }

        if ($review->service_id !== null) {
            return [
                'id' => $review->service?->id ?? $review->service_id,
                'type' => 'service',
                'type_label' => 'خدمة',
                'title' => $review->service?->title ?? 'خدمة غير متوفرة',
            ];
        }

        return [
            'id' => null,
            'type' => 'unknown',
            'type_label' => 'غير محدد',
            'title' => 'عنصر غير متوفر',
        ];
    }

    private function reviewerDisplayName(?User $reviewer): string
    {
        if ($reviewer === null) {
            return 'مستخدم غير معروف';
        }

        return $reviewer->profile?->name
            ?? $reviewer->name
            ?? $reviewer->email
            ?? 'مستخدم غير معروف';
    }

    private function excerpt(?string $value, int $limit): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        return str($value)->squish()->limit($limit)->value();
    }

    private function ratingOptions(): array
    {
        return collect(range(5, 1))
            ->map(static fn (int $rating): array => [
                'value' => (string) $rating,
                'label' => "{$rating} نجوم",
            ])
            ->values()
            ->all();
    }
}
