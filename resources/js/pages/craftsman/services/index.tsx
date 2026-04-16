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
    craftsmanServicesCreate,
    craftsmanServicesEdit,
    craftsmanServicesIndex,
    craftsmanServicesShow,
    craftsmanServicesToggleAvailability,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanServiceSummary,
    ServicePriceType,
    ServicesIndexPageProps,
} from "@/types/models/service";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CheckCircle2,
    CircleDollarSign,
    CirclePlus,
    Clock3,
    Eye,
    PencilLine,
    Search,
    Trash2,
    Wrench,
    XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "خدمات الحرفي", href: craftsmanServicesIndex() },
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

function formatDuration(durationMinutes: number): string {
    const hours = Math.floor(durationMinutes / 60);
    const remainingMinutes = durationMinutes % 60;

    if (hours === 0) {
        return `${durationMinutes} دقيقة`;
    }

    if (remainingMinutes === 0) {
        return `${hours} ساعة`;
    }

    return `${hours} ساعة و${remainingMinutes} دقيقة`;
}

function formatServicePrice(
    priceType: ServicePriceType,
    basePrice: number,
): string {
    const amount = formatCurrency(basePrice);

    if (priceType === "hourly") {
        return `${amount} / ساعة`;
    }

    if (priceType === "negotiable") {
        return `يبدأ من ${amount}`;
    }

    return amount;
}

function ServiceCard({ service }: { service: CraftsmanServiceSummary }) {
    const toggleAvailability = () => {
        router.patch(
            craftsmanServicesToggleAvailability(service.id),
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const deleteService = () => {
        const confirmed = window.confirm(
            `هل تريد حذف الخدمة "${service.title}"؟ لا يمكن التراجع بعد ذلك.`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(craftsmanServicesShow(service.id), {
            preserveScroll: true,
        });
    };

    return (
        <Card className="h-full rounded-3xl border-border/70 transition hover:-translate-y-1 hover:shadow-lg">
            <CardHeader className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                            <Badge
                                variant={
                                    service.is_active ? "default" : "secondary"
                                }
                            >
                                {service.is_active ? "مفعلة" : "متوقفة"}
                            </Badge>
                            <Badge variant="outline">
                                {service.price_type_label}
                            </Badge>
                        </div>

                        <CardTitle className="text-lg leading-7">
                            {service.title}
                        </CardTitle>
                    </div>

                    <div className="rounded-2xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                        {formatServicePrice(
                            service.price_type,
                            service.base_price,
                        )}
                    </div>
                </div>

                <CardDescription className="flex flex-wrap gap-3 text-sm">
                    <span className="rounded-full border px-3 py-1">
                        {service.craft.name ?? "بدون تصنيف"}
                    </span>
                    <span className="rounded-full border px-3 py-1">
                        {formatDuration(service.duration_minutes)}
                    </span>
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Clock3 className="size-4" />
                            مدة التنفيذ
                        </span>
                        <span className="font-medium">
                            {formatDuration(service.duration_minutes)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Wrench className="size-4" />
                            آخر تحديث
                        </span>
                        <span className="font-medium">
                            {formatDate(service.updated_at)}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={craftsmanServicesShow(service.id)}>
                            <Eye className="size-4" />
                            عرض
                        </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={craftsmanServicesEdit(service.id)}>
                            <PencilLine className="size-4" />
                            تعديل
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={toggleAvailability}
                    >
                        {service.is_active ? "إيقاف" : "تفعيل"}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={deleteService}
                    >
                        <Trash2 className="size-4" />
                        حذف
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function CraftsmanServicesIndexPage() {
    const {
        services,
        filters: initialFilters,
        summary,
        price_type_options,
        flash,
    } = usePage<ServicesIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                craftsmanServicesIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status === "all" ? undefined : filters.status,
                    price_type:
                        filters.price_type === "all"
                            ? undefined
                            : filters.price_type,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const resetFilters = () => {
        const clearedFilters = {
            search: "",
            status: "all" as const,
            price_type: "all" as const,
        };

        setFilters(clearedFilters);
        startTransition(() => {
            router.get(
                craftsmanServicesIndex(),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const hasServices = services.data.length > 0;

    const summaryCards = [
        {
            label: "إجمالي الخدمات",
            value: summary.total_services,
            icon: Wrench,
        },
        {
            label: "الخدمات المفعلة",
            value: summary.active_services,
            icon: CheckCircle2,
        },
        {
            label: "الخدمات المتوقفة",
            value: summary.inactive_services,
            icon: XCircle,
        },
        {
            label: "تسعير بالساعة",
            value: summary.hourly_services,
            icon: Clock3,
        },
        {
            label: "قابلة للتفاوض",
            value: summary.negotiable_services,
            icon: CircleDollarSign,
        },
    ];

    return (
        <>
            <Head title="خدمات الحرفي" />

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
                            <h1 className="text-3xl font-semibold">خدماتي</h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                أنشئ خدماتك، حدّث تسعيرها ومدتها، وتحكم في
                                إتاحتها للعملاء من شاشة واحدة.
                            </p>
                        </div>

                        <Button size="lg" asChild>
                            <Link href={craftsmanServicesCreate()}>
                                <CirclePlus className="size-4" />
                                إضافة خدمة
                            </Link>
                        </Button>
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
                        className="grid gap-4 xl:grid-cols-[1fr_200px_200px_auto_auto]"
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
                                    placeholder="ابحث باسم الخدمة أو وصفها"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحالة</span>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        status: value as ServicesIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">
                                        مفعلة
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        متوقفة
                                    </SelectItem>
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
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        price_type:
                                            value as ServicesIndexPageProps["filters"]["price_type"],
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

                {hasServices ? (
                    <>
                        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {services.data.map((service) => (
                                <ServiceCard
                                    key={service.id}
                                    service={service}
                                />
                            ))}
                        </section>

                        <section className="rounded-3xl border bg-card p-5">
                            <PaginationArabic meta={services} />
                        </section>
                    </>
                ) : (
                    <section className="rounded-3xl border border-dashed bg-card px-6 py-12 text-center">
                        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
                            <div className="rounded-full bg-amber-100 p-4 text-amber-700">
                                <Wrench className="size-7" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                لا توجد خدمات مطابقة حالياً
                            </h2>
                            <p className="text-sm leading-6 text-muted-foreground">
                                ابدأ بإضافة أول خدمة إلى متجرك، أو غيّر معايير
                                البحث والتصفية لإظهار نتائج أخرى.
                            </p>
                            <div className="flex flex-wrap justify-center gap-3">
                                <Button asChild>
                                    <Link href={craftsmanServicesCreate()}>
                                        <CirclePlus className="size-4" />
                                        إضافة خدمة
                                    </Link>
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilters}
                                >
                                    مسح التصفية
                                </Button>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

CraftsmanServicesIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanServicesIndexPage;
