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
    adminOrdersIndex,
    adminOrdersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminOrderShowPageProps } from "@/types/models/admin-order";
import { Head, usePage } from "@inertiajs/react";
import { Clock3, MapPin, ShoppingBag, Truck } from "lucide-react";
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

function AdminOrdersShowPage() {
    const { order } = usePage<AdminOrderShowPageProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "الطلبات", href: adminOrdersIndex() },
        { title: `#${order.id}`, href: adminOrdersShow(order.id) },
    ];

    const page = (
        <>
            <Head title={`الطلب #${order.id}`} />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">
                                    {order.status_label}
                                </Badge>
                                <Badge variant="outline">
                                    {order.payment_method_label}
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                الطلب #{order.id}
                            </h1>
                            <p className="text-sm leading-6 text-muted-foreground">
                                {formatDate(order.created_at)}
                            </p>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">
                                إجمالي الطلب
                            </p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatCurrency(order.total_amount)}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                معلومات الطلب
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    العميل
                                </p>
                                <p className="mt-2 font-medium">
                                    {order.buyer.name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {order.buyer.email || "لا يوجد بريد"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    المتجر
                                </p>
                                <p className="mt-2 font-medium">
                                    {order.store.name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {order.store.owner_name}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                    <MapPin className="size-4" />
                                    موقع التسليم
                                </p>
                                <p className="mt-2 leading-7">
                                    {order.location || "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                    <Clock3 className="size-4" />
                                    الموعد المجدول
                                </p>
                                <p className="mt-2 font-medium">
                                    {formatDate(order.scheduled_date)}
                                </p>
                            </div>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        المجموع الفرعي
                                    </p>
                                    <p className="mt-2 font-semibold">
                                        {formatCurrency(order.subtotal)}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        الشحن
                                    </p>
                                    <p className="mt-2 font-semibold">
                                        {formatCurrency(order.shipping_cost)}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        الإجمالي
                                    </p>
                                    <p className="mt-2 font-semibold">
                                        {formatCurrency(order.total_amount)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                عناصر الطلب
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-2xl border bg-muted/20 p-4"
                                >
                                    <div className="flex flex-wrap gap-4">
                                        {item.image_url ? (
                                            <img
                                                src={item.image_url}
                                                alt={item.title}
                                                className="h-24 w-24 rounded-2xl object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
                                                <ShoppingBag className="size-5" />
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex flex-wrap gap-2">
                                                <Badge variant="outline">
                                                    {item.item_type_label}
                                                </Badge>
                                                {item.craft_name ? (
                                                    <Badge variant="outline">
                                                        {item.craft_name}
                                                    </Badge>
                                                ) : null}
                                            </div>
                                            <p className="font-semibold">
                                                {item.title}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                الكمية: {item.quantity}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                السعر:{" "}
                                                {formatCurrency(item.price)}
                                            </p>
                                            <p className="font-medium">
                                                الإجمالي:{" "}
                                                {formatCurrency(
                                                    item.line_total,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-5 xl:grid-cols-2">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                سجل الحالة
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {order.status_logs.length > 0 ? (
                                order.status_logs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold">
                                                    {log.status_label}
                                                </p>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {formatDate(log.created_at)}
                                                </p>
                                            </div>
                                            <Truck className="size-5 text-amber-600" />
                                        </div>
                                        {log.notes ? (
                                            <p className="mt-3 text-sm leading-7">
                                                {log.notes}
                                            </p>
                                        ) : null}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    لا يوجد سجل حالات بعد.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                التقييمات المرتبطة
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {order.reviews.length > 0 ? (
                                order.reviews.map((review) => (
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
                                                    {review.item_title}
                                                </p>
                                            </div>
                                            <Badge variant="secondary">
                                                {review.rating}/5
                                            </Badge>
                                        </div>
                                        <p className="mt-4 leading-7">
                                            {review.comment}
                                        </p>
                                        {review.reply ? (
                                            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                                                {review.reply}
                                            </div>
                                        ) : null}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    لا توجد تقييمات مرتبطة بهذا الطلب.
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

AdminOrdersShowPage.layout = (page: ReactNode) => page;

export default AdminOrdersShowPage;
