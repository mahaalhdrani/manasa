import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type ReviewTargetType = "product" | "service" | "unknown";
export type ReviewReplyStatus = "all" | "replied" | "pending";
export type ReviewRatingFilter = "all" | "1" | "2" | "3" | "4" | "5";

export interface ReviewRatingOption {
    value: Exclude<ReviewRatingFilter, "all">;
    label: string;
}

export interface ReviewRatingBreakdown {
    rating: number;
    count: number;
}

export interface ReviewReviewerSummary {
    id?: number | null;
    name: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
}

export interface ReviewOrderSummary {
    id?: number | null;
    total_amount?: number | null;
    status?: string | null;
    status_label?: string | null;
    created_at?: string | null;
}

export interface ReviewedItemSummary {
    id?: number | null;
    type: ReviewTargetType;
    type_label: string;
    title: string;
}

export interface CraftsmanReviewSummary {
    id: number;
    rating: number;
    comment: string;
    comment_excerpt?: string | null;
    reply?: string | null;
    reply_excerpt?: string | null;
    has_reply: boolean;
    created_at?: string | null;
    reviewer: ReviewReviewerSummary;
    order: ReviewOrderSummary;
    reviewed_item: ReviewedItemSummary;
}

export interface CraftsmanReview extends CraftsmanReviewSummary {
    updated_at?: string | null;
}

export interface ReviewReplyFormValues {
    reply: string;
}

export interface ReviewsIndexPageProps extends SharedData {
    reviews: PaginatedResponse<CraftsmanReviewSummary>;
    filters: {
        search: string;
        rating: ReviewRatingFilter;
        reply_status: ReviewReplyStatus;
        target_type: "all" | "product" | "service";
    };
    rating_options: ReviewRatingOption[];
    summary: {
        total_reviews: number;
        average_rating: number;
        replied_reviews: number;
        pending_replies: number;
        five_star_reviews: number;
    };
    rating_breakdown: ReviewRatingBreakdown[];
}

export interface ReviewShowPageProps extends SharedData {
    review: CraftsmanReview;
}
