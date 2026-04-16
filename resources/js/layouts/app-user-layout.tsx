import AppLayoutTemplate from '@/layouts/app/app-header-layout';
import { type BreadcrumbItem } from '@/types';
import { type ReactNode } from 'react';
import { AppShell } from '@/components/app-shell';

interface AppUserLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default ({ children, breadcrumbs, ...props }: AppUserLayoutProps) => (
    <AppShell>
        {children}
    </AppShell>
);
