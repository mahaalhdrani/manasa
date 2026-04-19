import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminServicesIndex,
    adminServicesShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminServiceShowPageProps } from "@/types/models/admin-service";
import { Head, usePage } from "@inertiajs/react";
import { Clock3, Star, Store, Wrench } from "lucide-react";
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

function AdminServicesShowPage() {
    const { service } = usePage<AdminServiceShowPageProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "الخدمات", href: adminServicesIndex() },
        { title: service.title, href: adminServicesShow(service.id) },
    ];

    const page = (
        <>
            <Head title={service.title} />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        service.is_active
                                            ? "default"
                                            : "destructive"
                                    }
                                >
                                    {service.is_active ? "نشطة" : "موقوفة"}
                                </Badge>
                                <Badge variant="outline">
                                    {service.price_type_label}
                                </Badge>
                                <Badge variant="outline">
                                    {service.craft.name}
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                {service.title}
                            </h1>
                            <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                                {service.description ||
                                    "لا يوجد وصف محفوظ لهذه الخدمة."}
                            </p>
                        </div>

                        <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                            <p className="text-sm text-amber-700">
                                السعر الأساسي
                            </p>
                            <p className="mt-1 text-3xl font-semibold text-amber-900">
                                {formatCurrency(service.base_price)}
                            </p>
                            <p className="mt-1 text-sm text-amber-800/80">
                                {formatDuration(service.duration_minutes)}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                معلومات المتجر
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="inline-flex items-center gap-2 font-semibold">
                                    <Store className="size-4 text-muted-foreground" />
                                    {service.store.name}
                                </p>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {service.store.description ||
                                        "لا يوجد وصف محفوظ للمتجر."}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="font-medium">
                                    {service.store.owner_name}
                                </p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {service.store.owner_email ||
                                        "لا يوجد بريد"}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {service.store.owner_phone ||
                                        "لا يوجد هاتف"}
                                </p>
                            </div>
                            <Badge
                                variant={
                                    service.store.is_verified
                                        ? "default"
                                        : "outline"
                                }
                            >
                                {service.store.is_verified
                                    ? "متجر موثق"
                                    : "متجر غير موثق"}
                            </Badge>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                تفاصيل الخدمة
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3 md:grid-cols-2">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                    <Wrench className="size-4" />
                                    الحرفة
                                </p>
                                <p className="mt-2 font-medium">
                                    {service.craft.name}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                    <Clock3 className="size-4" />
                                    المدة
                                </p>
                                <p className="mt-2 font-medium">
                                    {formatDuration(service.duration_minutes)}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    تاريخ الإنشاء
                                </p>
                                <p className="mt-2 font-medium">
                                    {formatDate(service.created_at)}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    آخر تحديث
                                </p>
                                <p className="mt-2 font-medium">
                                    {formatDate(service.updated_at)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">التقييمات</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">
                                عدد التقييمات: {service.reviews_summary.count}
                            </Badge>
                            <Badge variant="outline">
                                المتوسط:{" "}
                                {service.reviews_summary.average_rating.toFixed(
                                    1,
                                )}
                            </Badge>
                        </div>

                        {service.reviews.length > 0 ? (
                            <div className="grid gap-4">
                                {service.reviews.map((review) => (
                                    <div
                                        key={review.id}
                                        className="rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold">
                                                    {review.reviewer_name}
                                                </p>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {formatDate(
                                                        review.created_at,
                                                    )}
                                                </p>
                                            </div>
                                            <Badge variant="secondary">
                                                <Star className="size-4 fill-amber-400 text-amber-400" />
                                                {review.rating}/5
                                            </Badge>
                                        </div>
                                        <p className="mt-4 leading-7">
                                            {review.comment}
                                        </p>
                                        {review.reply ? (
                                            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-7 text-emerald-800">
                                                {review.reply}
                                            </div>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                لا توجد تقييمات لهذه الخدمة بعد.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminServicesShowPage.layout = (page: ReactNode) => page;

export default AdminServicesShowPage;
