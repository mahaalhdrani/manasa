import type { SharedData } from "@/types";
import type { PaginatedResponse } from "@/types/api";

export type SubscriptionPackage = "basic" | "growth" | "premium";

export interface SubscriptionPackageOption {
    value: SubscriptionPackage;
    label: string;
    amount: number;
    description: string;
    features: string[];
    duration_days: number;
}

export interface CraftsmanSubscription {
    id: number;
    package: SubscriptionPackage;
    package_label: string;
    amount: number;
    description: string;
    features: string[];
    start_date?: string | null;
    end_date?: string | null;
    is_active: boolean;
    status_label: string;
    days_remaining: number;
}

export interface SubscriptionUsageSummary {
    products_count: number;
    services_count: number;
    orders_count: number;
    reviews_count: number;
    total_revenue: number;
}

export interface SubscriptionRenewFormValues {
    package: SubscriptionPackage;
}

export interface SubscriptionIndexPageProps extends SharedData {
    current_subscription?: CraftsmanSubscription | null;
    subscriptions: PaginatedResponse<CraftsmanSubscription>;
    package_options: SubscriptionPackageOption[];
    recommended_package: SubscriptionPackage;
    usage_summary: SubscriptionUsageSummary;
}

export interface SubscriptionRenewPageProps extends SharedData {
    current_subscription?: CraftsmanSubscription | null;
    package_options: SubscriptionPackageOption[];
    recommended_package: SubscriptionPackage;
    usage_summary: SubscriptionUsageSummary;
}
