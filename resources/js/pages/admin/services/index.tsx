import PaginationArabic from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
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
    adminServicesIndex,
    adminServicesShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminServicesIndexPageProps } from "@/types/models/admin-service";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    Clock3,
    Eye,
    Search,
    Store,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "الخدمات", href: adminServicesIndex() },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function formatDuration(durationMinutes: number): string {
    if (durationMinutes < 60) {
        return `${durationMinutes} دقيقة`;
    }

    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    if (minutes === 0) {
        return `${hours} ساعة`;
    }

    return `${hours} ساعة و${minutes} دقيقة`;
}

function AdminServicesIndexPage() {
    const {
        services,
        filters: initialFilters,
        summary,
        craft_options,
        price_type_options,
    } = usePage<AdminServicesIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminServicesIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status === "all" ? undefined : filters.status,
                    verification:
                        filters.verification === "all"
                            ? undefined
                            : filters.verification,
                    craft: filters.craft === "all" ? undefined : filters.craft,
                    price_type:
                        filters.price_type === "all"
                            ? undefined
                            : filters.price_type,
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
        const cleared = {
            search: "",
            status: "all" as const,
            verification: "all" as const,
            craft: "all",
            price_type: "all",
        };

        setFilters(cleared);
        startTransition(() => {
            router.get(
                adminServicesIndex(),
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
            label: "إجمالي الخدمات",
            value: summary.total_services,
            icon: Wrench,
        },
        {
            label: "الخدمات النشطة",
            value: summary.active_services,
            icon: BadgeCheck,
        },
        {
            label: "الخدمات الموقوفة",
            value: summary.inactive_services,
            icon: Wrench,
        },
        {
            label: "ضمن متاجر موثقة",
            value: summary.verified_store_services,
            icon: Store,
        },
        {
            label: "قابلة للتفاوض",
            value: summary.negotiable_services,
            icon: Wrench,
        },
    ];

    return (
        <>
            <Head title="إدارة الخدمات" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">الخدمات</h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            راقب خدمات الحرفيين على مستوى المنصة مع الفلترة حسب
                            التوثيق ونوع التسعير والحرفة والحالة.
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
                        className="grid gap-4 xl:grid-cols-[1fr_180px_180px_220px_220px_auto_auto]"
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
                                        setFilters((current) => ({
                                            ...current,
                                            search: event.target.value,
                                        }))
                                    }
                                    placeholder="الخدمة أو المتجر أو المالك"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحالة</span>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        status:
                                            value as AdminServicesIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">نشطة</SelectItem>
                                    <SelectItem value="inactive">
                                        موقوفة
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">التوثيق</span>
                            <Select
                                value={filters.verification}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        verification:
                                            value as AdminServicesIndexPageProps["filters"]["verification"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="verified">
                                        متجر موثق
                                    </SelectItem>
                                    <SelectItem value="unverified">
                                        متجر غير موثق
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحرفة</span>
                            <Select
                                value={filters.craft}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        craft: value,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {craft_options.map((option) => (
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
                            <span className="text-sm font-medium">
                                نوع التسعير
                            </span>
                            <Select
                                value={filters.price_type}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        price_type: value,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {price_type_options.map((option) => (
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

                        <div className="flex items-end">
                            <Button type="submit" disabled={isPending}>
                                تطبيق
                            </Button>
                        </div>

                        <div className="flex items-end">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isPending}
                                onClick={resetFilters}
                            >
                                إعادة ضبط
                            </Button>
                        </div>
                    </form>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            قائمة الخدمات
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {services.data.length > 0 ? (
                            <>
                                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {services.data.map((service) => (
                                        <Card
                                            key={service.id}
                                            className="rounded-3xl border-border/70"
                                        >
                                            <CardContent className="space-y-4 p-5">
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div className="space-y-2">
                                                        <h3 className="font-semibold">
                                                            {service.title}
                                                        </h3>
                                                        <p className="text-sm text-muted-foreground">
                                                            {service.craft_name ||
                                                                "بدون تصنيف"}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        variant={
                                                            service.is_active
                                                                ? "default"
                                                                : "destructive"
                                                        }
                                                    >
                                                        {service.is_active
                                                            ? "نشطة"
                                                            : "موقوفة"}
                                                    </Badge>
                                                </div>

                                                <div className="grid gap-2 text-sm text-muted-foreground">
                                                    <p>
                                                        السعر:{" "}
                                                        {formatCurrency(
                                                            service.base_price,
                                                        )}
                                                    </p>
                                                    <p>
                                                        نوع التسعير:{" "}
                                                        {
                                                            service.price_type_label
                                                        }
                                                    </p>
                                                    <p className="inline-flex items-center gap-2">
                                                        <Clock3 className="size-4" />
                                                        {formatDuration(
                                                            service.duration_minutes,
                                                        )}
                                                    </p>
                                                    <p>
                                                        المتجر:{" "}
                                                        {service.store.name}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <Badge variant="outline">
                                                        {service.store
                                                            .is_verified
                                                            ? "متجر موثق"
                                                            : "متجر غير موثق"}
                                                    </Badge>
                                                    <Badge variant="outline">
                                                        تقييم{" "}
                                                        {service.average_rating.toFixed(
                                                            1,
                                                        )}
                                                    </Badge>
                                                </div>

                                                <Button
                                                    variant="outline"
                                                    className="w-full"
                                                    asChild
                                                >
                                                    <Link
                                                        href={adminServicesShow(
                                                            service.id,
                                                        )}
                                                    >
                                                        <Eye className="size-4" />
                                                        عرض التفاصيل
                                                    </Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>

                                {services.last_page > 1 ? (
                                    <PaginationArabic meta={services} />
                                ) : null}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-dashed px-6 py-12 text-center">
                                <Wrench className="mx-auto size-8 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">
                                    لا توجد نتائج مطابقة
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    جرّب تعديل الفلاتر أو مسح البحث.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminServicesIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminServicesIndexPage;
