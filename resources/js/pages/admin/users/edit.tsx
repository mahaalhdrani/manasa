import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminUsersEdit,
    adminUsersIndex,
    adminUsersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminUserFormPageProps } from "@/types/models/admin-user";
import { Head, usePage } from "@inertiajs/react";
import type { ReactNode } from "react";
import AdminUserForm from "./user-form";

function AdminUsersEditPage() {
    const { user, role_options } = usePage<AdminUserFormPageProps>().props;

    if (!user) {
        return null;
    }

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "المستخدمون", href: adminUsersIndex() },
        { title: user.name, href: adminUsersShow(user.id ?? 0) },
        { title: "تعديل", href: adminUsersEdit(user.id ?? 0) },
    ];

    const page = (
        <>
            <Head title={`تعديل ${user.name}`} />
            <AdminUserForm
                mode="edit"
                submitUrl={adminUsersShow(user.id ?? 0)}
                roleOptions={role_options}
                initialValues={user}
            />
        </>
    );

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminUsersEditPage.layout = (page: ReactNode) => page;

export default AdminUsersEditPage;
