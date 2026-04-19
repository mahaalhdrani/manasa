import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type AdminUserRole = "admin" | "craftsman" | "customer";
export type AdminUserRoleFilter = "all" | AdminUserRole;
export type AdminUserStatusFilter = "all" | "active" | "inactive";

export interface AdminRoleOption {
    value: AdminUserRole;
    label: string;
}

export interface AdminUserSummary {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
    roles: string[];
    role_labels: string[];
    headline?: string | null;
    store_name?: string | null;
    store_is_verified: boolean;
    created_at?: string | null;
}

export interface AdminUserFormValues {
    id?: number;
    name: string;
    email: string;
    phone: string;
    password: string;
    role: AdminUserRole;
    is_active: boolean;
}

export interface AdminUserProfileSummary {
    headline?: string | null;
    specialty?: string | null;
    address?: string | null;
    bio?: string | null;
    business_name?: string | null;
    experience_years?: number | null;
    portfolio_url?: string | null;
    whatsapp?: string | null;
}

export interface AdminUserRecentOrder {
    id: number;
    store_name: string;
    status: string;
    status_label: string;
    total_amount: number;
    created_at?: string | null;
}

export interface AdminUserBuyerSummary {
    orders_count: number;
    completed_orders_count: number;
    pending_orders_count: number;
    total_spent: number;
    recent_orders: AdminUserRecentOrder[];
}

export interface AdminUserVerificationSummary {
    id: number;
    status: string;
    status_label: string;
    admin_notes?: string | null;
    requested_at?: string | null;
}

export interface AdminUserStoreSummary {
    id: number;
    name: string;
    is_verified: boolean;
    products_count: number;
    services_count: number;
    orders_count: number;
    subscriptions_count: number;
    active_subscription?: {
        id: number;
        package: string;
        package_label: string;
        end_date?: string | null;
    } | null;
}

export interface AdminManagedUser {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
    roles: string[];
    role_labels: string[];
    created_at?: string | null;
    profile: AdminUserProfileSummary;
    buyer_summary: AdminUserBuyerSummary;
    latest_verification_request?: AdminUserVerificationSummary | null;
    store?: AdminUserStoreSummary | null;
}

export interface AdminUsersIndexPageProps extends SharedData {
    users: PaginatedResponse<AdminUserSummary>;
    filters: {
        search: string;
        role: AdminUserRoleFilter;
        status: AdminUserStatusFilter;
    };
    summary: {
        total_users: number;
        active_users: number;
        inactive_users: number;
        admins_count: number;
        craftsmen_count: number;
        customers_count: number;
    };
    role_options: AdminRoleOption[];
}

export interface AdminUserFormPageProps extends SharedData {
    user?: AdminUserFormValues;
    role_options: AdminRoleOption[];
}

export interface AdminUserShowPageProps extends SharedData {
    user: AdminManagedUser;
}
