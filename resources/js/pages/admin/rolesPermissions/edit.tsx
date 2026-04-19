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
    adminRolesPermissionsUpdate,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminRolePermissionEditPageProps } from "@/types/models/admin-role-permission";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import { useEffect } from "react";

interface RolePermissionsForm {
    permissions: string[];
}

function AdminRolesPermissionsEditPage() {
    const { role, permission_groups, flash } =
        usePage<AdminRolePermissionEditPageProps>().props;
    const form = useForm<RolePermissionsForm>({
        permissions: role.selected_permissions,
    });

    useEffect(() => {
        form.setData("permissions", role.selected_permissions);
    }, [role.selected_permissions]);

    const togglePermission = (permissionName: string, checked: boolean) => {
        const current = new Set(form.data.permissions);

        if (checked) {
            current.add(permissionName);
        } else {
            current.delete(permissionName);
        }

        form.setData("permissions", Array.from(current));
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(adminRolesPermissionsUpdate(role.id));
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        {
            title: "الأدوار والصلاحيات",
            href: adminRolesPermissionsIndex(),
        },
        {
            title: role.label,
            href: adminRolesPermissionsEdit(role.id),
        },
    ];

    const page = (
        <>
            <Head title={`صلاحيات ${role.label}`} />

            <div className="space-y-6">
                {flash?.success ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {flash.success}
                    </div>
                ) : null}

                {flash?.error ? (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {flash.error}
                    </div>
                ) : null}

                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">
                                    المستخدمون المرتبطون: {role.users_count}
                                </Badge>
                                <Badge variant="outline">
                                    الصلاحيات المحددة:{" "}
                                    {form.data.permissions.length}
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                {role.label}
                            </h1>
                            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                                حدّث الصلاحيات المتاحة لهذا الدور. سيتم تطبيق
                                التغيير على جميع المستخدمين المرتبطين به.
                            </p>
                        </div>
                    </div>
                </section>

                <form onSubmit={submit} className="space-y-5">
                    {permission_groups.map((group) => (
                        <Card
                            key={group.key}
                            className="rounded-3xl border-border/70"
                        >
                            <CardHeader>
                                <CardTitle className="text-2xl">
                                    {group.label}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                {group.permissions.map((permission) => (
                                    <label
                                        key={permission.name}
                                        className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <input
                                            type="checkbox"
                                            className="mt-1 h-4 w-4 rounded border"
                                            checked={form.data.permissions.includes(
                                                permission.name,
                                            )}
                                            onChange={(event) =>
                                                togglePermission(
                                                    permission.name,
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                        <span className="space-y-1">
                                            <span className="block text-sm font-medium">
                                                {permission.label}
                                            </span>
                                            <span className="block text-sm text-muted-foreground">
                                                مستخدمة في{" "}
                                                {permission.roles_count} أدوار
                                            </span>
                                            <span
                                                className="block text-xs text-muted-foreground"
                                                dir="ltr"
                                            >
                                                {permission.name}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </CardContent>
                        </Card>
                    ))}

                    {form.errors.permissions ? (
                        <p className="text-sm text-destructive">
                            {form.errors.permissions}
                        </p>
                    ) : null}

                    <div className="flex flex-wrap gap-3">
                        <Button
                            type="submit"
                            size="lg"
                            disabled={form.processing}
                        >
                            حفظ الصلاحيات
                        </Button>
                        <Button variant="outline" size="lg" asChild>
                            <Link href={adminRolesPermissionsIndex()}>
                                عودة
                            </Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminRolesPermissionsEditPage.layout = (page: ReactNode) => page;

export default AdminRolesPermissionsEditPage;
