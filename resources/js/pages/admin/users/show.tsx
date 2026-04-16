import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'لوحة التحكم', href: '/dashboard' },
    { title: 'المستخدمون', href: '/admin/users' },
    { title: 'عرض المستخدم', href: '/admin/users/1' },
];

function AdminUsersShowPage() {
    const user = {
        id: 1,
        name: 'Platform Admin',
        email: 'admin@crafts.test',
        phone: '966500000001',
        roles: ['admin'],
        is_active: true,
    };

    return (
        <>
            <Head title="User Details" />

            <section className="rounded-2xl border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-xl font-semibold">{user.name}</h1>
                    <span
                        className={`rounded-full px-2.5 py-1 text-xs ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}
                    >
                        {user.is_active ? 'نشط' : 'موقوف'}
                    </span>
                </div>

                <div className="mt-6 grid gap-3 text-sm">
                    <p className="inline-flex items-center gap-2 text-muted-foreground">
                        <Mail className="size-4" />
                        {user.email}
                    </p>
                    <p className="inline-flex items-center gap-2 text-muted-foreground">
                        <Phone className="size-4" />
                        {user.phone}
                    </p>
                    <p className="inline-flex items-center gap-2 text-muted-foreground">
                        <ShieldCheck className="size-4" />
                        {user.roles.join(', ')}
                    </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                    <Link
                        href="/admin/users/1/edit"
                        className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                    >
                        تعديل
                    </Link>
                    <Link
                        href="/admin/users"
                        className="rounded-xl border px-4 py-2 text-sm hover:bg-muted"
                    >
                        رجوع للقائمة
                    </Link>
                </div>
            </section>
        </>
    );
}

AdminUsersShowPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminUsersShowPage;
