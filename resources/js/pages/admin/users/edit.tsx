import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

interface EditUserFormData {
    name: string;
    email: string;
    phone: string;
    role: 'admin' | 'craftsman' | 'customer';
    is_active: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'لوحة التحكم', href: '/dashboard' },
    { title: 'المستخدمون', href: '/admin/users' },
    { title: 'تعديل مستخدم', href: '/admin/users/1/edit' },
];

function AdminUsersEditPage() {
    const { data, setData, put, processing } = useForm<EditUserFormData>({
        name: 'Sample User',
        email: 'user@crafts.test',
        phone: '966500000033',
        role: 'craftsman',
        is_active: true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put('/admin/users/1');
    };

    return (
        <>
            <Head title="Edit User" />

            <section className="rounded-2xl border bg-card p-6">
                <h1 className="text-xl font-semibold">تعديل بيانات المستخدم</h1>

                <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
                    <label className="space-y-1.5">
                        <span className="text-sm font-medium">الاسم</span>
                        <input
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                        />
                    </label>

                    <label className="space-y-1.5">
                        <span className="text-sm font-medium">البريد</span>
                        <input
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                        />
                    </label>

                    <label className="space-y-1.5">
                        <span className="text-sm font-medium">الهاتف</span>
                        <input
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.phone}
                            onChange={(event) => setData('phone', event.target.value)}
                        />
                    </label>

                    <label className="space-y-1.5">
                        <span className="text-sm font-medium">الدور</span>
                        <select
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.role}
                            onChange={(event) =>
                                setData(
                                    'role',
                                    event.target.value as EditUserFormData['role']
                                )
                            }
                        >
                            <option value="customer">Customer</option>
                            <option value="craftsman">Craftsman</option>
                            <option value="admin">Admin</option>
                        </select>
                    </label>

                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(event) =>
                                setData('is_active', event.target.checked)
                            }
                        />
                        حساب نشط
                    </label>

                    <div className="md:col-span-2 flex flex-wrap gap-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-70"
                        >
                            تحديث
                        </button>
                        <Link
                            href="/admin/users"
                            className="rounded-xl border px-4 py-2 text-sm hover:bg-muted"
                        >
                            رجوع
                        </Link>
                    </div>
                </form>
            </section>
        </>
    );
}

AdminUsersEditPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminUsersEditPage;
