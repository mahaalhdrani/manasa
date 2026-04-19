import type { SharedData } from "@/types";

export interface CartItem {
    key: string;
    item_type: "product" | "service";
    item_type_label: string;
    item_id: number;
    title: string;
    description: string;
    quantity: number;
    max_quantity: number;
    unit_price: number;
    line_total: number;
    image_url?: string | null;
    price_type_label?: string | null;
    duration_minutes?: number | null;
    preparation_days?: number | null;
    craft_name?: string | null;
}

export interface CartStoreGroup {
    id: number;
    name: string;
    is_verified: boolean;
    items_count: number;
    total_quantity: number;
    subtotal: number;
    items: CartItem[];
}

export interface CartSummary {
    is_empty: boolean;
    items_count: number;
    total_quantity: number;
    subtotal: number;
    stores: CartStoreGroup[];
}

export interface FrontCartPageProps extends SharedData {
    cart: CartSummary;
    can_checkout: boolean;
}

export interface CheckoutPageProps extends SharedData {
    cart: CartSummary;
    checkout_defaults: {
        country_id?: number | null;
        governorate_id?: number | null;
        city_id?: number | null;
        location: string;
        payment_method: "cash_on_delivery" | "bank_transfer";
        scheduled_date?: string | null;
    };
    payment_method_options: Array<{
        value: "cash_on_delivery" | "bank_transfer";
        label: string;
    }>;
}
