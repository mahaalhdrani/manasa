import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminProductsIndex,
    adminProductsShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminProductShowPageProps } from "@/types/models/admin-product";
import { Head, usePage } from "@inertiajs/react";
import { Star } from "lucide-react";
import type { ReactNode } from "react";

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

function AdminProductsShowPage() {
    const { product } = usePage<AdminProductShowPageProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "المنتجات", href: adminProductsIndex() },
        { title: product.title, href: adminProductsShow(product.id) },
    ];

    const page = (
        <>
            <Head title={product.title} />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        product.is_active
                                            ? "default"
                                            : "destructive"
                                    }
                                >
                                    {product.is_active ? "نشط" : "موقوف"}
                                </Badge>
                                <Badge variant="outline">
                                    {product.craft.name}
                                </Badge>
                                <Badge variant="outline">
                                    المخزون: {product.stock}
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                {product.title}
                            </h1>
                            <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                                {product.description}
                            </p>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">السعر</p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatCurrency(product.price)}
                            </p>
                            <p className="mt-1 text-sm text-amber-800/80">
                                التجهيز خلال {product.preparation_days} يوم
                            </p>
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">الصور</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {product.images.length > 0 ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {product.images.map((image) => (
                                        <div
                                            key={image.id}
                                            className="overflow-hidden rounded-3xl border"
                                        >
                                            <img
                                                src={image.url}
                                                alt={product.title}
                                                className="aspect-[4/3] w-full object-cover"
                                            />
                                            <div className="border-t bg-muted/20 px-4 py-3">
                                                <Badge
                                                    variant={
                                                        image.is_primary
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                >
                                                    {image.is_primary
                                                        ? "الصورة الرئيسية"
                                                        : "صورة إضافية"}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد صور لهذا المنتج.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                معلومات المتجر
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="font-semibold">
                                    {product.store.name}
                                </p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {product.store.description ||
                                        "لا يوجد وصف للمتجر."}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    المالك
                                </p>
                                <p className="mt-2 font-medium">
                                    {product.store.owner_name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {product.store.owner_email ||
                                        "لا يوجد بريد"}
                                </p>
                            </div>
                            <Badge
                                variant={
                                    product.store.is_verified
                                        ? "default"
                                        : "outline"
                                }
                            >
                                {product.store.is_verified
                                    ? "متجر موثق"
                                    : "متجر غير موثق"}
                            </Badge>
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                المواصفات
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                            {product.attributes.length > 0 ? (
                                product.attributes.map((attribute, index) => (
                                    <div
                                        key={`${attribute.name}-${index}`}
                                        className="rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <p className="text-sm text-muted-foreground">
                                            {attribute.name || "بدون اسم"}
                                        </p>
                                        <p className="mt-2 font-medium">
                                            {attribute.value || "غير متوفر"}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    لا توجد مواصفات إضافية.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                التقييمات
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">
                                    عدد التقييمات:{" "}
                                    {product.reviews_summary.count}
                                </Badge>
                                <Badge variant="outline">
                                    المتوسط:{" "}
                                    {product.reviews_summary.average_rating.toFixed(
                                        1,
                                    )}
                                </Badge>
                            </div>

                            {product.reviews.length > 0 ? (
                                <div className="grid gap-4">
                                    {product.reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="rounded-2xl border bg-muted/20 px-4 py-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <p className="font-semibold">
                                                        {review.reviewer_name}
                                                    </p>
                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        {formatDate(
                                                            review.created_at,
                                                        )}
                                                    </p>
                                                </div>
                                                <Badge variant="secondary">
                                                    <Star className="size-4 fill-amber-400 text-amber-400" />
                                                    {review.rating}/5
                                                </Badge>
                                            </div>
                                            <p className="mt-4 leading-7">
                                                {review.comment}
                                            </p>
                                            {review.reply ? (
                                                <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-7 text-emerald-800">
                                                    {review.reply}
                                                </div>
                                            ) : null}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    لا توجد تقييمات بعد.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminProductsShowPage.layout = (page: ReactNode) => page;

export default AdminProductsShowPage;
