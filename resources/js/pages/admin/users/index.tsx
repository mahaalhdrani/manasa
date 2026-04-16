import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { CirclePlus, Pencil, ShieldCheck, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';

interface UserRow {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
    roles: string[];
}

interface PaginatedUsers {
    data: UserRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface AdminUsersIndexProps {
    users?: UserRow[] | PaginatedUsers;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'لوحة التحكم', href: '/dashboard' },
    { title: 'المستخدمون', href: '/admin/users' },
];

const fallbackUsers: UserRow[] = [
    {
        id: 1,
        name: 'Platform Admin',
        email: 'admin@crafts.test',
        phone: '966500000001',
        is_active: true,
        roles: ['admin'],
    },
    {
        id: 2,
        name: 'Test User',
        email: 'test@example.com',
        phone: '966500000002',
        is_active: true,
        roles: ['customer'],
    },
];

function AdminUsersIndexPage({ users = fallbackUsers }: AdminUsersIndexProps) {
    const userRows = Array.isArray(users) ? users : users?.data ?? fallbackUsers;

    return (
        <>
            <Head title="Admin Users" />

            <section className="rounded-2xl border bg-card p-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">إدارة المستخدمين</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            إدارة الحسابات والأدوار وحالة التفعيل.
                        </p>
                    </div>

                    <Link
                        href="/admin/users/create"
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                    >
                        <CirclePlus className="size-4" />
                        مستخدم جديد
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-sm">
                        <thead className="border-b bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-3 py-2 text-right">المستخدم</th>
                                <th className="px-3 py-2 text-right">البريد</th>
                                <th className="px-3 py-2 text-right">الهاتف</th>
                                <th className="px-3 py-2 text-right">الحالة</th>
                                <th className="px-3 py-2 text-right">الدور</th>
                                <th className="px-3 py-2 text-right">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userRows.map((user) => (
                                <tr key={user.id} className="border-b">
                                    <td className="px-3 py-3">
                                        <div className="inline-flex items-center gap-2">
                                            <UserRound className="size-4 text-muted-foreground" />
                                            <span className="font-medium">{user.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 text-muted-foreground">
                                        {user.email}
                                    </td>
                                    <td className="px-3 py-3 text-muted-foreground">
                                        {user.phone ?? '—'}
                                    </td>
                                    <td className="px-3 py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}
                                        >
                                            {user.is_active ? 'نشط' : 'موقوف'}
                                        </span>
                                    </td>
                                    <td className="px-3 py-3">
                                        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-700">
                                            <ShieldCheck className="size-3.5" />
                                            {user.roles.join(', ')}
                                        </div>
                                    </td>
                                    <td className="px-3 py-3">
                                        <div className="inline-flex gap-2">
                                            <Link
                                                href={`/admin/users/${user.id}`}
                                                className="rounded-md border px-2 py-1 text-xs hover:bg-muted"
                                            >
                                                عرض
                                            </Link>
                                            <Link
                                                href={`/admin/users/${user.id}/edit`}
                                                className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                                            >
                                                <Pencil className="size-3.5" />
                                                تعديل
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}

AdminUsersIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminUsersIndexPage;
