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
    adminReportsSubscriptions,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminSubscriptionsReportPageProps } from "@/types/models/admin-report";
import { Head, usePage } from "@inertiajs/react";
import { CircleDollarSign, CreditCard } from "lucide-react";
import type { ReactNode } from "react";
import ReportNavigation from "./report-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "تقارير الاشتراكات", href: adminReportsSubscriptions() },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function AdminSubscriptionsReportPage() {
    const { summary, package_breakdown, expiring_subscriptions, recent_subscriptions } =
        usePage<AdminSubscriptionsReportPageProps>().props;

    const summaryCards = [
        {
            label: "إجمالي الاشتراكات",
            value: summary.total_subscriptions,
            icon: CreditCard,
        },
        {
            label: "الاشتراكات النشطة",
            value: summary.active_subscriptions,
            icon: CreditCard,
        },
        {
            label: "تنتهي قريبًا",
            value: summary.expiring_subscriptions,
            icon: CreditCard,
        },
        {
            label: "إجمالي الإيراد",
            value: formatCurrency(summary.total_revenue),
            icon: CircleDollarSign,
        },
    ];

    return (
        <>
            <Head title="تقارير الاشتراكات" />

            <div className="space-y-6">
                <ReportNavigation />

                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">
                            تقارير الاشتراكات
                        </h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            توزيع الباقات، الاشتراكات القريبة من الانتهاء،
                            وإيرادات الاشتراكات على مستوى المنصة.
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

                <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                توزيع الباقات
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {package_breakdown.map((entry) => (
                                <div
                                    key={entry.package}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <p className="font-semibold">{entry.label}</p>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {entry.count} اشتراك
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {formatCurrency(entry.revenue)}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                اشتراكات تنتهي قريبًا
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {expiring_subscriptions.map((subscription) => (
                                <div
                                    key={subscription.id}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="secondary">
                                            {subscription.package_label}
                                        </Badge>
                                    </div>
                                    <p className="mt-3 font-semibold">
                                        {subscription.store_name}
                                    </p>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        ينتهي في {subscription.end_date}
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {formatCurrency(subscription.amount)}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            أحدث الاشتراكات
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {recent_subscriptions.map((subscription) => (
                            <div
                                key={subscription.id}
                                className="rounded-2xl border bg-muted/20 px-4 py-4"
                            >
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        variant={
                                            subscription.is_active
                                                ? "default"
                                                : "outline"
                                        }
                                    >
                                        {subscription.is_active
                                            ? "نشط"
                                            : "غير نشط"}
                                    </Badge>
                                </div>
                                <p className="mt-3 font-semibold">
                                    {subscription.store_name}
                                </p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {subscription.package_label}
                                </p>
                                <p className="mt-2 font-medium">
                                    {formatCurrency(subscription.amount)}
                                </p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminSubscriptionsReportPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminSubscriptionsReportPage;
