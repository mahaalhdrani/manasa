import type { LucideIcon } from "lucide-react";

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavItem {
    title: string;
    href: string | { url: string };
    icon: LucideIcon | null;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    avatar?: string | null;
    roles?: string[];
    permissions?: string[];
}

export type User = AuthUser;

export interface SharedData {
    name: string;
    quote?: {
        message: string;
        author: string;
    } | null;
    auth?: {
        user: AuthUser | null;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    ziggy?: {
        location: string;
        [key: string]: unknown;
    };
    locale?: string;
    currentLocale?: string;
    availableLocales?: string[];
    cartCount?: number;
    lang?: Record<string, unknown>;
    [key: string]: unknown;
}
