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
    adminReportsCraftsmenActivity,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminCraftsmenActivityReportPageProps } from "@/types/models/admin-report";
import { Head, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    BriefcaseBusiness,
    Star,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import ReportNavigation from "./report-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    {
        title: "نشاط الحرفيين",
        href: adminReportsCraftsmenActivity(),
    },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function AdminCraftsmenActivityReportPage() {
    const { summary, top_craftsmen, craft_breakdown } =
        usePage<AdminCraftsmenActivityReportPageProps>().props;

    const summaryCards = [
        {
            label: "إجمالي الحرفيين",
            value: summary.total_craftsmen,
            icon: BriefcaseBusiness,
        },
        {
            label: "الحسابات النشطة",
            value: summary.active_craftsmen,
            icon: BadgeCheck,
        },
        {
            label: "المتاجر الموثقة",
            value: summary.verified_stores,
            icon: BadgeCheck,
        },
        {
            label: "اشتراكات نشطة",
            value: summary.active_subscriptions,
            icon: Star,
        },
    ];

    return (
        <>
            <Head title="نشاط الحرفيين" />

            <div className="space-y-6">
                <ReportNavigation />

                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">
                            نشاط الحرفيين
                        </h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            أفضل الحرفيين أداءً، مستوى التوثيق، توزيع الحرف،
                            ومؤشرات النشاط داخل المتاجر.
                        </p>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
                                أفضل الحرفيين أداءً
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {top_craftsmen.map((craftsman) => (
                                <div
                                    key={craftsman.id}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="font-semibold">
                                                {craftsman.name}
                                            </p>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {craftsman.store_name ||
                                                    "لا يوجد متجر"}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <Badge
                                                variant={
                                                    craftsman.store_is_verified
                                                        ? "default"
                                                        : "outline"
                                                }
                                            >
                                                {craftsman.store_is_verified
                                                    ? "موثق"
                                                    : "غير موثق"}
                                            </Badge>
                                            {craftsman.has_active_subscription ? (
                                                <Badge variant="secondary">
                                                    اشتراك نشط
                                                </Badge>
                                            ) : null}
                                        </div>
                                    </div>
                                    <div className="mt-4 grid gap-2 text-sm text-muted-foreground md:grid-cols-3">
                                        <span>
                                            الطلبات: {craftsman.orders_count}
                                        </span>
                                        <span>
                                            التقييمات:{" "}
                                            {craftsman.reviews_count}
                                        </span>
                                        <span>
                                            المتوسط:{" "}
                                            {craftsman.average_rating.toFixed(1)}
                                        </span>
                                    </div>
                                    <p className="mt-3 font-medium">
                                        الإيراد:{" "}
                                        {formatCurrency(
                                            craftsman.total_revenue,
                                        )}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                توزيع الحرف
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {craft_breakdown.map((craft) => (
                                <div
                                    key={craft.id}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <p className="font-semibold">{craft.name}</p>
                                    <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
                                        <span>
                                            منتجات: {craft.products_count}
                                        </span>
                                        <span>
                                            خدمات: {craft.services_count}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>
            </div>
        </>
    );
}

AdminCraftsmenActivityReportPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminCraftsmenActivityReportPage;
