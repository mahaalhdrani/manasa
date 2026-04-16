import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

function CraftsmanDashboardPage() {
    return (
        <>
            <Head title="Craftsman Dashboard" />
            <section className="rounded-2xl border bg-card p-6">
                <h1 className="text-2xl font-semibold">لوحة الحرفي</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    تابع المنتجات، الطلبات الجديدة، وتقييم العملاء.
                </p>
            </section>
        </>
    );
}

CraftsmanDashboardPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[{ title: 'لوحة الحرفي', href: '/craftsman/dashboard' }]}
    >
        {page}
    </AppLayout>
);

export default CraftsmanDashboardPage;
