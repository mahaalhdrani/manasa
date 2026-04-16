'use client';

import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import useThemeSync from '@/hooks/use-theme-sync'; // أو useAppearance إذا دمجت النظامين
import { type BreadcrumbItem } from '@/types';
import type { PageProps } from '@/types/app';
import { usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

interface GuestLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default function GuestLayout({
    children,
    breadcrumbs,
}: GuestLayoutProps) {
    const { appSettings } = usePage<PageProps>().props;

    // ✅ تطبيق الثيم بمجرد تحميل الصفحة أو تحديث الإعدادات
    useThemeSync(appSettings);

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
            <Header />

            <main className="min-h-[70vh]">
                <div className="mx-auto max-w-7xl py-10">{children}</div>
            </main>

            <Footer />
        </div>
    );
}
