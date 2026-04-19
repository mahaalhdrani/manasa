import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type AdminCraftsmanVerificationFilter =
    | "all"
    | "verified"
    | "unverified";
export type AdminCraftsmanStatusFilter = "all" | "active" | "inactive";
export type AdminCraftsmanSubscriptionFilter =
    | "all"
    | "active"
    | "inactive"
    | "none";

export interface AdminCraftsmanSummary {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
    headline?: string | null;
    specialty?: string | null;
    business_name?: string | null;
    store_name?: string | null;
    store_is_verified: boolean;
    products_count: number;
    services_count: number;
    orders_count: number;
    has_active_subscription: boolean;
    subscription_label?: string | null;
    created_at?: string | null;
}

export interface AdminCraftsmanProfile {
    headline?: string | null;
    specialty?: string | null;
    address?: string | null;
    bio?: string | null;
    business_name?: string | null;
    experience_years?: number | null;
    portfolio_url?: string | null;
    whatsapp?: string | null;
}

export interface AdminCraftsmanStoreOverview {
    id: number;
    name: string;
    description?: string | null;
    is_verified: boolean;
    products_count: number;
    services_count: number;
    orders_count: number;
    subscriptions_count: number;
    total_revenue: number;
    reviews_count: number;
    average_rating: number;
    active_subscription?: {
        id: number;
        package: string;
        package_label: string;
        amount: number;
        start_date?: string | null;
        end_date?: string | null;
        is_active: boolean;
    } | null;
    recent_products: Array<{
        id: number;
        title: string;
        price: number;
        stock: number;
        is_active: boolean;
        craft_name?: string | null;
        updated_at?: string | null;
    }>;
    recent_services: Array<{
        id: number;
        title: string;
        base_price: number;
        price_type_label: string;
        is_active: boolean;
        craft_name?: string | null;
        updated_at?: string | null;
    }>;
    recent_orders: Array<{
        id: number;
        buyer_name: string;
        status: string;
        status_label: string;
        total_amount: number;
        created_at?: string | null;
    }>;
}

export interface AdminCraftsmanDetail {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
    created_at?: string | null;
    profile: AdminCraftsmanProfile;
    store?: AdminCraftsmanStoreOverview | null;
    latest_verification_request?: {
        id: number;
        admin_notes?: string | null;
    } | null;
}

export interface AdminCraftsmenIndexPageProps extends SharedData {
    craftsmen: PaginatedResponse<AdminCraftsmanSummary>;
    filters: {
        search: string;
        verification: AdminCraftsmanVerificationFilter;
        status: AdminCraftsmanStatusFilter;
        subscription: AdminCraftsmanSubscriptionFilter;
    };
    summary: {
        total_craftsmen: number;
        active_craftsmen: number;
        inactive_craftsmen: number;
        verified_stores: number;
        active_subscriptions: number;
    };
}

export interface AdminCraftsmanShowPageProps extends SharedData {
    craftsman: AdminCraftsmanDetail;
}
