import AppLayout from "@/layouts/app-layout";
import { craftsmanServicesIndex, craftsmanServicesShow } from "@/routes";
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
    { title: "تعديل خدمة", href: "/craftsman/services/edit" },
];

function CraftsmanServicesEditPage() {
    const { service, crafts, price_type_options, flash } =
        usePage<ServiceFormPageProps>().props;
    const form = useForm<ServiceFormValues>(buildServiceFormValues(service));

    if (!service) {
        return null;
    }

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(craftsmanServicesShow(service.id));
    };

    return (
        <>
            <Head title={`تعديل ${service.title}`} />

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
                    title={`تعديل ${service.title}`}
                    description="حدّث وصف الخدمة أو تسعيرها أو مدة التنفيذ أو حالة الإتاحة، ثم احفظ التغييرات."
                    submitLabel="تحديث الخدمة"
                    crafts={crafts}
                    priceTypeOptions={price_type_options}
                    storeName={service.store.name}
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

CraftsmanServicesEditPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanServicesEditPage;
