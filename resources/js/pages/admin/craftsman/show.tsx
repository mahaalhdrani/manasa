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
    adminCraftsmenIndex,
    adminCraftsmenShow,
    adminDashboard,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminCraftsmanShowPageProps } from "@/types/models/admin-craftsman";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    CircleDollarSign,
    Package,
    ShoppingCart,
    Star,
    Wrench,
} from "lucide-react";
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

function AdminCraftsmanShowPage() {
    const { craftsman } = usePage<AdminCraftsmanShowPageProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "الحرفيون", href: adminCraftsmenIndex() },
        { title: craftsman.name, href: adminCraftsmenShow(craftsman.id) },
    ];

    const page = (
        <>
            <Head title={craftsman.name} />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        craftsman.is_active
                                            ? "default"
                                            : "destructive"
                                    }
                                >
                                    {craftsman.is_active ? "نشط" : "موقوف"}
                                </Badge>
                                {craftsman.store?.is_verified ? (
                                    <Badge variant="secondary">
                                        متجر موثق
                                    </Badge>
                                ) : null}
                            </div>
                            <div>
                                <h1 className="text-3xl font-semibold">
                                    {craftsman.name}
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {craftsman.profile.headline ||
                                        "بدون مسمى مهني"}{" "}
                                    {craftsman.profile.specialty
                                        ? `• ${craftsman.profile.specialty}`
                                        : ""}
                                </p>
                            </div>
                        </div>

                        <Button variant="outline" asChild>
                            <Link href={adminCraftsmenIndex()}>
                                رجوع إلى القائمة
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                الملف المهني
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    البريد
                                </p>
                                <p className="mt-2 font-medium">
                                    {craftsman.email}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    الهاتف
                                </p>
                                <p className="mt-2 font-medium">
                                    {craftsman.phone || "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    العنوان
                                </p>
                                <p className="mt-2 font-medium">
                                    {craftsman.profile.address ||
                                        "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    سنوات الخبرة
                                </p>
                                <p className="mt-2 font-medium">
                                    {craftsman.profile.experience_years ??
                                        "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4 md:col-span-2">
                                <p className="text-sm text-muted-foreground">
                                    النبذة
                                </p>
                                <p className="mt-2 leading-7">
                                    {craftsman.profile.bio ||
                                        "لا توجد نبذة تعريفية حتى الآن."}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                ملخص المتجر
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                المؤشرات الأساسية الخاصة بالنشاط داخل المتجر.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {craftsman.store ? (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        <Badge
                                            variant={
                                                craftsman.store.is_verified
                                                    ? "default"
                                                    : "outline"
                                            }
                                        >
                                            {craftsman.store.is_verified
                                                ? "موثق"
                                                : "غير موثق"}
                                        </Badge>
                                        {craftsman.store.active_subscription ? (
                                            <Badge variant="secondary">
                                                {
                                                    craftsman.store
                                                        .active_subscription
                                                        .package_label
                                                }
                                            </Badge>
                                        ) : null}
                                    </div>

                                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                        <p className="font-semibold">
                                            {craftsman.store.name}
                                        </p>
                                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                            {craftsman.store.description ||
                                                "لا يوجد وصف للمتجر."}
                                        </p>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <Package className="size-4" />
                                                المنتجات
                                            </p>
                                            <p className="mt-2 text-2xl font-semibold">
                                                {craftsman.store.products_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <Wrench className="size-4" />
                                                الخدمات
                                            </p>
                                            <p className="mt-2 text-2xl font-semibold">
                                                {craftsman.store.services_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <ShoppingCart className="size-4" />
                                                الطلبات
                                            </p>
                                            <p className="mt-2 text-2xl font-semibold">
                                                {craftsman.store.orders_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <CircleDollarSign className="size-4" />
                                                الإيراد
                                            </p>
                                            <p className="mt-2 text-2xl font-semibold">
                                                {formatCurrency(
                                                    craftsman.store.total_revenue,
                                                )}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <Star className="size-4" />
                                                التقييمات
                                            </p>
                                            <p className="mt-2 text-2xl font-semibold">
                                                {craftsman.store.reviews_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                <BadgeCheck className="size-4" />
                                                متوسط التقييم
                                            </p>
                                            <p className="mt-2 text-2xl font-semibold">
                                                {craftsman.store.average_rating.toFixed(
                                                    1,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا يوجد متجر مرتبط بهذا الحساب حاليًا.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                {craftsman.store ? (
                    <section className="grid gap-5 xl:grid-cols-3">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>أحدث المنتجات</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {craftsman.store.recent_products.length > 0 ? (
                                    craftsman.store.recent_products.map(
                                        (product) => (
                                            <div
                                                key={product.id}
                                                className="rounded-2xl border bg-muted/20 px-4 py-4"
                                            >
                                                <p className="font-semibold">
                                                    {product.title}
                                                </p>
                                                <p className="mt-2 text-sm text-muted-foreground">
                                                    {product.craft_name ||
                                                        "بدون تصنيف"}
                                                </p>
                                                <p className="mt-2 text-sm">
                                                    {formatCurrency(
                                                        product.price,
                                                    )}
                                                </p>
                                            </div>
                                        ),
                                    )
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        لا توجد منتجات.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>أحدث الخدمات</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {craftsman.store.recent_services.length > 0 ? (
                                    craftsman.store.recent_services.map(
                                        (service) => (
                                            <div
                                                key={service.id}
                                                className="rounded-2xl border bg-muted/20 px-4 py-4"
                                            >
                                                <p className="font-semibold">
                                                    {service.title}
                                                </p>
                                                <p className="mt-2 text-sm text-muted-foreground">
                                                    {service.craft_name ||
                                                        "بدون تصنيف"}
                                                </p>
                                                <p className="mt-2 text-sm">
                                                    {formatCurrency(
                                                        service.base_price,
                                                    )}{" "}
                                                    • {service.price_type_label}
                                                </p>
                                            </div>
                                        ),
                                    )
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        لا توجد خدمات.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>أحدث الطلبات</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {craftsman.store.recent_orders.length > 0 ? (
                                    craftsman.store.recent_orders.map(
                                        (order) => (
                                            <div
                                                key={order.id}
                                                className="rounded-2xl border bg-muted/20 px-4 py-4"
                                            >
                                                <p className="font-semibold">
                                                    الطلب #{order.id}
                                                </p>
                                                <p className="mt-2 text-sm text-muted-foreground">
                                                    {order.buyer_name}
                                                </p>
                                                <p className="mt-2 text-sm">
                                                    {order.status_label} •{" "}
                                                    {formatCurrency(
                                                        order.total_amount,
                                                    )}
                                                </p>
                                                <p className="mt-2 text-xs text-muted-foreground">
                                                    {formatDate(
                                                        order.created_at,
                                                    )}
                                                </p>
                                            </div>
                                        ),
                                    )
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        لا توجد طلبات.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </section>
                ) : null}
            </div>
        </>
    );

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminCraftsmanShowPage.layout = (page: ReactNode) => page;

export default AdminCraftsmanShowPage;
