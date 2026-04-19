import type { SharedData } from "@/types";

export interface AdminDashboardSummary {
    total_users: number;
    active_users: number;
    inactive_users: number;
    craftsmen_count: number;
    admins_count: number;
    customers_count: number;
    stores_count: number;
    products_count: number;
    services_count: number;
    orders_count: number;
    subscriptions_count: number;
    active_subscriptions_count: number;
    pending_verifications_count: number;
}

export interface AdminDashboardRecentUser {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    roles: string[];
    created_at?: string | null;
}

export interface AdminDashboardPendingVerification {
    id: number;
    user_id?: number | null;
    user_name: string;
    email?: string | null;
    headline?: string | null;
    specialty?: string | null;
    address?: string | null;
    created_at?: string | null;
}

export interface AdminDashboardExpiringSubscription {
    id: number;
    store_name: string;
    package: string;
    package_label: string;
    end_date?: string | null;
    is_active: boolean;
}

export interface AdminDashboardPageProps extends SharedData {
    summary: AdminDashboardSummary;
    recent_users: AdminDashboardRecentUser[];
    pending_verifications: AdminDashboardPendingVerification[];
    expiring_subscriptions: AdminDashboardExpiringSubscription[];
}
