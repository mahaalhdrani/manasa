import AppLayout from "@/layouts/app-layout";
import { craftsmanProductsIndex } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    ProductFormPageProps,
    ProductFormValues,
} from "@/types/models/product";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import ProductForm, { buildProductFormValues } from "./product-form";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "منتجات الحرفي", href: craftsmanProductsIndex() },
    { title: "إضافة منتج", href: "/craftsman/products/create" },
];

function CraftsmanProductsCreatePage() {
    const { crafts, store_name, flash } = usePage<ProductFormPageProps>().props;
    const form = useForm<ProductFormValues>(buildProductFormValues());

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.submit("post", craftsmanProductsIndex(), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="إضافة منتج" />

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

                <ProductForm
                    title="إضافة منتج جديد"
                    description="أدخل تفاصيل المنتج ليظهر ضمن منتجات متجرك، ويمكنك دائماً تعديل البيانات لاحقاً."
                    submitLabel="حفظ المنتج"
                    crafts={crafts}
                    storeName={store_name}
                    currentImages={[]}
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

CraftsmanProductsCreatePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanProductsCreatePage;
