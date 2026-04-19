import type { SharedData } from "@/types";

export interface AdminSalesReportPageProps extends SharedData {
    summary: {
        total_orders: number;
        completed_orders: number;
        pending_orders: number;
        cancelled_orders: number;
        total_revenue: number;
        current_month_revenue: number;
        average_order_value: number;
    };
    monthly_sales: Array<{
        label: string;
        value: number;
        orders_count: number;
    }>;
    payment_breakdown: Array<{
        payment_method?: string | null;
        label: string;
        orders_count: number;
        total_value: number;
    }>;
    top_orders: Array<{
        id: number;
        buyer_name: string;
        store_name: string;
        status_label: string;
        total_amount: number;
        created_at?: string | null;
    }>;
}

export interface AdminCraftsmenActivityReportPageProps extends SharedData {
    summary: {
        total_craftsmen: number;
        active_craftsmen: number;
        inactive_craftsmen: number;
        verified_stores: number;
        active_subscriptions: number;
    };
    top_craftsmen: Array<{
        id: number;
        name: string;
        headline?: string | null;
        store_name?: string | null;
        orders_count: number;
        products_count: number;
        services_count: number;
        reviews_count: number;
        average_rating: number;
        total_revenue: number;
        has_active_subscription: boolean;
        store_is_verified: boolean;
    }>;
    craft_breakdown: Array<{
        id: number;
        name: string;
        products_count: number;
        services_count: number;
    }>;
}

export interface AdminSubscriptionsReportPageProps extends SharedData {
    summary: {
        total_subscriptions: number;
        active_subscriptions: number;
        expiring_subscriptions: number;
        expired_subscriptions: number;
        total_revenue: number;
    };
    package_breakdown: Array<{
        package: string;
        label: string;
        count: number;
        revenue: number;
    }>;
    expiring_subscriptions: Array<{
        id: number;
        store_name: string;
        package_label: string;
        amount: number;
        end_date?: string | null;
    }>;
    recent_subscriptions: Array<{
        id: number;
        store_name: string;
        package_label: string;
        amount: number;
        is_active: boolean;
        start_date?: string | null;
        end_date?: string | null;
    }>;
}
