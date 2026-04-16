import type { PaginatedResponse } from "@/types/api";
import type { SharedData } from "@/types";

export interface ProductAttribute {
    name: string;
    value: string;
}

export interface ProductImage {
    id: number;
    file_path: string;
    url: string;
    is_primary: boolean;
}

export interface CraftOption {
    id: number;
    name: string;
    slug: string;
    path?: string | null;
}

export interface ProductStoreSummary {
    id: number;
    name: string;
    description?: string | null;
    is_verified?: boolean | null;
}

export interface CraftsmanProductSummary {
    id: number;
    title: string;
    price: number;
    stock: number;
    preparation_days: number;
    is_active: boolean;
    updated_at?: string | null;
    primary_image_url?: string | null;
    craft: {
        id?: number | null;
        name?: string | null;
        slug?: string | null;
    };
}

export interface CraftsmanProduct extends CraftsmanProductSummary {
    description?: string | null;
    created_at?: string | null;
    attributes: ProductAttribute[];
    images: ProductImage[];
    store: ProductStoreSummary;
}

export interface ProductFormValues {
    title: string;
    description: string;
    craft_id: string;
    price: string;
    stock: string;
    preparation_days: string;
    attributes: ProductAttribute[];
    images: File[];
    existing_image_ids: string[];
    primary_existing_image_id: string;
    primary_new_image_index: string;
    is_active: boolean;
}

export interface ProductsIndexPageProps extends SharedData {
    products: PaginatedResponse<CraftsmanProductSummary>;
    filters: {
        search: string;
        status: "all" | "active" | "inactive" | "out_of_stock";
    };
    summary: {
        total_products: number;
        active_products: number;
        inactive_products: number;
        out_of_stock_products: number;
    };
}

export interface ProductFormPageProps extends SharedData {
    crafts: CraftOption[];
    store_name?: string;
    product?: CraftsmanProduct;
}

export interface ProductShowPageProps extends SharedData {
    product: CraftsmanProduct;
}
