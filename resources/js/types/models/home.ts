import type { SharedData } from "@/types";

export interface HomeFeaturedStore {
    id: number;
    name: string;
    owner_name: string;
    headline: string;
    location: string;
    hero_image_url?: string | null;
    is_verified: boolean;
    average_rating: number;
    reviews_count: number;
    total_items: number;
     specialties?: string[];
}

export interface HomeFeaturedProduct {
    id: number;
    title: string;
    price: number;
    craft_name: string;
    store_id?: number | null;
    store_name: string;
    store_verified: boolean;
    owner_name: string;
    location: string;
    image_url?: string | null;
    preparation_days: number;
    average_rating: number;
    reviews_count: number;
}

export interface HomeTopCraft {
    id: number;
    name: string;
    slug: string;
    active_products_count: number;
    active_services_count: number;
    total_items: number;
}

export interface HomePageProps extends SharedData {
    summary: {
        total_craftsmen: number;
        verified_craftsmen: number;
        total_products: number;
        total_services: number;
        completed_orders: number;
    };
    featured_stores: HomeFeaturedStore[];
    featured_products: HomeFeaturedProduct[];
    top_crafts: HomeTopCraft[];
}
