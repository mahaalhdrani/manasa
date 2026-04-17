import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import GuestLayout from "@/layouts/guest-layout";
import { frontCustomerOrdersIndex } from "@/routes";
import type { CustomerOrderShowPageProps } from "@/types/models/customer-order";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    CalendarDays,
    CreditCard,
    MapPin,
    Package2,
    ReceiptText,
    ShoppingBag,
    Store,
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

function statusBadgeClass(status: string): string {
    switch (status) {
        case "completed":
            return "bg-emerald-100 text-emerald-700 hover:bg-emerald-100";
        case "cancelled":
            return "bg-rose-100 text-rose-700 hover:bg-rose-100";
        case "pending":
            return "bg-amber-100 text-amber-700 hover:bg-amber-100";
        default:
            return "bg-slate-100 text-slate-700 hover:bg-slate-100";
    }
}

function CustomerOrderShowPage() {
    const { order } = usePage<CustomerOrderShowPageProps>().props;

    return (
        <>
            <Head title={`الطلب #${order.id}`} />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="space-y-6">
                    <section className="rounded-3xl border bg-card p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-3">
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        className={statusBadgeClass(
                                            order.status,
                                        )}
                                    >
                                        {order.status_label}
                                    </Badge>
                                    <Badge variant="outline">
                                        {order.payment_method_label}
                                    </Badge>
                                </div>

                                <div>
                                    <h1 className="text-3xl font-semibold">
                                        الطلب #{order.id}
                                    </h1>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                                        لدى متجر{" "}
                                        <span className="font-medium text-foreground">
                                            {order.store.name ?? "غير معروف"}
                                        </span>
                                        ، وتم إنشاؤه في{" "}
                                        {formatDate(order.created_at)}.
                                    </p>
                                </div>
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

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Button variant="outline" asChild>
                                <Link href={frontCustomerOrdersIndex()}>
                                    <ArrowRight className="size-4" />
                                    العودة إلى طلباتي
                                </Link>
                            </Button>
                        </div>
                    </section>

                    <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
                        <div className="grid gap-5">
                            <Card className="rounded-3xl border-border/70">
                                <CardHeader>
                                    <CardTitle>عناصر الطلب</CardTitle>
                                    <CardDescription>
                                        المنتجات والخدمات التي أنشأت منها هذا
                                        الطلب.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4">
                                    {order.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="grid gap-4 rounded-2xl border bg-muted/20 p-4 md:grid-cols-[96px_1fr_auto]"
                                        >
                                            <div className="overflow-hidden rounded-2xl border bg-background">
                                                {item.image_url ? (
                                                    <img
                                                        src={item.image_url}
                                                        alt={item.title}
                                                        className="aspect-square h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex aspect-square items-center justify-center text-muted-foreground">
                                                        <Package2 className="size-5" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Badge variant="outline">
                                                    {item.item_type_label}
                                                </Badge>
                                                <h3 className="font-semibold">
                                                    {item.title}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    الكمية: {item.quantity} ×{" "}
                                                    {formatCurrency(item.price)}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-sm text-muted-foreground">
                                                    الإجمالي
                                                </p>
                                                <p className="text-lg font-semibold">
                                                    {formatCurrency(
                                                        item.line_total,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            <Card className="rounded-3xl border-border/70">
                                <CardHeader>
                                    <CardTitle>السجل الزمني للطلب</CardTitle>
                                    <CardDescription>
                                        آخر التحديثات التي أضيفت على هذا الطلب.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4">
                                    {order.status_logs.map((log) => (
                                        <div
                                            key={log.id}
                                            className="rounded-2xl border bg-muted/20 p-4"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <Badge
                                                    className={statusBadgeClass(
                                                        log.status,
                                                    )}
                                                >
                                                    {log.status_label}
                                                </Badge>
                                                <span className="text-sm text-muted-foreground">
                                                    {formatDate(log.created_at)}
                                                </span>
                                            </div>
                                            <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                                {log.notes ||
                                                    "لا توجد ملاحظة مضافة."}
                                            </p>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid gap-5">
                            <Card className="rounded-3xl border-border/70">
                                <CardHeader>
                                    <CardTitle>ملخص الطلب</CardTitle>
                                </CardHeader>
                                <CardContent className="grid gap-3 text-sm">
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <Store className="size-4" />
                                            المتجر
                                        </span>
                                        <span className="font-medium">
                                            {order.store.name || "غير متوفر"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <ShoppingBag className="size-4" />
                                            العناصر
                                        </span>
                                        <span className="font-medium">
                                            {order.items_count} عنصر /{" "}
                                            {order.total_quantity} وحدات
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <CalendarDays className="size-4" />
                                            الموعد المفضل
                                        </span>
                                        <span className="font-medium">
                                            {formatDate(order.scheduled_date)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <CreditCard className="size-4" />
                                            الدفع
                                        </span>
                                        <span className="font-medium">
                                            {order.payment_method_label}
                                        </span>
                                    </div>
                                    <div className="rounded-2xl border bg-muted/20 px-4 py-3">
                                        <p className="inline-flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="size-4" />
                                            العنوان
                                        </p>
                                        <p className="mt-2 font-medium leading-6">
                                            {order.location || "غير متوفر"}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <ReceiptText className="size-4" />
                                            المجموع الفرعي
                                        </span>
                                        <span className="font-medium">
                                            {formatCurrency(order.subtotal)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <ReceiptText className="size-4" />
                                            الشحن
                                        </span>
                                        <span className="font-medium">
                                            {formatCurrency(
                                                order.shipping_cost,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-amber-50 px-4 py-3">
                                        <span className="font-medium text-amber-800">
                                            الإجمالي
                                        </span>
                                        <span className="text-lg font-semibold text-amber-900">
                                            {formatCurrency(order.total_amount)}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

CustomerOrderShowPage.layout = (page: ReactNode) => (
    <GuestLayout>{page}</GuestLayout>
);

export default CustomerOrderShowPage;
