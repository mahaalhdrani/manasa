import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type AdminServiceStatusFilter = "all" | "active" | "inactive";
export type AdminServiceVerificationFilter =
    | "all"
    | "verified"
    | "unverified";

export interface AdminServiceSummary {
    id: number;
    title: string;
    price_type: string;
    price_type_label: string;
    base_price: number;
    duration_minutes: number;
    is_active: boolean;
    reviews_count: number;
    average_rating: number;
    craft_name?: string | null;
    store: {
        id?: number | null;
        name: string;
        is_verified: boolean;
        owner_name: string;
    };
    updated_at?: string | null;
}

export interface AdminServiceDetail {
    id: number;
    title: string;
    description?: string | null;
    price_type: string;
    price_type_label: string;
    base_price: number;
    duration_minutes: number;
    is_active: boolean;
    created_at?: string | null;
    updated_at?: string | null;
    craft: {
        id?: number | null;
        name: string;
    };
    store: {
        id?: number | null;
        name: string;
        description?: string | null;
        is_verified: boolean;
        owner_name: string;
        owner_email?: string | null;
        owner_phone?: string | null;
    };
    reviews_summary: {
        count: number;
        average_rating: number;
    };
    reviews: Array<{
        id: number;
        rating: number;
        comment: string;
        reply?: string | null;
        reviewer_name: string;
        order_total_amount: number;
        order_status_label: string;
        created_at?: string | null;
    }>;
}

export interface AdminServicesIndexPageProps extends SharedData {
    services: PaginatedResponse<AdminServiceSummary>;
    filters: {
        search: string;
        status: AdminServiceStatusFilter;
        verification: AdminServiceVerificationFilter;
        craft: string;
        price_type: string;
    };
    summary: {
        total_services: number;
        active_services: number;
        inactive_services: number;
        verified_store_services: number;
        negotiable_services: number;
    };
    craft_options: Array<{
        value: string;
        label: string;
    }>;
    price_type_options: Array<{
        value: string;
        label: string;
    }>;
}

export interface AdminServiceShowPageProps extends SharedData {
    service: AdminServiceDetail;
}
