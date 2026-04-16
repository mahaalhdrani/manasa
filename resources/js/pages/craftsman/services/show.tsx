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
    craftsmanServicesEdit,
    craftsmanServicesIndex,
    craftsmanServicesShow,
    craftsmanServicesToggleAvailability,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    ServicePriceType,
    ServiceShowPageProps,
} from "@/types/models/service";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarDays,
    CircleDollarSign,
    Clock3,
    PencilLine,
    Store,
    Trash2,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "خدمات الحرفي", href: craftsmanServicesIndex() },
    { title: "تفاصيل الخدمة", href: "/craftsman/services/show" },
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

function CraftsmanServicesShowPage() {
    const { service, flash } = usePage<ServiceShowPageProps>().props;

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
            `هل تريد حذف الخدمة "${service.title}"؟`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(craftsmanServicesShow(service.id));
    };

    return (
        <>
            <Head title={service.title} />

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
                                    variant={
                                        service.is_active
                                            ? "default"
                                            : "secondary"
                                    }
                                >
                                    {service.is_active ? "مفعلة" : "متوقفة"}
                                </Badge>
                                <Badge variant="outline">
                                    {service.price_type_label}
                                </Badge>
                                <Badge variant="outline">
                                    {service.craft.name ?? "بدون تصنيف"}
                                </Badge>
                            </div>

                            <div>
                                <h1 className="text-3xl font-semibold">
                                    {service.title}
                                </h1>
                                <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
                                    {service.description ||
                                        "لا يوجد وصف مضاف لهذه الخدمة بعد."}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">
                                السعر الحالي
                            </p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatServicePrice(
                                    service.price_type,
                                    service.base_price,
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button asChild>
                            <Link href={craftsmanServicesEdit(service.id)}>
                                <PencilLine className="size-4" />
                                تعديل الخدمة
                            </Link>
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={toggleAvailability}
                        >
                            {service.is_active
                                ? "إيقاف الخدمة"
                                : "تفعيل الخدمة"}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteService}
                        >
                            <Trash2 className="size-4" />
                            حذف الخدمة
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={craftsmanServicesIndex()}>
                                <ArrowLeft className="size-4" />
                                العودة للخدمات
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="grid gap-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>نبذة عن الخدمة</CardTitle>
                                <CardDescription>
                                    الوصف الذي يساعد العميل على فهم الخدمة قبل
                                    الطلب.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-2xl border bg-muted/20 px-5 py-5 text-sm leading-7 text-muted-foreground">
                                    {service.description ||
                                        "لم تتم إضافة وصف لهذه الخدمة حتى الآن."}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>تفاصيل العرض</CardTitle>
                                <CardDescription>
                                    المعلومات الأساسية التي تظهر للعميل عند
                                    استعراض الخدمة.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-3 md:grid-cols-2">
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                        <Wrench className="size-4" />
                                        الحرفة
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {service.craft.name ?? "غير متوفرة"}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                        <CircleDollarSign className="size-4" />
                                        آلية التسعير
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {service.price_type_label}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                        <CircleDollarSign className="size-4" />
                                        السعر الأساسي
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {formatServicePrice(
                                            service.price_type,
                                            service.base_price,
                                        )}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                        <Clock3 className="size-4" />
                                        مدة التنفيذ
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {formatDuration(
                                            service.duration_minutes,
                                        )}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>بيانات التشغيل</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <Wrench className="size-4" />
                                        الحالة
                                    </span>
                                    <span className="font-medium">
                                        {service.is_active ? "مفعلة" : "متوقفة"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        أضيفت بتاريخ
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(service.created_at)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        آخر تحديث
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(service.updated_at)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>المتجر المرتبط</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div className="flex items-start gap-3 rounded-2xl border bg-muted/20 px-4 py-4">
                                    <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                        <Store className="size-5" />
                                    </div>
                                    <div>
                                        <p className="font-medium">
                                            {service.store.name}
                                        </p>
                                        <p className="mt-1 leading-6 text-muted-foreground">
                                            {service.store.description ||
                                                "لا يوجد وصف محفوظ للمتجر."}
                                        </p>
                                        <p className="mt-2 text-xs text-muted-foreground">
                                            حالة التوثيق:{" "}
                                            {service.store.is_verified
                                                ? "موثق"
                                                : "غير موثق"}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </div>
        </>
    );
}

CraftsmanServicesShowPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanServicesShowPage;
