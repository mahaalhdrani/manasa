import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type AdminProductStatusFilter =
    | "all"
    | "active"
    | "inactive"
    | "out_of_stock";
export type AdminProductVerificationFilter =
    | "all"
    | "verified"
    | "unverified";

export interface AdminProductSummary {
    id: number;
    title: string;
    price: number;
    stock: number;
    preparation_days: number;
    is_active: boolean;
    reviews_count: number;
    average_rating: number;
    primary_image_url?: string | null;
    craft_name?: string | null;
    store: {
        id?: number | null;
        name: string;
        is_verified: boolean;
        owner_name: string;
    };
    updated_at?: string | null;
}

export interface AdminProductDetail {
    id: number;
    title: string;
    description: string;
    price: number;
    stock: number;
    preparation_days: number;
    is_active: boolean;
    attributes: Array<{ name?: string; value?: string }>;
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
    images: Array<{
        id: number;
        url: string;
        is_primary: boolean;
    }>;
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

export interface AdminProductsIndexPageProps extends SharedData {
    products: PaginatedResponse<AdminProductSummary>;
    filters: {
        search: string;
        status: AdminProductStatusFilter;
        verification: AdminProductVerificationFilter;
        craft: string;
    };
    summary: {
        total_products: number;
        active_products: number;
        inactive_products: number;
        out_of_stock_products: number;
        verified_store_products: number;
    };
    craft_options: Array<{
        value: string;
        label: string;
    }>;
}

export interface AdminProductShowPageProps extends SharedData {
    product: AdminProductDetail;
}
