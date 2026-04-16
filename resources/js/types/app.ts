import type { SharedData } from '@/types';

export type AppearanceMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'ar' | 'en';
export type AppDirection =  'ltr' | 'rtl';

export interface AppSettings {
    theme: AppearanceMode;
    language: AppLanguage;
    direction: AppDirection;
    site_name?: string;
    site_tagline?: string;
    site_description?: string;
    site_logo?: string | null;
    phone_primary?: string;
    email_primary?: string;
    address?: string;
    footer_text?: string;
    twitter?: string;
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
    whatsapp?: string;
    languages_enabled?: string;
    language_switch_enabled?: boolean | '0' | '1';
}

export interface PageProps extends SharedData {
    appSettings?: Partial<AppSettings>;
    locale?: AppLanguage;
    currentLocale?: AppLanguage;
    availableLocales?: AppLanguage[];
    [key: string]: unknown;
}
