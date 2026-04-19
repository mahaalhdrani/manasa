import AppLayout from "@/layouts/app-layout";
import {
    adminCraftsCreate,
    adminCraftsIndex,
    adminDashboard,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminCraftFormPageProps } from "@/types/models/admin-craft";
import { Head, usePage } from "@inertiajs/react";
import type { ReactNode } from "react";
import CraftForm from "./craft-form";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "الحرف", href: adminCraftsIndex() },
    { title: "حرفة جديدة", href: adminCraftsCreate() },
];

function AdminCraftsCreatePage() {
    const { parent_options, flash } = usePage<AdminCraftFormPageProps>().props;

    return (
        <>
            <Head title="حرفة جديدة" />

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

                <CraftForm
                    mode="create"
                    submitUrl={adminCraftsIndex()}
                    parentOptions={parent_options}
                />
            </div>
        </>
    );
}

AdminCraftsCreatePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminCraftsCreatePage;
