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
    craftsmanDashboard,
    craftsmanDashboardEarnings,
    craftsmanOrdersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    DashboardEarningsPageProps,
    DashboardMonthlyRevenueEntry,
} from "@/types/models/craftsman-dashboard";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    CircleDollarSign,
    CreditCard,
    ExternalLink,
    HandCoins,
    ReceiptText,
    ShoppingCart,
    Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import DashboardNavigation from "./dashboard-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "الأرباح", href: craftsmanDashboardEarnings() },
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

function RevenueBars({ entries }: { entries: DashboardMonthlyRevenueEntry[] }) {
    const maxValue = Math.max(...entries.map((entry) => entry.value), 0);

    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
            {entries.map((entry) => (
                <div
                    key={entry.label}
                    className="rounded-3xl border bg-muted/20 p-4"
                >
                    <div className="flex min-h-36 items-end">
                        <div
                            className="w-full rounded-2xl bg-amber-500/85 transition-all"
                            style={{
                                height:
                                    maxValue > 0
                                        ? `${Math.max(
                                              20,
                                              Math.round(
                                                  (entry.value / maxValue) *
                                                      140,
                                              ),
                                          )}px`
                                        : "20px",
                            }}
                        />
                    </div>
                    <div className="mt-4 space-y-1 text-center">
                        <p className="text-sm font-medium">{entry.label}</p>
                        <p className="text-xs text-muted-foreground">
                            {entry.orders_count} طلب
                        </p>
                        <p className="text-sm font-semibold">
                            {formatCurrency(entry.value)}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}

function CraftsmanDashboardEarningsPage() {
    const {
        earnings,
        payment_method_breakdown,
        recent_completed_orders,
        monthly_revenue,
        current_subscription,
    } = usePage<DashboardEarningsPageProps>().props;

    const paymentMax = Math.max(
        ...payment_method_breakdown.map((item) => item.total_value),
        0,
    );
    const topCards = [
        {
            label: "إيراد الشهر الحالي",
            value: formatCurrency(earnings.current_month_revenue),
            icon: Wallet,
        },
        {
            label: "متوسط قيمة الطلب",
            value: formatCurrency(earnings.average_order_value),
            icon: ReceiptText,
        },
        {
            label: "طلبات مكتملة",
            value: earnings.completed_orders,
            icon: ShoppingCart,
        },
        {
            label: "إيراد متوقع",
            value: formatCurrency(earnings.pending_revenue),
            icon: HandCoins,
        },
    ];

    return (
        <>
            <Head title="أرباح الحرفي" />

            <div className="space-y-6">
                <DashboardNavigation />

                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                {current_subscription ? (
                                    <Badge
                                        variant={
                                            current_subscription.is_active
                                                ? "default"
                                                : "secondary"
                                        }
                                    >
                                        {current_subscription.package_label}
                                    </Badge>
                                ) : (
                                    <Badge variant="secondary">
                                        بدون باقة نشطة
                                    </Badge>
                                )}
                                <Badge variant="outline">
                                    {earnings.completed_orders} عملية مكتملة
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                الأرباح والإيرادات
                            </h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                تتبع الإيرادات المحققة، متوسطات الطلب، طرق الدفع
                                السائدة، والطلبات المكتملة الأحدث.
                            </p>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">
                                إجمالي الإيراد
                            </p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatCurrency(earnings.total_revenue)}
                            </p>
                            <p className="mt-1 text-sm text-amber-800/80">
                                مكتمل حتى الآن
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {topCards.map((item) => (
                            <Card
                                key={item.label}
                                className="rounded-2xl border-border/70"
                            >
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                        <item.icon className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">
                                            {item.value}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.label}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                طرق الدفع
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                توزيع الطلبات والإيرادات حسب طريقة الدفع.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {payment_method_breakdown.length > 0 ? (
                                payment_method_breakdown.map((method) => (
                                    <div
                                        key={`${method.label}-${method.payment_method ?? "none"}`}
                                        className="rounded-2xl border bg-muted/20 p-4"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="font-medium">
                                                    {method.label}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {method.orders_count} طلب
                                                </p>
                                            </div>
                                            <p className="text-lg font-semibold">
                                                {formatCurrency(
                                                    method.total_value,
                                                )}
                                            </p>
                                        </div>
                                        <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-amber-500"
                                                style={{
                                                    width:
                                                        paymentMax > 0
                                                            ? `${Math.max(
                                                                  8,
                                                                  Math.round(
                                                                      (method.total_value /
                                                                          paymentMax) *
                                                                          100,
                                                                  ),
                                                              )}%`
                                                            : "0%",
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد بيانات دفع كافية بعد.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                حالة الاشتراك
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                آخر وضع للباقة المرتبطة بمتجرك.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {current_subscription ? (
                                <>
                                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                                                <CreditCard className="size-5" />
                                            </span>
                                            <div>
                                                <p className="font-semibold">
                                                    {
                                                        current_subscription.package_label
                                                    }
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {
                                                        current_subscription.status_label
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid gap-3 rounded-2xl border bg-slate-50 p-4 text-sm">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-muted-foreground">
                                                القيمة
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    current_subscription.amount,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-muted-foreground">
                                                النهاية
                                            </span>
                                            <span className="font-medium">
                                                {formatDate(
                                                    current_subscription.end_date,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-muted-foreground">
                                                المتبقي
                                            </span>
                                            <span className="font-medium">
                                                {
                                                    current_subscription.days_remaining
                                                }{" "}
                                                يوم
                                            </span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد باقة نشطة حالياً.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <section className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="text-2xl font-semibold">
                            الإيراد الشهري
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            يوضح اتجاه الدخل عبر آخر الأشهر اعتمادًا على الطلبات
                            المكتملة.
                        </p>
                    </div>

                    <RevenueBars entries={monthly_revenue} />
                </section>

                <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                آخر الطلبات المكتملة
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                أحدث الطلبات التي ساهمت في الإيراد الحالي.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {recent_completed_orders.length > 0 ? (
                                recent_completed_orders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="rounded-2xl border bg-muted/20 p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="space-y-1">
                                                <h3 className="font-semibold">
                                                    الطلب #{order.id}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {order.buyer_name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {formatDate(
                                                        order.created_at,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="space-y-3 text-right">
                                                <p className="text-lg font-semibold">
                                                    {formatCurrency(
                                                        order.total_amount,
                                                    )}
                                                </p>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={craftsmanOrdersShow(
                                                            order.id,
                                                        )}
                                                    >
                                                        <ExternalLink className="size-4" />
                                                        عرض الطلب
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد طلبات مكتملة بعد.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                قراءة سريعة للأرباح
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                مؤشرات أساسية تساعدك على قراءة وضع المتجر
                                المالي.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                                        <CircleDollarSign className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            نسبة الشهر الحالي
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {earnings.total_revenue > 0
                                                ? `${Math.round(
                                                      (earnings.current_month_revenue /
                                                          earnings.total_revenue) *
                                                          100,
                                                  )}% من إجمالي الإيراد`
                                                : "لا توجد إيرادات مكتملة بعد"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-sky-100 p-2 text-sky-700">
                                        <ReceiptText className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            متوسط قيمة الطلب
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatCurrency(
                                                earnings.average_order_value,
                                            )}{" "}
                                            لكل طلب مكتمل
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-emerald-100 p-2 text-emerald-700">
                                        <HandCoins className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            الإيراد المتوقع
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatCurrency(
                                                earnings.pending_revenue,
                                            )}{" "}
                                            من الطلبات غير المكتملة بعد
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}

CraftsmanDashboardEarningsPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanDashboardEarningsPage;
