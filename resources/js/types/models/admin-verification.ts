import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export type AdminVerificationStatus = "pending" | "approved" | "rejected";
export type AdminVerificationStatusFilter = "all" | AdminVerificationStatus;

export interface AdminVerificationUserSummary {
    id?: number | null;
    name: string;
    email?: string | null;
    phone?: string | null;
    headline?: string | null;
    specialty?: string | null;
    address?: string | null;
}

export interface AdminVerificationRequestSummary {
    id: number;
    status: AdminVerificationStatus;
    status_label: string;
    admin_notes?: string | null;
    created_at?: string | null;
    reviewed_at?: string | null;
    reviewed_by_name?: string | null;
    user: AdminVerificationUserSummary;
}

export interface AdminVerificationsIndexPageProps extends SharedData {
    verification_requests: PaginatedResponse<AdminVerificationRequestSummary>;
    filters: {
        search: string;
        status: AdminVerificationStatusFilter;
    };
    summary: {
        all: number;
        pending: number;
        approved: number;
        rejected: number;
    };
}
