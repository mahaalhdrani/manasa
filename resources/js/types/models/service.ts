import type { SharedData } from "@/types";
import type { PaginatedResponse } from "@/types/api";

export type ServicePriceType = "fixed" | "hourly" | "negotiable";

export interface ServicePriceTypeOption {
    value: ServicePriceType;
    label: string;
}

export interface ServiceCraftOption {
    id: number;
    name: string;
    slug: string;
    path?: string | null;
}

export interface ServiceStoreSummary {
    id: number;
    name: string;
    description?: string | null;
    is_verified?: boolean | null;
}

export interface CraftsmanServiceSummary {
    id: number;
    title: string;
    price_type: ServicePriceType;
    price_type_label: string;
    base_price: number;
    duration_minutes: number;
    is_active: boolean;
    updated_at?: string | null;
    craft: {
        id?: number | null;
        name?: string | null;
        slug?: string | null;
    };
}

export interface CraftsmanService extends CraftsmanServiceSummary {
    description?: string | null;
    created_at?: string | null;
    store: ServiceStoreSummary;
}

export interface ServiceFormValues {
    title: string;
    description: string;
    craft_id: string;
    price_type: ServicePriceType;
    base_price: string;
    duration_minutes: string;
    is_active: boolean;
}

export interface ServicesIndexPageProps extends SharedData {
    services: PaginatedResponse<CraftsmanServiceSummary>;
    filters: {
        search: string;
        status: "all" | "active" | "inactive";
        price_type: ServicePriceType | "all";
    };
    price_type_options: ServicePriceTypeOption[];
    summary: {
        total_services: number;
        active_services: number;
        inactive_services: number;
        hourly_services: number;
        negotiable_services: number;
    };
}

export interface ServiceFormPageProps extends SharedData {
    crafts: ServiceCraftOption[];
    price_type_options: ServicePriceTypeOption[];
    store_name?: string;
    service?: CraftsmanService;
}

export interface ServiceShowPageProps extends SharedData {
    service: CraftsmanService;
}
