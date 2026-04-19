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
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminSubscriptionsIndex,
    adminUsersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminSubscriptionsIndexPageProps } from "@/types/models/admin-subscription";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    AlertCircle,
    CircleDollarSign,
    CreditCard,
    Search,
    Store,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "الاشتراكات", href: adminSubscriptionsIndex() },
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

function statusTone(status: string) {
    switch (status) {
        case "active":
            return "default" as const;
        case "expiring":
            return "secondary" as const;
        case "expired":
            return "destructive" as const;
        default:
            return "outline" as const;
    }
}

function AdminSubscriptionsIndexPage() {
    const {
        subscriptions,
        filters: initialFilters,
        summary,
        package_options,
    } = usePage<AdminSubscriptionsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminSubscriptionsIndex(),
                {
                    search: filters.search || undefined,
                    package:
                        filters.package === "all"
                            ? undefined
                            : filters.package,
                    status:
                        filters.status === "all" ? undefined : filters.status,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        });
    };

    const resetFilters = () => {
        const clearedFilters = {
            search: "",
            package: "all" as const,
            status: "all" as const,
        };

        setFilters(clearedFilters);
        startTransition(() => {
            router.get(
                adminSubscriptionsIndex(),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        });
    };

    const summaryCards = [
        {
            label: "كل الاشتراكات",
            value: summary.total,
            icon: CreditCard,
        },
        {
            label: "الاشتراكات النشطة",
            value: summary.active,
            icon: CreditCard,
        },
        {
            label: "تنتهي قريبًا",
            value: summary.expiring,
            icon: AlertCircle,
        },
        {
            label: "منتهية",
            value: summary.expired,
            icon: AlertCircle,
        },
        {
            label: "إجمالي الإيرادات",
            value: formatCurrency(summary.total_revenue),
            icon: CircleDollarSign,
        },
    ];

    return (
        <>
            <Head title="إدارة الاشتراكات" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">الاشتراكات</h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            تابع حالة باقات المتاجر، وراقب الاشتراكات التي اقترب
                            انتهاءها، مع ملخص إيرادات الاشتراكات على مستوى
                            المنصة.
                        </p>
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

                <section className="rounded-3xl border bg-card p-6">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilters();
                        }}
                        className="grid gap-4 xl:grid-cols-[1fr_220px_220px_auto_auto]"
                    >
                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                بحث سريع
                            </span>
                            <div className="relative">
                                <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={filters.search}
                                    onChange={(event) =>
                                        setFilters((currentFilters) => ({
                                            ...currentFilters,
                                            search: event.target.value,
                                        }))
                                    }
                                    placeholder="ابحث باسم المتجر أو المالك"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الباقة</span>
                            <Select
                                value={filters.package}
                                onValueChange={(value) =>
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        package: value as AdminSubscriptionsIndexPageProps["filters"]["package"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {package_options.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحالة</span>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        status: value as AdminSubscriptionsIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">نشط</SelectItem>
                                    <SelectItem value="expiring">
                                        ينتهي قريبًا
                                    </SelectItem>
                                    <SelectItem value="expired">
                                        منتهي
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        غير نشط
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </label>

                        <div className="flex items-end">
                            <Button
                                type="submit"
                                size="lg"
                                disabled={isPending}
                            >
                                تطبيق
                            </Button>
                        </div>

                        <div className="flex items-end">
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
                                disabled={isPending}
                                onClick={resetFilters}
                            >
                                إعادة ضبط
                            </Button>
                        </div>
                    </form>
                </section>

                {subscriptions.data.length > 0 ? (
                    <>
                        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {subscriptions.data.map((subscription) => (
                                <Card
                                    key={subscription.id}
                                    className="rounded-3xl border-border/70"
                                >
                                    <CardHeader className="space-y-4">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="space-y-2">
                                                <div className="flex flex-wrap gap-2">
                                                    <Badge
                                                        variant={statusTone(
                                                            subscription.status,
                                                        )}
                                                    >
                                                        {
                                                            subscription.status_label
                                                        }
                                                    </Badge>
                                                    <Badge variant="outline">
                                                        {
                                                            subscription.package_label
                                                        }
                                                    </Badge>
                                                </div>
                                                <CardTitle className="text-lg">
                                                    {subscription.store.name}
                                                </CardTitle>
                                                <CardDescription className="text-sm">
                                                    {
                                                        subscription.store
                                                            .owner_name
                                                    }
                                                </CardDescription>
                                            </div>

                                            <div className="rounded-2xl bg-amber-50 px-3 py-2 text-right">
                                                <p className="text-xs text-amber-700">
                                                    القيمة
                                                </p>
                                                <p className="mt-1 font-semibold text-amber-900">
                                                    {formatCurrency(
                                                        subscription.amount,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-4">
                                        <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-muted-foreground">
                                                    تاريخ البداية
                                                </span>
                                                <span className="font-medium">
                                                    {formatDate(
                                                        subscription.start_date,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-muted-foreground">
                                                    تاريخ النهاية
                                                </span>
                                                <span className="font-medium">
                                                    {formatDate(
                                                        subscription.end_date,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-muted-foreground">
                                                    الأيام المتبقية
                                                </span>
                                                <span className="font-medium">
                                                    {
                                                        subscription.days_remaining
                                                    }{" "}
                                                    يوم
                                                </span>
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4 text-sm">
                                            <p className="inline-flex items-center gap-2 font-medium">
                                                <Store className="size-4 text-muted-foreground" />
                                                {subscription.store.is_verified
                                                    ? "المتجر موثق"
                                                    : "المتجر غير موثق"}
                                            </p>
                                            <p className="mt-2 text-muted-foreground">
                                                {subscription.store.owner_email ||
                                                    "لا يوجد بريد لصاحب المتجر"}
                                            </p>
                                        </div>

                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link
                                                href={adminUsersShow(
                                                    subscription.store
                                                        .owner_id ?? 0,
                                                )}
                                            >
                                                فتح حساب المالك
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </section>

                        {subscriptions.last_page > 1 ? (
                            <section className="rounded-3xl border bg-card p-5">
                                <PaginationArabic meta={subscriptions} />
                            </section>
                        ) : null}
                    </>
                ) : (
                    <section className="rounded-3xl border border-dashed bg-card px-6 py-12 text-center">
                        <CreditCard className="mx-auto size-8 text-muted-foreground" />
                        <h2 className="mt-4 text-xl font-semibold">
                            لا توجد اشتراكات مطابقة
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            لم نجد اشتراكات تطابق البحث أو عوامل التصفية
                            الحالية.
                        </p>
                        <Button
                            className="mt-5"
                            variant="outline"
                            onClick={resetFilters}
                        >
                            مسح التصفية
                        </Button>
                    </section>
                )}
            </div>
        </>
    );
}

AdminSubscriptionsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminSubscriptionsIndexPage;
