import type { SharedData } from "@/types";

export interface DashboardSubscriptionSummary {
    id: number;
    package: string;
    package_label: string;
    amount: number;
    start_date?: string | null;
    end_date?: string | null;
    is_active: boolean;
    status_label: string;
    days_remaining: number;
}

export interface DashboardSummary {
    products_count: number;
    active_products_count: number;
    services_count: number;
    active_services_count: number;
    total_orders: number;
    pending_orders: number;
    active_orders: number;
    completed_orders: number;
    total_reviews: number;
    average_rating: number;
    pending_replies: number;
    total_revenue: number;
    current_month_revenue: number;
    settings_completion: number;
    is_store_verified: boolean;
}

export interface DashboardRecentOrder {
    id: number;
    buyer_name: string;
    status: string;
    status_label: string;
    total_amount: number;
    created_at?: string | null;
}

export interface DashboardRecentReview {
    id: number;
    reviewer_name: string;
    rating: number;
    comment_excerpt: string;
    reviewed_item_title: string;
    has_reply: boolean;
    created_at?: string | null;
}

export interface DashboardAlert {
    type: "warning" | "info" | "neutral";
    title: string;
    description: string;
    href: string;
}

export interface DashboardQuickLink {
    title: string;
    description: string;
    href: string;
}

export interface DashboardMonthlyRevenueEntry {
    label: string;
    value: number;
    orders_count: number;
}

export interface DashboardIndexPageProps extends SharedData {
    summary: DashboardSummary;
    current_subscription?: DashboardSubscriptionSummary | null;
    recent_orders: DashboardRecentOrder[];
    recent_reviews: DashboardRecentReview[];
    alerts: DashboardAlert[];
    quick_links: DashboardQuickLink[];
}

export interface DashboardAnalyticsPageProps extends SharedData {
    summary: DashboardSummary;
    current_subscription?: DashboardSubscriptionSummary | null;
    order_status_breakdown: Array<{
        status: string;
        label: string;
        count: number;
    }>;
    rating_breakdown: Array<{
        rating: number;
        count: number;
    }>;
    catalog_breakdown: {
        products: {
            total: number;
            active: number;
            inactive: number;
        };
        services: {
            total: number;
            active: number;
            inactive: number;
        };
    };
    monthly_revenue: DashboardMonthlyRevenueEntry[];
}

export interface DashboardEarningsPageProps extends SharedData {
    earnings: {
        total_revenue: number;
        current_month_revenue: number;
        average_order_value: number;
        completed_orders: number;
        pending_revenue: number;
    };
    payment_method_breakdown: Array<{
        payment_method?: string | null;
        label: string;
        orders_count: number;
        total_value: number;
    }>;
    recent_completed_orders: Array<{
        id: number;
        buyer_name: string;
        total_amount: number;
        created_at?: string | null;
    }>;
    monthly_revenue: DashboardMonthlyRevenueEntry[];
    current_subscription?: DashboardSubscriptionSummary | null;
}
