import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import { craftsmanDashboard, craftsmanDashboardAnalytics } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    DashboardAnalyticsPageProps,
    DashboardMonthlyRevenueEntry,
} from "@/types/models/craftsman-dashboard";
import { Head, usePage } from "@inertiajs/react";
import {
    Boxes,
    CircleDollarSign,
    CreditCard,
    Package,
    ShoppingCart,
    Star,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import DashboardNavigation from "./dashboard-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "التحليلات", href: craftsmanDashboardAnalytics() },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function barWidth(value: number, maxValue: number): string {
    if (value <= 0 || maxValue <= 0) {
        return "0%";
    }

    return `${Math.max(8, Math.round((value / maxValue) * 100))}%`;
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

function CraftsmanDashboardAnalyticsPage() {
    const {
        summary,
        current_subscription,
        order_status_breakdown,
        rating_breakdown,
        catalog_breakdown,
        monthly_revenue,
    } = usePage<DashboardAnalyticsPageProps>().props;

    const orderMax = Math.max(
        ...order_status_breakdown.map((item) => item.count),
        0,
    );
    const ratingMax = Math.max(
        ...rating_breakdown.map((item) => item.count),
        0,
    );
    const topCards = [
        {
            label: "إجمالي الإيراد",
            value: formatCurrency(summary.total_revenue),
            icon: CircleDollarSign,
        },
        {
            label: "متوسط التقييم",
            value: summary.average_rating.toFixed(1),
            icon: Star,
        },
        {
            label: "الطلبات المكتملة",
            value: summary.completed_orders,
            icon: ShoppingCart,
        },
        {
            label: "العناصر المفعلة",
            value:
                summary.active_products_count + summary.active_services_count,
            icon: Boxes,
        },
    ];

    return (
        <>
            <Head title="تحليلات الحرفي" />

            <div className="space-y-6">
                <DashboardNavigation />

                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">
                                    جاهزية الإعدادات:{" "}
                                    {summary.settings_completion}%
                                </Badge>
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
                                        لا توجد باقة نشطة
                                    </Badge>
                                )}
                            </div>
                            <h1 className="text-3xl font-semibold">
                                تحليلات الأداء
                            </h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                تحليل بصري لحالات الطلبات، توزيع التقييمات، نشاط
                                الكتالوج، واتجاه الإيراد خلال الأشهر الأخيرة.
                            </p>
                        </div>

                        {current_subscription ? (
                            <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                                <p className="text-sm text-amber-700">
                                    الاشتراك الحالي
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-amber-900">
                                    {current_subscription.package_label}
                                </p>
                                <p className="mt-1 text-sm text-amber-800/80">
                                    {current_subscription.days_remaining} يوم
                                    متبقٍ
                                </p>
                            </div>
                        ) : null}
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

                <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                توزيع حالات الطلبات
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                يوضح أين يتركز العمل الحالي داخل دورة الطلب.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {order_status_breakdown.map((item) => (
                                <div
                                    key={item.status}
                                    className="rounded-2xl border bg-muted/20 p-4"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="font-medium">
                                            {item.label}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.count}
                                        </p>
                                    </div>
                                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-amber-500"
                                            style={{
                                                width: barWidth(
                                                    item.count,
                                                    orderMax,
                                                ),
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                توزيع التقييمات
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                قراءة سريعة لمستوى رضا العملاء.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {rating_breakdown.map((item) => (
                                <div
                                    key={item.rating}
                                    className="rounded-2xl border bg-muted/20 p-4"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <Star className="size-4 fill-amber-400 text-amber-400" />
                                            <p className="font-medium">
                                                {item.rating} نجوم
                                            </p>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {item.count}
                                        </p>
                                    </div>
                                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-amber-500"
                                            style={{
                                                width: barWidth(
                                                    item.count,
                                                    ratingMax,
                                                ),
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1fr_1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">المنتجات</CardTitle>
                            <CardDescription className="text-sm leading-6">
                                توزيع حالة المنتجات داخل المتجر.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                                        <Package className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            الإجمالي
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {catalog_breakdown.products.total}{" "}
                                            منتج
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                <div className="rounded-2xl border bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                                    مفعّل:{" "}
                                    <span className="font-semibold">
                                        {catalog_breakdown.products.active}
                                    </span>
                                </div>
                                <div className="rounded-2xl border bg-slate-50 px-4 py-4 text-sm text-slate-800">
                                    غير مفعّل:{" "}
                                    <span className="font-semibold">
                                        {catalog_breakdown.products.inactive}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">الخدمات</CardTitle>
                            <CardDescription className="text-sm leading-6">
                                توزيع حالة الخدمات داخل المتجر.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                                        <Wrench className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            الإجمالي
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {catalog_breakdown.services.total}{" "}
                                            خدمة
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                <div className="rounded-2xl border bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                                    مفعّلة:{" "}
                                    <span className="font-semibold">
                                        {catalog_breakdown.services.active}
                                    </span>
                                </div>
                                <div className="rounded-2xl border bg-slate-50 px-4 py-4 text-sm text-slate-800">
                                    غير مفعّلة:{" "}
                                    <span className="font-semibold">
                                        {catalog_breakdown.services.inactive}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                حالة الاشتراك
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                تأثير الباقة على الجاهزية التشغيلية الحالية.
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
                                    <div className="rounded-2xl border bg-slate-50 px-4 py-4 text-sm text-slate-700">
                                        {current_subscription.days_remaining}{" "}
                                        يوم متبقٍ حتى نهاية الباقة الحالية.
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد باقة نشطة الآن.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <section className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="text-2xl font-semibold">
                            اتجاه الإيرادات الشهرية
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            مقارنة الأشهر الأخيرة اعتمادًا على الطلبات المكتملة.
                        </p>
                    </div>

                    <RevenueBars entries={monthly_revenue} />
                </section>
            </div>
        </>
    );
}

CraftsmanDashboardAnalyticsPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanDashboardAnalyticsPage;
