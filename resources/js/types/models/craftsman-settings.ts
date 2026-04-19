import type { SharedData } from "@/types";

export interface CraftsmanProfileFormValues {
    name: string;
    phone: string;
    headline: string;
    specialty: string;
    experience_years: string;
    bio: string;
    address: string;
    country_id: string;
    governorate_id: string;
    city_id: string;
    portfolio_url: string;
    whatsapp: string;
    business_name: string;
    latitude: string;
    longitude: string;
}

export interface CraftsmanStoreFormValues {
    name: string;
    description: string;
    support_phone: string;
    support_email: string;
    custom_order_policy: string;
    pickup_notes: string;
}

export interface CraftsmanShippingFormValues {
    shipping_enabled: boolean;
    pickup_enabled: boolean;
    local_shipping_fee: string;
    national_shipping_fee: string;
    free_shipping_threshold: string;
    estimated_shipping_days: string;
    shipping_notes: string;
}

export interface CraftsmanProfileSettingsPageProps extends SharedData {
    profile: {
        name: string;
        email: string;
        phone?: string | null;
        headline?: string | null;
        specialty?: string | null;
        experience_years?: number | null;
        bio?: string | null;
        address?: string | null;
        country_id?: number | null;
        governorate_id?: number | null;
        city_id?: number | null;
        portfolio_url?: string | null;
        whatsapp?: string | null;
        business_name?: string | null;
        latitude?: number | null;
        longitude?: number | null;
    };
    store: {
        name: string;
        is_verified: boolean;
    };
}

export interface CraftsmanStoreSettingsPageProps extends SharedData {
    store: {
        name: string;
        description: string;
        is_verified: boolean;
        support_phone: string;
        support_email: string;
        custom_order_policy: string;
        pickup_notes: string;
    };
}

export interface CraftsmanShippingSettingsPageProps extends SharedData {
    shipping: {
        shipping_enabled: boolean;
        pickup_enabled: boolean;
        local_shipping_fee: string;
        national_shipping_fee: string;
        free_shipping_threshold: string;
        estimated_shipping_days: string;
        shipping_notes: string;
    };
    store: {
        name: string;
    };
}
