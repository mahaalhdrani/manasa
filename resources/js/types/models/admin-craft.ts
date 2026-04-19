import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export interface AdminCraftSummary {
    id: number;
    name: string;
    slug: string;
    path?: string | null;
    parent_name?: string | null;
    children_count: number;
    products_count: number;
    services_count: number;
    created_at?: string | null;
}

export interface AdminCraftFormValues {
    id?: number;
    name: string;
    slug: string;
    parent_id: string;
    path?: string | null;
}

export interface AdminCraftsIndexPageProps extends SharedData {
    crafts: PaginatedResponse<AdminCraftSummary>;
    filters: {
        search: string;
        parent: string;
    };
    summary: {
        total_crafts: number;
        root_crafts: number;
        child_crafts: number;
        used_crafts: number;
    };
    parent_options: Array<{
        value: string;
        label: string;
    }>;
}

export interface AdminCraftFormPageProps extends SharedData {
    craft?: AdminCraftFormValues | null;
    parent_options: Array<{
        value: string;
        label: string;
    }>;
}
