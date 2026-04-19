import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import { adminDashboard, adminReportsSales } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminSalesReportPageProps } from "@/types/models/admin-report";
import { Head, usePage } from "@inertiajs/react";
import {
    CircleDollarSign,
    CreditCard,
    ShoppingCart,
    Truck,
} from "lucide-react";
import type { ReactNode } from "react";
import ReportNavigation from "./report-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "تقارير المبيعات", href: adminReportsSales() },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function AdminSalesReportPage() {
    const { summary, monthly_sales, payment_breakdown, top_orders } =
        usePage<AdminSalesReportPageProps>().props;
    const maxMonthlyValue = Math.max(...monthly_sales.map((entry) => entry.value), 1);

    const summaryCards = [
        {
            label: "إجمالي الطلبات",
            value: summary.total_orders,
            icon: ShoppingCart,
        },
        {
            label: "الطلبات المكتملة",
            value: summary.completed_orders,
            icon: Truck,
        },
        {
            label: "إيراد الشهر",
            value: formatCurrency(summary.current_month_revenue),
            icon: CircleDollarSign,
        },
        {
            label: "متوسط الطلب",
            value: formatCurrency(summary.average_order_value),
            icon: CreditCard,
        },
    ];

    return (
        <>
            <Head title="تقارير المبيعات" />

            <div className="space-y-6">
                <ReportNavigation />

                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">
                            تقارير المبيعات
                        </h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            ملخص شامل لحركة الطلبات والإيرادات الشهرية وطرق
                            الدفع المستخدمة عبر المنصة.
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
                                المبيعات الشهرية
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {monthly_sales.map((entry) => (
                                <div key={entry.label}>
                                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                        <span>{entry.label}</span>
                                        <span>{formatCurrency(entry.value)}</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-amber-500"
                                            style={{
                                                width: `${(entry.value / maxMonthlyValue) * 100}%`,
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
                                طرق الدفع
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {payment_breakdown.map((entry) => (
                                <div
                                    key={entry.label}
                                    className="rounded-2xl border bg-muted/20 px-4 py-4"
                                >
                                    <p className="font-semibold">{entry.label}</p>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {entry.orders_count} طلب
                                    </p>
                                    <p className="mt-2 font-medium">
                                        {formatCurrency(entry.total_value)}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            أعلى الطلبات قيمة
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {top_orders.map((order) => (
                            <div
                                key={order.id}
                                className="rounded-2xl border bg-muted/20 px-4 py-4"
                            >
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline">
                                        {order.status_label}
                                    </Badge>
                                </div>
                                <p className="mt-3 font-semibold">
                                    الطلب #{order.id}
                                </p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {order.buyer_name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {order.store_name}
                                </p>
                                <p className="mt-3 font-medium">
                                    {formatCurrency(order.total_amount)}
                                </p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminSalesReportPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminSalesReportPage;
