import type { SharedData } from "@/types";
import type { PaginatedResponse } from "@/types/api";

export type OrderStatus =
    | "pending"
    | "confirmed"
    | "in_progress"
    | "ready"
    | "completed"
    | "cancelled";

export interface OrderStatusOption {
    value: OrderStatus;
    label: string;
}

export interface OrderBuyerSummary {
    id?: number | null;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
}

export interface OrderStoreSummary {
    id?: number | null;
    name?: string | null;
    is_verified?: boolean | null;
}

export interface OrderItemSummary {
    id: number;
    item_type: "product" | "service";
    item_type_label: string;
    item_id: number;
    title: string;
    quantity: number;
    price: number;
    line_total: number;
    image_url?: string | null;
}

export interface OrderStatusLogEntry {
    id: number;
    status: OrderStatus;
    status_label: string;
    notes?: string | null;
    created_at?: string | null;
}

export interface CraftsmanOrderSummary {
    id: number;
    status: OrderStatus;
    status_label: string;
    subtotal: number;
    shipping_cost: number;
    total_amount: number;
    items_count: number;
    total_quantity: number;
    location?: string | null;
    payment_method?: string | null;
    payment_method_label: string;
    scheduled_date?: string | null;
    created_at?: string | null;
    buyer: OrderBuyerSummary;
}

export interface CraftsmanOrder extends CraftsmanOrderSummary {
    city_id?: number | null;
    store: OrderStoreSummary;
    items: OrderItemSummary[];
    status_logs: OrderStatusLogEntry[];
    buyer: OrderBuyerSummary;
}

export interface OrderStatusUpdateValues {
    status: OrderStatus;
    notes: string;
}

export interface OrdersIndexPageProps extends SharedData {
    orders: PaginatedResponse<CraftsmanOrderSummary>;
    filters: {
        search: string;
        status: OrderStatus | "all";
    };
    status_options: OrderStatusOption[];
    summary: {
        total_orders: number;
        pending_orders: number;
        active_orders: number;
        completed_orders: number;
        cancelled_orders: number;
        total_revenue: number;
    };
}

export interface OrderShowPageProps extends SharedData {
    order: CraftsmanOrder;
    status_options: OrderStatusOption[];
}
