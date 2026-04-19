import AppLayout from "@/layouts/app-layout";
import { adminDashboard, adminUsersCreate, adminUsersIndex } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminUserFormPageProps } from "@/types/models/admin-user";
import { Head, usePage } from "@inertiajs/react";
import type { ReactNode } from "react";
import AdminUserForm from "./user-form";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "المستخدمون", href: adminUsersIndex() },
    { title: "إضافة مستخدم", href: adminUsersCreate() },
];

function AdminUsersCreatePage() {
    const { role_options } = usePage<AdminUserFormPageProps>().props;

    return (
        <>
            <Head title="إضافة مستخدم" />
            <AdminUserForm
                mode="create"
                submitUrl={adminUsersIndex()}
                roleOptions={role_options}
            />
        </>
    );
}

AdminUsersCreatePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminUsersCreatePage;
