import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

interface UserFormData {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'admin' | 'craftsman' | 'customer';
    is_active: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'لوحة التحكم', href: '/dashboard' },
    { title: 'المستخدمون', href: '/admin/users' },
    { title: 'إضافة مستخدم', href: '/admin/users/create' },
];

function AdminUsersCreatePage() {
    const { data, setData, post, processing, errors } = useForm<UserFormData>({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'customer',
        is_active: true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/admin/users');
    };

    return (
        <>
            <Head title="Create User" />

            <section className="rounded-2xl border bg-card p-6">
                <h1 className="text-xl font-semibold">إضافة مستخدم جديد</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    أنشئ حساباً جديداً وحدد دوره مباشرة.
                </p>

                <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
                    <label className="space-y-1.5">
                        <span className="text-sm font-medium">الاسم</span>
                        <input
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                        />
                        {errors.name ? (
                            <span className="text-xs text-destructive">
                                {errors.name}
                            </span>
                        ) : null}
                    </label>

                    <label className="space-y-1.5">
                        <span className="text-sm font-medium">البريد</span>
                        <input
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                        />
                        {errors.email ? (
                            <span className="text-xs text-destructive">
                                {errors.email}
                            </span>
                        ) : null}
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
                        <span className="text-sm font-medium">كلمة المرور</span>
                        <input
                            type="password"
                            className="h-11 w-full rounded-lg border px-3 text-sm"
                            value={data.password}
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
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
                                    event.target.value as UserFormData['role']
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
                            حفظ المستخدم
                        </button>
                        <Link
                            href="/admin/users"
                            className="rounded-xl border px-4 py-2 text-sm hover:bg-muted"
                        >
                            إلغاء
                        </Link>
                    </div>
                </form>
            </section>
        </>
    );
}

AdminUsersCreatePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminUsersCreatePage;
