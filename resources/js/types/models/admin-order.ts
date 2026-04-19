import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export interface AdminOrderSummary {
    id: number;
    status: string;
    status_label: string;
    total_amount: number;
    payment_method?: string | null;
    payment_method_label: string;
    items_count: number;
    buyer_name: string;
    store_name: string;
    store_is_verified: boolean;
    created_at?: string | null;
}

export interface AdminOrderDetail {
    id: number;
    status: string;
    status_label: string;
    subtotal: number;
    shipping_cost: number;
    total_amount: number;
    location?: string | null;
    scheduled_date?: string | null;
    payment_method?: string | null;
    payment_method_label: string;
    created_at?: string | null;
    buyer: {
        id?: number | null;
        name: string;
        email?: string | null;
        phone?: string | null;
    };
    store: {
        id?: number | null;
        name: string;
        is_verified: boolean;
        owner_name: string;
        owner_email?: string | null;
    };
    items: Array<{
        id: number;
        item_type: string;
        item_type_label: string;
        title: string;
        craft_name?: string | null;
        quantity: number;
        price: number;
        line_total: number;
        image_url?: string | null;
    }>;
    status_logs: Array<{
        id: number;
        status: string;
        status_label: string;
        notes?: string | null;
        created_at?: string | null;
    }>;
    reviews: Array<{
        id: number;
        rating: number;
        comment: string;
        reply?: string | null;
        reviewer_name: string;
        item_title: string;
    }>;
}

export interface AdminOrdersIndexPageProps extends SharedData {
    orders: PaginatedResponse<AdminOrderSummary>;
    filters: {
        search: string;
        status: string;
        payment_method: string;
    };
    summary: {
        total_orders: number;
        pending_orders: number;
        active_orders: number;
        completed_orders: number;
        cancelled_orders: number;
        total_value: number;
    };
    status_options: Array<{
        value: string;
        label: string;
    }>;
    payment_options: Array<{
        value: string;
        label: string;
    }>;
}

export interface AdminOrderShowPageProps extends SharedData {
    order: AdminOrderDetail;
}
