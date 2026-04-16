import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    craftsmanProductsEdit,
    craftsmanProductsIndex,
    craftsmanProductsShow,
    craftsmanProductsToggleAvailability,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { ProductShowPageProps } from "@/types/models/product";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    Boxes,
    CalendarDays,
    Clock3,
    ImageIcon,
    PackageCheck,
    PackageX,
    PencilLine,
    Store,
    Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "منتجات الحرفي", href: craftsmanProductsIndex() },
    { title: "تفاصيل المنتج", href: "/craftsman/products/show" },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function formatDate(value?: string | null): string {
    if (!value) {
        return "غير متوفر";
    }

    return dateFormatter.format(new Date(value));
}

function CraftsmanProductsShowPage() {
    const { product, flash } = usePage<ProductShowPageProps>().props;
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(
        product.images.find((image) => image.is_primary)?.url ??
            product.images[0]?.url ??
            null,
    );

    useEffect(() => {
        setActiveImageUrl(
            product.images.find((image) => image.is_primary)?.url ??
                product.images[0]?.url ??
                null,
        );
    }, [product]);

    const toggleAvailability = () => {
        router.patch(
            craftsmanProductsToggleAvailability(product.id),
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const deleteProduct = () => {
        const confirmed = window.confirm(
            `هل تريد حذف المنتج "${product.title}"؟`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(craftsmanProductsShow(product.id));
    };

    return (
        <>
            <Head title={product.title} />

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
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        product.is_active
                                            ? "default"
                                            : "secondary"
                                    }
                                >
                                    {product.is_active ? "مفعل" : "متوقف"}
                                </Badge>
                                {product.stock === 0 ? (
                                    <Badge variant="destructive">
                                        نفد المخزون
                                    </Badge>
                                ) : null}
                                <Badge variant="outline">
                                    {product.craft.name ?? "بدون تصنيف"}
                                </Badge>
                            </div>

                            <div>
                                <h1 className="text-3xl font-semibold">
                                    {product.title}
                                </h1>
                                <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
                                    {product.description ||
                                        "لا يوجد وصف مضاف لهذا المنتج بعد."}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">
                                السعر الحالي
                            </p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatCurrency(product.price)}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button asChild>
                            <Link href={craftsmanProductsEdit(product.id)}>
                                <PencilLine className="size-4" />
                                تعديل المنتج
                            </Link>
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={toggleAvailability}
                        >
                            {product.is_active ? (
                                <PackageX className="size-4" />
                            ) : (
                                <PackageCheck className="size-4" />
                            )}
                            {product.is_active
                                ? "إيقاف المنتج"
                                : "تفعيل المنتج"}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteProduct}
                        >
                            <Trash2 className="size-4" />
                            حذف المنتج
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={craftsmanProductsIndex()}>
                                <ArrowLeft className="size-4" />
                                العودة للمنتجات
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
                    <div className="grid gap-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>معرض الصور</CardTitle>
                                <CardDescription>
                                    الصور التي ستظهر للعميل عند استعراض المنتج.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="overflow-hidden rounded-3xl border bg-muted">
                                    {activeImageUrl ? (
                                        <div className="aspect-[4/3] overflow-hidden">
                                            <img
                                                src={activeImageUrl}
                                                alt={product.title}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-amber-100 via-background to-slate-100 text-sm text-muted-foreground">
                                            <span className="inline-flex items-center gap-2">
                                                <ImageIcon className="size-4" />
                                                لا توجد صور للمنتج بعد
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {product.images.length > 0 ? (
                                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                        {product.images.map((image) => (
                                            <button
                                                key={image.id}
                                                type="button"
                                                onClick={() =>
                                                    setActiveImageUrl(
                                                        image.url,
                                                    )
                                                }
                                                className={`overflow-hidden rounded-2xl border text-right transition ${activeImageUrl === image.url ? "border-amber-500 ring-2 ring-amber-200" : "hover:border-amber-300"}`}
                                            >
                                                <div className="aspect-[4/3] overflow-hidden bg-muted">
                                                    <img
                                                        src={image.url}
                                                        alt={product.title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                                                    <span className="text-muted-foreground">
                                                        صورة المنتج
                                                    </span>
                                                    {image.is_primary ? (
                                                        <Badge>
                                                            الرئيسية
                                                        </Badge>
                                                    ) : null}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>مواصفات المنتج</CardTitle>
                                <CardDescription>
                                    الخصائص التفصيلية التي يراها العميل قبل
                                    الطلب.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {product.attributes.length > 0 ? (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {product.attributes.map((attribute) => (
                                            <div
                                                key={`${attribute.name}-${attribute.value}`}
                                                className="rounded-2xl border bg-muted/20 px-4 py-3"
                                            >
                                                <p className="text-sm text-muted-foreground">
                                                    {attribute.name}
                                                </p>
                                                <p className="mt-1 font-medium">
                                                    {attribute.value}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                        لا توجد مواصفات مضافة لهذا المنتج حتى
                                        الآن.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>بيانات التشغيل</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <Boxes className="size-4" />
                                        المخزون
                                    </span>
                                    <span className="font-medium">
                                        {product.stock}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <Clock3 className="size-4" />
                                        مدة التجهيز
                                    </span>
                                    <span className="font-medium">
                                        {product.preparation_days} يوم
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        أضيف بتاريخ
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(product.created_at)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        آخر تحديث
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(product.updated_at)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>المتجر المرتبط</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div className="flex items-start gap-3 rounded-2xl border bg-muted/20 px-4 py-4">
                                    <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                        <Store className="size-5" />
                                    </div>
                                    <div>
                                        <p className="font-medium">
                                            {product.store.name}
                                        </p>
                                        <p className="mt-1 leading-6 text-muted-foreground">
                                            {product.store.description ||
                                                "لا يوجد وصف محفوظ للمتجر."}
                                        </p>
                                        <p className="mt-2 text-xs text-muted-foreground">
                                            حالة التوثيق:{" "}
                                            {product.store.is_verified
                                                ? "موثق"
                                                : "غير موثق"}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </div>
        </>
    );
}

CraftsmanProductsShowPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanProductsShowPage;
