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
import { craftsmanOrdersIndex, craftsmanOrdersShow } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanOrderSummary,
    OrderStatus,
    OrdersIndexPageProps,
} from "@/types/models/order";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CalendarDays,
    CheckCircle2,
    CircleDollarSign,
    Clock3,
    Eye,
    Search,
    ShoppingCart,
    Truck,
    XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "طلبات الحرفي", href: craftsmanOrdersIndex() },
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
    status: OrderStatus,
): "default" | "secondary" | "destructive" | "outline" {
    switch (status) {
        case "completed":
            return "default";
        case "cancelled":
            return "destructive";
        case "pending":
            return "secondary";
        default:
            return "outline";
    }
}

function OrderCard({ order }: { order: CraftsmanOrderSummary }) {
    return (
        <Card className="h-full rounded-3xl border-border/70 transition hover:-translate-y-1 hover:shadow-lg">
            <CardHeader className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                            <Badge variant={statusBadgeVariant(order.status)}>
                                {order.status_label}
                            </Badge>
                            <Badge variant="outline">
                                {order.payment_method_label}
                            </Badge>
                        </div>
                        <CardTitle className="text-lg leading-7">
                            الطلب #{order.id}
                        </CardTitle>
                        <CardDescription className="text-sm">
                            {order.buyer.name ?? "عميل غير معروف"}
                        </CardDescription>
                    </div>

                    <div className="rounded-2xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                        {formatCurrency(order.total_amount)}
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <ShoppingCart className="size-4" />
                            العناصر
                        </span>
                        <span className="font-medium">
                            {order.items_count} عنصر / {order.total_quantity}{" "}
                            قطعة
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <CalendarDays className="size-4" />
                            تاريخ الطلب
                        </span>
                        <span className="font-medium">
                            {formatDate(order.created_at)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Clock3 className="size-4" />
                            موعد التنفيذ
                        </span>
                        <span className="font-medium">
                            {formatDate(order.scheduled_date)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Truck className="size-4" />
                            موقع التسليم
                        </span>
                        <span className="line-clamp-1 max-w-[60%] font-medium">
                            {order.location || "غير محدد"}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={craftsmanOrdersShow(order.id)}>
                            <Eye className="size-4" />
                            عرض التفاصيل
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function CraftsmanOrdersIndexPage() {
    const {
        orders,
        filters: initialFilters,
        summary,
        status_options,
        flash,
    } = usePage<OrdersIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                craftsmanOrdersIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status === "all" ? undefined : filters.status,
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
        };

        setFilters(clearedFilters);
        startTransition(() => {
            router.get(
                craftsmanOrdersIndex(),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const hasOrders = orders.data.length > 0;

    const summaryCards = [
        {
            label: "إجمالي الطلبات",
            value: summary.total_orders,
            icon: ShoppingCart,
        },
        {
            label: "طلبات جديدة",
            value: summary.pending_orders,
            icon: Clock3,
        },
        {
            label: "قيد التنفيذ",
            value: summary.active_orders,
            icon: Truck,
        },
        {
            label: "طلبات مكتملة",
            value: summary.completed_orders,
            icon: CheckCircle2,
        },
        {
            label: "الإيراد المكتمل",
            value: formatCurrency(summary.total_revenue),
            icon: CircleDollarSign,
        },
    ];

    return (
        <>
            <Head title="طلبات الحرفي" />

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
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">الطلبات</h1>
                        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                            تابع الطلبات الواردة إلى متجرك، راجع بيانات العميل،
                            وراقب حالة التنفيذ والتسليم من شاشة واحدة.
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
                        className="grid gap-4 lg:grid-cols-[1fr_220px_auto_auto]"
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
                                    placeholder="ابحث برقم الطلب أو اسم العميل أو بريده"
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
                                        status: value as OrdersIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {status_options.map((option) => (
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

                {hasOrders ? (
                    <>
                        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {orders.data.map((order) => (
                                <OrderCard key={order.id} order={order} />
                            ))}
                        </section>

                        <section className="rounded-3xl border bg-card p-5">
                            <PaginationArabic meta={orders} />
                        </section>
                    </>
                ) : (
                    <section className="rounded-3xl border border-dashed bg-card px-6 py-12 text-center">
                        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
                            <div className="rounded-full bg-amber-100 p-4 text-amber-700">
                                <XCircle className="size-7" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                لا توجد طلبات مطابقة حالياً
                            </h2>
                            <p className="text-sm leading-6 text-muted-foreground">
                                لم تصل طلبات توافق الفلاتر الحالية. جرّب مسح
                                البحث أو اختر حالة مختلفة.
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetFilters}
                            >
                                مسح التصفية
                            </Button>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

CraftsmanOrdersIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanOrdersIndexPage;
