import AppLayout from "@/layouts/app-layout";
import {
    adminCraftsEdit,
    adminCraftsIndex,
    adminDashboard,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminCraftFormPageProps } from "@/types/models/admin-craft";
import { Head, usePage } from "@inertiajs/react";
import type { ReactNode } from "react";
import CraftForm from "./craft-form";

function AdminCraftsEditPage() {
    const { craft, parent_options, flash } =
        usePage<AdminCraftFormPageProps>().props;

    if (!craft) {
        return null;
    }

    const page = (
        <>
            <Head title={`تعديل ${craft.name}`} />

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
                    mode="edit"
                    submitUrl={adminCraftsEdit(craft.id ?? "")}
                    initialValues={craft}
                    parentOptions={parent_options}
                />
            </div>
        </>
    );

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "الحرف", href: adminCraftsIndex() },
        { title: craft.name, href: adminCraftsEdit(craft.id ?? "") },
    ];

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminCraftsEditPage.layout = (page: ReactNode) => page;

export default AdminCraftsEditPage;
