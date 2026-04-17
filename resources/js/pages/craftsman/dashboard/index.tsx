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
    craftsmanOrdersShow,
    craftsmanReviewsShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    DashboardIndexPageProps,
    DashboardRecentOrder,
    DashboardRecentReview,
    DashboardSummary,
} from "@/types/models/craftsman-dashboard";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    Box,
    CircleDollarSign,
    CreditCard,
    ExternalLink,
    MessageCircleMore,
    Package,
    Settings2,
    ShoppingCart,
    Star,
    TriangleAlert,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import DashboardNavigation from "./dashboard-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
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
    status: DashboardRecentOrder["status"],
): "default" | "secondary" | "destructive" | "outline" {
    switch (status) {
        case "completed":
            return "default";
        case "pending":
            return "secondary";
        case "cancelled":
            return "destructive";
        default:
            return "outline";
    }
}

function alertTone(type: "warning" | "info" | "neutral"): string {
    switch (type) {
        case "warning":
            return "border-amber-200 bg-amber-50 text-amber-900";
        case "info":
            return "border-sky-200 bg-sky-50 text-sky-900";
        default:
            return "border-slate-200 bg-slate-50 text-slate-800";
    }
}

function metricCards(summary: DashboardSummary) {
    return [
        {
            label: "إجمالي المنتجات",
            value: summary.products_count,
            caption: `${summary.active_products_count} مفعّل`,
            icon: Package,
        },
        {
            label: "إجمالي الخدمات",
            value: summary.services_count,
            caption: `${summary.active_services_count} مفعّل`,
            icon: Wrench,
        },
        {
            label: "إجمالي الطلبات",
            value: summary.total_orders,
            caption: `${summary.pending_orders} جديدة`,
            icon: ShoppingCart,
        },
        {
            label: "إجمالي التقييمات",
            value: summary.total_reviews,
            caption: `متوسط ${summary.average_rating.toFixed(1)} / 5`,
            icon: Star,
        },
        {
            label: "إيراد الشهر",
            value: formatCurrency(summary.current_month_revenue),
            caption: `الإجمالي ${formatCurrency(summary.total_revenue)}`,
            icon: CircleDollarSign,
        },
        {
            label: "اكتمال الإعدادات",
            value: `${summary.settings_completion}%`,
            caption: summary.is_store_verified
                ? "المتجر موثق"
                : "بانتظار التوثيق",
            icon: Settings2,
        },
    ];
}

function RatingStars({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
                <Star
                    key={`dashboard-rating-${rating}-${index}`}
                    className={`size-4 ${
                        index < rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                    }`}
                />
            ))}
        </div>
    );
}

function RecentOrderCard({ order }: { order: DashboardRecentOrder }) {
    return (
        <div className="rounded-2xl border bg-muted/20 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                        <Badge variant={statusBadgeVariant(order.status)}>
                            {order.status_label}
                        </Badge>
                    </div>
                    <h3 className="font-semibold">الطلب #{order.id}</h3>
                    <p className="text-sm text-muted-foreground">
                        {order.buyer_name}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-muted-foreground">القيمة</p>
                    <p className="text-lg font-semibold">
                        {formatCurrency(order.total_amount)}
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    {formatDate(order.created_at)}
                </p>
                <Button variant="outline" size="sm" asChild>
                    <Link href={craftsmanOrdersShow(order.id)}>
                        <ExternalLink className="size-4" />
                        عرض الطلب
                    </Link>
                </Button>
            </div>
        </div>
    );
}

