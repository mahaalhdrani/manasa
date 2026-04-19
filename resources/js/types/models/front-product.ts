import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export interface FrontProductStoreSummary {
    id?: number | null;
    name: string;
    owner_name: string;
    location: string;
    is_verified: boolean;
}

export interface FrontProductCard {
    id: number;
    title: string;
    description: string;
    price: number;
    stock: number;
    is_in_stock: boolean;
    preparation_days: number;
    craft_name: string;
    craft_slug?: string | null;
    image_url?: string | null;
    average_rating: number;
    reviews_count: number;
    store: FrontProductStoreSummary;
}

export interface FrontProductFilterOption {
    id: number;
    name: string;
    slug: string;
    products_count: number;
}

export interface FrontProductReview {
    id: number;
    reviewer_name: string;
    rating: number;
    comment: string;
    reply?: string | null;
    created_at?: string | null;
}

export interface FrontProductImage {
    id: number;
    url: string;
    is_primary: boolean;
}

export interface FrontProductAttribute {
    name: string;
    value: string;
}

export interface FrontProductDetail extends FrontProductCard {
    images: FrontProductImage[];
    attributes: FrontProductAttribute[];
    store: FrontProductStoreSummary & {
        headline?: string | null;
        description?: string | null;
        whatsapp?: string | null;
        portfolio_url?: string | null;
        active_products_count: number;
        completed_orders_count: number;
    };
    reviews: FrontProductReview[];
}

export interface FrontProductsIndexPageProps extends SharedData {
    products: PaginatedResponse<FrontProductCard>;
    filters: {
        search: string;
        craft: string;
        verified: "all" | "verified";
        availability: "all" | "in-stock";
        sort:
            | "recommended"
            | "top-rated"
            | "price-low"
            | "price-high"
            | "newest";
    };
    summary: {
        total_products: number;
        in_stock_products: number;
        verified_stores: number;
        crafts_count: number;
    };
    crafts: FrontProductFilterOption[];
}

export interface FrontProductShowPageProps extends SharedData {
    product: FrontProductDetail;
    related_products: FrontProductCard[];
}
