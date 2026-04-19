import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type AdminSubscriptionPackage = "basic" | "growth" | "premium";
export type AdminSubscriptionPackageFilter = "all" | AdminSubscriptionPackage;
export type AdminSubscriptionStatusFilter =
    | "all"
    | "active"
    | "expiring"
    | "expired"
    | "inactive";

export interface AdminSubscriptionPackageOption {
    value: AdminSubscriptionPackage;
    label: string;
}

export interface AdminSubscriptionSummary {
    id: number;
    package: AdminSubscriptionPackage;
    package_label: string;
    amount: number;
    start_date?: string | null;
    end_date?: string | null;
    is_active: boolean;
    status: Exclude<AdminSubscriptionStatusFilter, "all">;
    status_label: string;
    days_remaining: number;
    store: {
        id?: number | null;
        name: string;
        is_verified: boolean;
        owner_id?: number | null;
        owner_name: string;
        owner_email?: string | null;
    };
}

export interface AdminSubscriptionsIndexPageProps extends SharedData {
    subscriptions: PaginatedResponse<AdminSubscriptionSummary>;
    filters: {
        search: string;
        package: AdminSubscriptionPackageFilter;
        status: AdminSubscriptionStatusFilter;
    };
    summary: {
        total: number;
        active: number;
        expiring: number;
        expired: number;
        total_revenue: number;
    };
    package_options: AdminSubscriptionPackageOption[];
}