function RecentReviewCard({ review }: { review: DashboardRecentReview }) {
    return (
        <div className="rounded-2xl border bg-muted/20 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                        <Badge
                            variant={review.has_reply ? "default" : "secondary"}
                        >
                            {review.has_reply ? "تم الرد" : "بانتظار الرد"}
                        </Badge>
                    </div>
                    <h3 className="font-semibold">
                        {review.reviewed_item_title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        بواسطة {review.reviewer_name}
                    </p>
                </div>

                <div className="space-y-2 text-right">
                    <p className="text-sm text-muted-foreground">التقييم</p>
                    <div className="flex items-center justify-end gap-2">
                        <span className="font-semibold">{review.rating}/5</span>
                        <RatingStars rating={review.rating} />
                    </div>
                </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {review.comment_excerpt}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    {formatDate(review.created_at)}
                </p>
                <Button variant="outline" size="sm" asChild>
                    <Link href={craftsmanReviewsShow(review.id)}>
                        <ExternalLink className="size-4" />
                        عرض التقييم
                    </Link>
                </Button>
            </div>
        </div>
    );
}

function CraftsmanDashboardPage() {
    const {
        summary,
        current_subscription,
        recent_orders,
        recent_reviews,
        alerts,
        quick_links,
    } = usePage<DashboardIndexPageProps>().props;
    const cards = metricCards(summary);

    return (
        <>
            <Head title="لوحة الحرفي" />

            <div className="space-y-6">
                <DashboardNavigation />

                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        summary.is_store_verified
                                            ? "default"
                                            : "outline"
                                    }
                                >
                                    {summary.is_store_verified
                                        ? "المتجر موثق"
                                        : "المتجر غير موثق"}
                                </Badge>
                                <Badge variant="outline">
                                    جاهزية الإعدادات:{" "}
                                    {summary.settings_completion}%
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                نظرة عامة على المتجر
                            </h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                هذه الشاشة تجمع أهم مؤشرات التشغيل الحالية:
                                الطلبات، التقييمات، المنتجات، والخطوات التي
                                تحتاج تدخلك الآن.
                            </p>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">
                                الإيراد المكتمل
                            </p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatCurrency(summary.total_revenue)}
                            </p>
                            <p className="mt-1 text-sm text-amber-800/80">
                                {summary.completed_orders} طلب مكتمل
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 h-3 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-amber-500 transition-all"
                            style={{
                                width: `${Math.min(
                                    100,
                                    Math.max(0, summary.settings_completion),
                                )}%`,
                            }}
                        />
                    </div>
                </section>

                {alerts.length > 0 ? (
                    <section className="grid gap-4 xl:grid-cols-3">
                        {alerts.map((alert) => (
                            <div
                                key={`${alert.type}-${alert.title}`}
                                className={`rounded-3xl border px-5 py-5 ${alertTone(
                                    alert.type,
                                )}`}
                            >
                                <div className="flex items-start gap-3">
                                    <span className="rounded-2xl bg-white/70 p-2">
                                        <TriangleAlert className="size-5" />
                                    </span>
                                    <div className="space-y-2">
                                        <h3 className="font-semibold">
                                            {alert.title}
                                        </h3>
                                        <p className="text-sm leading-6">
                                            {alert.description}
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="bg-white/80"
                                            asChild
                                        >
                                            <Link href={alert.href}>
                                                فتح
                                                <ExternalLink className="size-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </section>
                ) : null}

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {cards.map((item) => (
                        <Card
                            key={item.label}
                            className="rounded-3xl border-border/70"
                        >
                            <CardContent className="flex items-center gap-4 p-5">
                                <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                    <item.icon className="size-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-2xl font-semibold">
                                        {item.value}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {item.label}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {item.caption}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                الاشتراك الحالي
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                متابعة سريعة لوضع الباقة الحالية وتأثيرها على
                                جاهزية الحساب.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {current_subscription ? (
                                <>
                                    <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border bg-muted/20 p-5">
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap gap-2">
                                                <Badge
                                                    variant={
                                                        current_subscription.is_active
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                >
                                                    {
                                                        current_subscription.status_label
                                                    }
                                                </Badge>
                                                <Badge variant="outline">
                                                    {
                                                        current_subscription.package_label
                                                    }
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                قيمة الاشتراك
                                            </p>
                                            <p className="text-3xl font-semibold">
                                                {formatCurrency(
                                                    current_subscription.amount,
                                                )}
                                            </p>
                                        </div>

                                        <div className="grid gap-3 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">
                                                    نهاية الباقة
                                                </p>
                                                <p className="font-medium">
                                                    {formatDate(
                                                        current_subscription.end_date,
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">
                                                    الأيام المتبقية
                                                </p>
                                                <p className="font-medium">
                                                    {
                                                        current_subscription.days_remaining
                                                    }{" "}
                                                    يوم
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                                        {current_subscription.is_active
                                            ? "الباقة نشطة حالياً ويمكنك مراقبة اقتراب تاريخ انتهائها من هذه الشاشة."
                                            : "آخر باقة مسجلة غير نشطة حالياً، ويمكنك تجديدها من صفحة الاشتراك."}
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-3xl border border-dashed px-5 py-8 text-center">
                                    <CreditCard className="mx-auto size-8 text-muted-foreground" />
                                    <h3 className="mt-3 text-lg font-semibold">
                                        لا توجد باقة مفعلة
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        فعّل باقة الاشتراك لبدء العمل بكامل
                                        مزايا لوحة الحرفي.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                مؤشرات تحتاج متابعة
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                ملخص تنفيذي لأهم النقاط التي تؤثر على النشاط
                                اليومي.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-sky-100 p-2 text-sky-700">
                                        <ShoppingCart className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            الطلبات الجديدة
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {summary.pending_orders} طلب بانتظار
                                            المراجعة الأولى.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                                        <MessageCircleMore className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            التقييمات المعلقة
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {summary.pending_replies} تقييم
                                            يحتاج إلى رد.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-center gap-3">
                                    <span className="rounded-2xl bg-emerald-100 p-2 text-emerald-700">
                                        <BadgeCheck className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            حالة التوثيق
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {summary.is_store_verified
                                                ? "المتجر موثق وجاهز للثقة الأعلى."
                                                : "راجع ملف المتجر لاستكمال عناصر الجاهزية."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-5 xl:grid-cols-2">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                آخر الطلبات
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                آخر الطلبات التي وصلت إلى متجرك.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {recent_orders.length > 0 ? (
                                recent_orders.map((order) => (
                                    <RecentOrderCard
                                        key={order.id}
                                        order={order}
                                    />
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد طلبات مسجلة بعد.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                آخر التقييمات
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                أحدث آراء العملاء حول المنتجات والخدمات.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {recent_reviews.length > 0 ? (
                                recent_reviews.map((review) => (
                                    <RecentReviewCard
                                        key={review.id}
                                        review={review}
                                    />
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد تقييمات بعد.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <section className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="text-2xl font-semibold">روابط سريعة</h2>
                        <p className="text-sm text-muted-foreground">
                            اختصارات لأكثر الشاشات استخدامًا أثناء إدارة المتجر.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {quick_links.map((link, index) => {
                            const icons = [
                                Box,
                                Wrench,
                                MessageCircleMore,
                                Settings2,
                            ];
                            const Icon = icons[index] ?? Box;

                            return (
                                <Card
                                    key={link.href}
                                    className="rounded-3xl border-border/70 transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <CardContent className="space-y-4 p-5">
                                        <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                            <Icon className="size-5" />
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="font-semibold">
                                                {link.title}
                                            </h3>
                                            <p className="text-sm leading-6 text-muted-foreground">
                                                {link.description}
                                            </p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link href={link.href}>
                                                فتح الصفحة
                                                <ExternalLink className="size-4" />
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </section>
            </div>
        </>
    );
}

CraftsmanDashboardPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanDashboardPage;
