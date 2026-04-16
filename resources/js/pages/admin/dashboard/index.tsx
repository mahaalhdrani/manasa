import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

function AdminDashboardPage() {
    return (
        <>
            <Head title="Admin Dashboard" />
            <section className="rounded-2xl border bg-card p-6">
                <h1 className="text-2xl font-semibold">لوحة المدير</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    مركز متابعة المستخدمين والصلاحيات وحالة المنصة.
                </p>
            </section>
        </>
    );
}

AdminDashboardPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'لوحة المدير', href: '/admin/dashboard' }]}>
        {page}
    </AppLayout>
);

export default AdminDashboardPage;
