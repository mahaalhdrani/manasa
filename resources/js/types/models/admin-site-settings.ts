import type { SharedData } from "@/types";

export interface AdminGeneralSettings {
    site_name: string;
    site_tagline?: string | null;
    site_description?: string | null;
    site_logo?: string | null;
    phone_primary?: string | null;
    email_primary?: string | null;
    address?: string | null;
    footer_text?: string | null;
    twitter?: string | null;
    facebook?: string | null;
    instagram?: string | null;
    linkedin?: string | null;
    youtube?: string | null;
    whatsapp?: string | null;
}

export interface AdminPaymentSettings {
    payment_gateway_label: string;
    payment_gateway_enabled: boolean;
    cash_on_delivery_enabled: boolean;
    bank_transfer_enabled: boolean;
    bank_transfer_account_name?: string | null;
    bank_transfer_iban?: string | null;
    bank_transfer_instructions?: string | null;
}

export interface AdminNotificationSettings {
    admin_email_notifications_enabled: boolean;
    admin_sms_notifications_enabled: boolean;
    admin_order_alert_email?: string | null;
    admin_support_email?: string | null;
    admin_daily_report_enabled: boolean;
}

export interface AdminAppearanceSettings {
    theme: "light" | "dark" | "system";
    language: "ar" | "en";
    direction: "rtl" | "ltr";
    languages_enabled: Array<"ar" | "en">;
    language_switch_enabled: boolean;
}

export interface AdminGeneralSettingsPageProps extends SharedData {
    settings: AdminGeneralSettings;
}

export interface AdminPaymentSettingsPageProps extends SharedData {
    settings: AdminPaymentSettings;
}

export interface AdminNotificationSettingsPageProps extends SharedData {
    settings: AdminNotificationSettings;
}

export interface AdminAppearanceSettingsPageProps extends SharedData {
    settings: AdminAppearanceSettings;
    language_options: Array<{
        value: "ar" | "en";
        label: string;
    }>;
}
