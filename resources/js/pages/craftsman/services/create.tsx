import AppLayout from "@/layouts/app-layout";
import { craftsmanServicesIndex } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    ServiceFormPageProps,
    ServiceFormValues,
} from "@/types/models/service";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import ServiceForm, { buildServiceFormValues } from "./service-form";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "خدمات الحرفي", href: craftsmanServicesIndex() },
    { title: "إضافة خدمة", href: "/craftsman/services/create" },
];

function CraftsmanServicesCreatePage() {
    const { crafts, price_type_options, store_name, flash } =
        usePage<ServiceFormPageProps>().props;
    const form = useForm<ServiceFormValues>(buildServiceFormValues());

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(craftsmanServicesIndex());
    };

    return (
        <>
            <Head title="إضافة خدمة" />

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

                <ServiceForm
                    title="إضافة خدمة جديدة"
                    description="عرّف الخدمة التي تقدمها، حدّد طريقة التسعير، واختر مدة التنفيذ التقريبية ليعرف العميل ما الذي يمكنه توقعه."
                    submitLabel="حفظ الخدمة"
                    crafts={crafts}
                    priceTypeOptions={price_type_options}
                    storeName={store_name}
                    data={form.data}
                    errors={form.errors}
                    processing={form.processing}
                    onSubmit={submit}
                    setData={form.setData}
                />
            </div>
        </>
    );
}

CraftsmanServicesCreatePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanServicesCreatePage;
