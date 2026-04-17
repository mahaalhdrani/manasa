import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export interface FrontCraftsmanCard {
    id: number;
    name: string;
    owner_name: string;
    headline: string;
    description: string;
    location: string;
    average_rating: number;
    reviews_count: number;
    active_products_count: number;
    active_services_count: number;
    completed_orders_count: number;
    is_verified: boolean;
    hero_image_url?: string | null;
    specialties: string[];
}

export interface FrontCraftsmanProduct {
    id: number;
    title: string;
    description: string;
    price: number;
    stock: number;
    preparation_days: number;
    craft_name: string;
    image_url?: string | null;
    reviews_count: number;
    average_rating: number;
}

export interface FrontCraftsmanService {
    id: number;
    title: string;
    description: string;
    base_price: number;
    price_type: "fixed" | "hourly" | "negotiable";
    price_type_label: string;
    duration_minutes: number;
    craft_name: string;
    reviews_count: number;
    average_rating: number;
}

export interface FrontCraftsmanReview {
    id: number;
    reviewer_name: string;
    rating: number;
    comment: string;
    reply?: string | null;
    reviewed_item_title: string;
    created_at?: string | null;
}

export interface FrontCraftsmanStore {
    id: number;
    name: string;
    owner_name: string;
    headline: string;
    description: string;
    location: string;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    whatsapp?: string | null;
    is_verified: boolean;
    experience_years?: number | null;
    average_rating: number;
    reviews_count: number;
    products_count: number;
    services_count: number;
    completed_orders_count: number;
    hero_image_url?: string | null;
    specialties: string[];
    shipping_notes?: string | null;
    pickup_notes?: string | null;
    custom_order_policy?: string | null;
    products: FrontCraftsmanProduct[];
    services: FrontCraftsmanService[];
    reviews: FrontCraftsmanReview[];
}

export interface FrontCraftsmenIndexPageProps extends SharedData {
    craftsmen: PaginatedResponse<FrontCraftsmanCard>;
    filters: {
        search: string;
        verified: "all" | "verified";
        sort: "recommended" | "top-rated" | "most-reviewed" | "newest";
    };
    summary: {
        total_craftsmen: number;
        verified_craftsmen: number;
        total_products: number;
        total_services: number;
    };
}

export interface FrontCraftsmanShowPageProps extends SharedData {
    store: FrontCraftsmanStore;
    related_stores: FrontCraftsmanCard[];
}
