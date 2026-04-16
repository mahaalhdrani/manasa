import AppLayout from "@/layouts/app-layout";
import { craftsmanProductsIndex, craftsmanProductsShow } from "@/routes";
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
    { title: "تعديل منتج", href: "/craftsman/products/edit" },
];

function CraftsmanProductsEditPage() {
    const { product, crafts, flash } = usePage<ProductFormPageProps>().props;
    const form = useForm<ProductFormValues>(buildProductFormValues(product));

    if (!product) {
        return null;
    }

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.submit("put", craftsmanProductsShow(product.id), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title={`تعديل ${product.title}`} />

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
                    title={`تعديل ${product.title}`}
                    description="حدّث السعر أو المخزون أو المواصفات أو حالة الإتاحة، ثم احفظ التغييرات."
                    submitLabel="تحديث المنتج"
                    crafts={crafts}
                    storeName={product.store.name}
                    currentImages={product.images}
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

CraftsmanProductsEditPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanProductsEditPage;
