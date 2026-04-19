import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminRolesPermissionsEdit,
    adminRolesPermissionsIndex,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminRolesPermissionsIndexPageProps } from "@/types/models/admin-role-permission";
import { Head, Link, usePage } from "@inertiajs/react";
import { KeyRound, ShieldCheck, Users } from "lucide-react";
import type { ReactNode } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    {
        title: "الأدوار والصلاحيات",
        href: adminRolesPermissionsIndex(),
    },
];

function AdminRolesPermissionsIndexPage() {
    const { roles, summary, permission_groups, flash } =
        usePage<AdminRolesPermissionsIndexPageProps>().props;

    const summaryCards = [
        {
            label: "الأدوار",
            value: summary.roles_count,
            icon: ShieldCheck,
        },
        {
            label: "الصلاحيات",
            value: summary.permissions_count,
            icon: KeyRound,
        },
        {
            label: "إجمالي الربط",
            value: summary.assignments_count,
            icon: Users,
        },
    ];

    return (
        <>
            <Head title="الأدوار والصلاحيات" />

            <div className="space-y-6">
                {flash?.success ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {flash.success}
                    </div>
                ) : null}

                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">
                            الأدوار والصلاحيات
                        </h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            راقب الأدوار الافتراضية في المنصة وعدد المستخدمين
                            المرتبطين بكل دور، ثم حدّث صلاحيات كل دور حسب سياسة
                            الوصول المطلوبة.
                        </p>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                        {summaryCards.map((item) => (
                            <Card
                                key={item.label}
                                className="rounded-2xl border-border/70"
                            >
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                        <item.icon className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">
                                            {item.value}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.label}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">الأدوار</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {roles.map((role) => (
                                <div
                                    key={role.id}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="space-y-2">
                                            <p className="font-semibold">
                                                {role.label}
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                <Badge variant="outline">
                                                    المستخدمون:{" "}
                                                    {role.users_count}
                                                </Badge>
                                                <Badge variant="outline">
                                                    الصلاحيات:{" "}
                                                    {role.permissions_count}
                                                </Badge>
                                            </div>
                                        </div>

                                        <Button variant="outline" asChild>
                                            <Link
                                                href={adminRolesPermissionsEdit(
                                                    role.id,
                                                )}
                                            >
                                                إدارة الصلاحيات
                                            </Link>
                                        </Button>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {role.permissions_preview.length > 0 ? (
                                            role.permissions_preview.map(
                                                (permission) => (
                                                    <Badge
                                                        key={`${role.id}-${permission}`}
                                                        variant="secondary"
                                                    >
                                                        {permission}
                                                    </Badge>
                                                ),
                                            )
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                لا توجد صلاحيات مرتبطة بهذا
                                                الدور.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                مجموعات الصلاحيات
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {permission_groups.map((group) => (
                                <div
                                    key={group.key}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <p className="font-semibold">
                                        {group.label}
                                    </p>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {group.permissions_count} صلاحية
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}

AdminRolesPermissionsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminRolesPermissionsIndexPage;
