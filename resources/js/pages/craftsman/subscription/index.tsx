import PaginationArabic from "@/components/pagination";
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
    craftsmanDashboardAnalytics,
    craftsmanSubscriptionIndex,
    craftsmanSubscriptionRenew,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanSubscription,
    SubscriptionIndexPageProps,
    SubscriptionPackageOption,
} from "@/types/models/subscription";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    ArrowLeftRight,
    BarChart3,
    Boxes,
    CircleDollarSign,
    CreditCard,
    Package,
    ReceiptText,
    ShoppingCart,
    Sparkles,
    Star,
} from "lucide-react";
import type { ReactNode } from "react";
import PackageOptionCard from "./package-option-card";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "الاشتراك", href: craftsmanSubscriptionIndex() },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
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

function currentSubscriptionTone(
    subscription?: CraftsmanSubscription | null,
): "default" | "outline" | "secondary" {
    if (!subscription) {
        return "outline";
    }

    if (subscription.is_active) {
        return "default";
    }

    return "secondary";
}

function recommendationReason(
    recommendedPackage: string,
    option: SubscriptionPackageOption,
    ordersCount: number,
    catalogItemsCount: number,
): string {
    if (recommendedPackage === option.value && ordersCount >= 15) {
        return "عدد الطلبات الحالي يشير إلى نشاط متقدم يحتاج تقارير ودعم أعلى.";
    }

    if (recommendedPackage === option.value && catalogItemsCount >= 8) {
        return "عدد المنتجات والخدمات الحالي يجعل باقة النمو أوفر وأكثر ملاءمة.";
    }

    if (recommendedPackage === option.value) {
        return "هذه الباقة مناسبة لحجم المتجر الحالي ويمكنك الترقية لاحقًا بسهولة.";
    }

    return "يمكنك اختيار هذه الباقة إذا كنت تستعد للتوسع أو تريد مزايا إضافية.";
}

function SubscriptionHistoryCard({
    subscription,
}: {
    subscription: CraftsmanSubscription;
}) {
    return (
        <Card className="rounded-3xl border-border/70">
            <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                            <Badge
                                variant={currentSubscriptionTone(subscription)}
                            >
                                {subscription.status_label}
                            </Badge>
                            <Badge variant="outline">
                                {subscription.package_label}
                            </Badge>
                        </div>
                        <CardTitle className="text-lg">
                            الاشتراك #{subscription.id}
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            {subscription.description}
                        </CardDescription>
                    </div>

                    <div className="rounded-2xl bg-amber-50 px-3 py-3 text-right">
                        <p className="text-xs text-amber-700">القيمة</p>
                        <p className="mt-1 text-xl font-semibold text-amber-900">
                            {formatCurrency(subscription.amount)}
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="grid gap-4">
                <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm md:grid-cols-3">
                    <div>
                        <p className="text-muted-foreground">بداية الاشتراك</p>
                        <p className="mt-1 font-medium">
                            {formatDate(subscription.start_date)}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">نهاية الاشتراك</p>
                        <p className="mt-1 font-medium">
                            {formatDate(subscription.end_date)}
                        </p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">الأيام المتبقية</p>
                        <p className="mt-1 font-medium">
                            {subscription.days_remaining} يوم
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    {subscription.features.map((feature) => (
                        <Badge
                            key={`${subscription.id}-${feature}`}
                            variant="outline"
                        >
                            {feature}
                        </Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

function CraftsmanSubscriptionIndexPage() {
    const {
        current_subscription,
        subscriptions,
        package_options,
        recommended_package,
        usage_summary,
        flash,
    } = usePage<SubscriptionIndexPageProps>().props;

    const currentOption = package_options.find(
        (option) => option.value === current_subscription?.package,
    );
    const recommendedOption = package_options.find(
        (option) => option.value === recommended_package,
    );
    const hasSubscriptions = subscriptions.data.length > 0;
    const catalogItemsCount =
        usage_summary.products_count + usage_summary.services_count;
    const summaryCards = [
        {
            label: "المنتجات",
            value: usage_summary.products_count,
            icon: Package,
        },
        {
            label: "الخدمات",
            value: usage_summary.services_count,
            icon: Boxes,
        },
        {
            label: "إجمالي الطلبات",
            value: usage_summary.orders_count,
            icon: ShoppingCart,
        },
        {
            label: "التقييمات",
            value: usage_summary.reviews_count,
            icon: Star,
        },
        {
            label: "الإيراد المكتمل",
            value: formatCurrency(usage_summary.total_revenue),
            icon: CircleDollarSign,
        },
    ];

    return (
        <>
            <Head title="اشتراك الحرفي" />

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
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={currentSubscriptionTone(
                                        current_subscription,
                                    )}
                                >
                                    {current_subscription?.status_label ??
                                        "لا توجد باقة نشطة"}
                                </Badge>
                                {recommendedOption ? (
                                    <Badge variant="outline">
                                        التوصية الحالية:{" "}
                                        {recommendedOption.label}
                                    </Badge>
                                ) : null}
                            </div>
                            <h1 className="text-3xl font-semibold">
                                الاشتراك والباقات
                            </h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                راقب حالة الباقة الحالية، راجع سجل الاشتراكات،
                                واستخدم ملخص النشاط لاختيار الخطة الأنسب لمتجرك.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button variant="outline" asChild>
                                <Link href={craftsmanDashboardAnalytics()}>
                                    <BarChart3 className="size-4" />
                                    تحليلات المتجر
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href={craftsmanSubscriptionRenew()}>
                                    <ArrowLeftRight className="size-4" />
                                    تجديد أو ترقية الباقة
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {summaryCards.map((item) => (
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

                <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                حالة الباقة الحالية
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                صورة سريعة عن آخر اشتراك تم تفعيله على المتجر.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {current_subscription ? (
                                <>
                                    <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border bg-muted/20 p-5">
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                <Badge
                                                    variant={currentSubscriptionTone(
                                                        current_subscription,
                                                    )}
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
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    قيمة الاشتراك
                                                </p>
                                                <p className="mt-1 text-3xl font-semibold">
                                                    {formatCurrency(
                                                        current_subscription.amount,
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid gap-3 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">
                                                    من
                                                </p>
                                                <p className="font-medium">
                                                    {formatDate(
                                                        current_subscription.start_date,
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">
                                                    إلى
                                                </p>
                                                <p className="font-medium">
                                                    {formatDate(
                                                        current_subscription.end_date,
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">
                                                    المتبقي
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

                                    <div className="flex flex-wrap gap-2">
                                        {current_subscription.features.map(
                                            (feature) => (
                                                <Badge
                                                    key={`current-${feature}`}
                                                    variant="outline"
                                                >
                                                    {feature}
                                                </Badge>
                                            ),
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="rounded-3xl border border-dashed px-5 py-8 text-center">
                                    <CreditCard className="mx-auto size-8 text-muted-foreground" />
                                    <h3 className="mt-3 text-lg font-semibold">
                                        لا يوجد اشتراك سابق بعد
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        فعّل أول باقة لبدء استخدام لوحة الحرفي
                                        بكامل إمكاناتها.
                                    </p>
                                    <Button className="mt-5" asChild>
                                        <Link
                                            href={craftsmanSubscriptionRenew()}
                                        >
                                            تفعيل باقة جديدة
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                توصية النظام
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                تم احتسابها بالاعتماد على حجم الكتالوج الحالي
                                وعدد الطلبات والتقييمات.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {recommendedOption ? (
                                <>
                                    <div className="rounded-3xl border bg-amber-50 p-5">
                                        <div className="flex items-start gap-3">
                                            <span className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                                                <Sparkles className="size-5" />
                                            </span>
                                            <div className="space-y-2">
                                                <h3 className="text-lg font-semibold">
                                                    {recommendedOption.label}
                                                </h3>
                                                <p className="text-sm leading-6 text-amber-900/80">
                                                    {recommendationReason(
                                                        recommended_package,
                                                        recommendedOption,
                                                        usage_summary.orders_count,
                                                        catalogItemsCount,
                                                    )}
                                                </p>
                                                <p className="text-sm font-medium text-amber-900">
                                                    {formatCurrency(
                                                        recommendedOption.amount,
                                                    )}{" "}
                                                    /{" "}
                                                    {
                                                        recommendedOption.duration_days
                                                    }{" "}
                                                    يوم
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid gap-3">
                                        {recommendedOption.features.map(
                                            (feature) => (
                                                <div
                                                    key={`recommended-${feature}`}
                                                    className="rounded-2xl border bg-muted/20 px-4 py-3 text-sm"
                                                >
                                                    {feature}
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </>
                            ) : null}

                            {currentOption &&
                            currentOption.value === recommended_package ? (
                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-6 text-emerald-800">
                                    الباقة الحالية متوافقة مع حجم نشاط المتجر
                                    الحالي، ويمكنك الاستمرار عليها أو التجديد
                                    عند الانتهاء.
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                                    إذا بدأت الطلبات بالنمو بسرعة، فالترقية
                                    المبكرة تساعدك على متابعة الأداء بصورة أفضل.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <section className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                            <h2 className="text-2xl font-semibold">
                                باقات الاشتراك
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                راجع الفروقات بين الباقات قبل التجديد أو
                                الترقية.
                            </p>
                        </div>
                        <Button variant="outline" asChild>
                            <Link href={craftsmanSubscriptionRenew()}>
                                <ReceiptText className="size-4" />
                                فتح صفحة التجديد
                            </Link>
                        </Button>
                    </div>

                    <div className="grid gap-4 xl:grid-cols-3">
                        {package_options.map((option) => (
                            <PackageOptionCard
                                key={option.value}
                                option={option}
                                isRecommended={
                                    option.value === recommended_package
                                }
                                isCurrent={
                                    current_subscription?.package ===
                                    option.value
                                }
                                footer={
                                    <Button
                                        variant={
                                            option.value === recommended_package
                                                ? "default"
                                                : "outline"
                                        }
                                        className="w-full"
                                        asChild
                                    >
                                        <Link
                                            href={craftsmanSubscriptionRenew()}
                                        >
                                            اختيار {option.label}
                                        </Link>
                                    </Button>
                                }
                            />
                        ))}
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="text-2xl font-semibold">
                            سجل الاشتراكات
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            تتبع الباقات السابقة والحالية مع تواريخها وحالتها.
                        </p>
                    </div>

                    {hasSubscriptions ? (
                        <div className="grid gap-4">
                            {subscriptions.data.map((subscription) => (
                                <SubscriptionHistoryCard
                                    key={subscription.id}
                                    subscription={subscription}
                                />
                            ))}
                        </div>
                    ) : (
                        <Card className="rounded-3xl border-border/70">
                            <CardContent className="px-6 py-10 text-center">
                                <CreditCard className="mx-auto size-8 text-muted-foreground" />
                                <p className="mt-3 text-sm text-muted-foreground">
                                    لا يوجد سجل اشتراكات بعد.
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    {subscriptions.last_page > 1 ? (
                        <PaginationArabic meta={subscriptions} />
                    ) : null}
                </section>
            </div>
        </>
    );
}

CraftsmanSubscriptionIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanSubscriptionIndexPage;
