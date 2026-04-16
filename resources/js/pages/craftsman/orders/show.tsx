import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import AppLayout from "@/layouts/app-layout";
import { craftsmanOrdersIndex, craftsmanOrdersUpdateStatus } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    OrderShowPageProps,
    OrderStatus,
    OrderStatusUpdateValues,
} from "@/types/models/order";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarDays,
    CircleDollarSign,
    Clock3,
    MapPin,
    Package2,
    Phone,
    ReceiptText,
    ShoppingCart,
    Store,
    UserRound,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "طلبات الحرفي", href: craftsmanOrdersIndex() },
    { title: "تفاصيل الطلب", href: "/craftsman/orders/show" },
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

function statusBadgeVariant(
    status: OrderStatus,
): "default" | "secondary" | "destructive" | "outline" {
    switch (status) {
        case "completed":
            return "default";
        case "cancelled":
            return "destructive";
        case "pending":
            return "secondary";
        default:
            return "outline";
    }
}

function CraftsmanOrdersShowPage() {
    const { order, status_options, flash } =
        usePage<OrderShowPageProps>().props;
    const form = useForm<OrderStatusUpdateValues>({
        status: order.status,
        notes: "",
    });

    const submitStatusUpdate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.patch(craftsmanOrdersUpdateStatus(order.id), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`الطلب #${order.id}`} />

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
                                    variant={statusBadgeVariant(order.status)}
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
                                    تم إنشاء الطلب في{" "}
                                    {formatDate(order.created_at)} لصالح العميل{" "}
                                    <span className="font-medium text-foreground">
                                        {order.buyer.name ?? "غير معروف"}
                                    </span>
                                    .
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
                            <Link href={craftsmanOrdersIndex()}>
                                <ArrowLeft className="size-4" />
                                العودة للطلبات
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
                                    العناصر التي طلبها العميل مع الكميات
                                    والإجماليات.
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
                                            <div className="flex flex-wrap gap-2">
                                                <Badge variant="outline">
                                                    {item.item_type_label}
                                                </Badge>
                                            </div>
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
                                <CardTitle>السجل الزمني للحالة</CardTitle>
                                <CardDescription>
                                    تتبع انتقالات الطلب والملاحظات المضافة عليه.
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
                                                variant={statusBadgeVariant(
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
                                <CardTitle>تحديث حالة الطلب</CardTitle>
                                <CardDescription>
                                    اختر الحالة الحالية وأضف ملاحظة داخلية عند
                                    الحاجة.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={submitStatusUpdate}
                                    className="grid gap-4"
                                >
                                    <label className="space-y-2">
                                        <span className="text-sm font-medium">
                                            الحالة
                                        </span>
                                        <Select
                                            value={form.data.status}
                                            onValueChange={(value) =>
                                                form.setData(
                                                    "status",
                                                    value as OrderStatus,
                                                )
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {status_options.map(
                                                    (option) => (
                                                        <SelectItem
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {form.errors.status ? (
                                            <span className="text-xs text-destructive">
                                                {form.errors.status}
                                            </span>
                                        ) : null}
                                    </label>

                                    <label className="space-y-2">
                                        <span className="text-sm font-medium">
                                            ملاحظة
                                        </span>
                                        <textarea
                                            className="min-h-28 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                            value={form.data.notes}
                                            onChange={(event) =>
                                                form.setData(
                                                    "notes",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="مثال: بدأ الحرفي التنفيذ، أو تم الاتفاق مع العميل على موعد التسليم."
                                        />
                                        {form.errors.notes ? (
                                            <span className="text-xs text-destructive">
                                                {form.errors.notes}
                                            </span>
                                        ) : null}
                                    </label>

                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                    >
                                        حفظ التحديث
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>بيانات العميل</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <UserRound className="size-4" />
                                        الاسم
                                    </span>
                                    <span className="font-medium">
                                        {order.buyer.name || "غير متوفر"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ReceiptText className="size-4" />
                                        البريد
                                    </span>
                                    <span className="font-medium">
                                        {order.buyer.email || "غير متوفر"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <Phone className="size-4" />
                                        الهاتف
                                    </span>
                                    <span className="font-medium">
                                        {order.buyer.phone || "غير متوفر"}
                                    </span>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-3">
                                    <p className="inline-flex items-center gap-2 text-muted-foreground">
                                        <MapPin className="size-4" />
                                        العنوان
                                    </p>
                                    <p className="mt-2 font-medium leading-6">
                                        {order.buyer.address ||
                                            order.location ||
                                            "غير متوفر"}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>بيانات الطلب</CardTitle>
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
                                        <ShoppingCart className="size-4" />
                                        العناصر
                                    </span>
                                    <span className="font-medium">
                                        {order.items_count} عنصر /{" "}
                                        {order.total_quantity} قطعة
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        موعد التنفيذ
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(order.scheduled_date)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CircleDollarSign className="size-4" />
                                        المجموع الفرعي
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(order.subtotal)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CircleDollarSign className="size-4" />
                                        الشحن
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(order.shipping_cost)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-amber-50 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-amber-800">
                                        <CircleDollarSign className="size-4" />
                                        الإجمالي
                                    </span>
                                    <span className="font-semibold text-amber-900">
                                        {formatCurrency(order.total_amount)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </div>
        </>
    );
}

CraftsmanOrdersShowPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanOrdersShowPage;
