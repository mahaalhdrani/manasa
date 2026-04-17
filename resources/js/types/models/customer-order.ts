import type { SharedData } from "@/types";
import type { PaginatedResponse } from "@/types/api";
import type {
    OrderItemSummary,
    OrderStatus,
    OrderStatusLogEntry,
} from "@/types/models/order";

export interface CustomerOrderStoreSummary {
    id?: number | null;
    name?: string | null;
    is_verified?: boolean | null;
}

export interface CustomerOrderSummary {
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
    store: CustomerOrderStoreSummary;
}

export interface CustomerOrder extends CustomerOrderSummary {
    items: OrderItemSummary[];
    status_logs: OrderStatusLogEntry[];
}

export interface CustomerOrdersIndexPageProps extends SharedData {
    orders: PaginatedResponse<CustomerOrderSummary>;
    filters: {
        search: string;
        status: OrderStatus | "all";
    };
    status_options: Array<{
        value: OrderStatus | "all";
        label: string;
    }>;
}

export interface CustomerOrderShowPageProps extends SharedData {
    order: CustomerOrder;
}
