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
    adminOrdersIndex,
    adminOrdersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminOrdersIndexPageProps } from "@/types/models/admin-order";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CircleDollarSign,
    Eye,
    Search,
    ShoppingCart,
    Truck,
    XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "الطلبات", href: adminOrdersIndex() },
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

function AdminOrdersIndexPage() {
    const {
        orders,
        filters: initialFilters,
        summary,
        status_options,
        payment_options,
    } = usePage<AdminOrdersIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminOrdersIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status === "all" ? undefined : filters.status,
                    payment_method:
                        filters.payment_method === "all"
                            ? undefined
                            : filters.payment_method,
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
            status: "all",
            payment_method: "all",
        };

        setFilters(cleared);
        startTransition(() => {
            router.get(
                adminOrdersIndex(),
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
            label: "إجمالي الطلبات",
            value: summary.total_orders,
            icon: ShoppingCart,
        },
        {
            label: "طلبات جديدة",
            value: summary.pending_orders,
            icon: Truck,
        },
        {
            label: "طلبات مكتملة",
            value: summary.completed_orders,
            icon: ShoppingCart,
        },
        {
            label: "طلبات ملغاة",
            value: summary.cancelled_orders,
            icon: XCircle,
        },
        {
            label: "إجمالي القيمة",
            value: formatCurrency(summary.total_value),
            icon: CircleDollarSign,
        },
    ];

    return (
        <>
            <Head title="إدارة الطلبات" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">الطلبات</h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            نظرة مركزية على جميع طلبات المنصة مع الفلترة حسب
                            الحالة وطريقة الدفع.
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
                                        setFilters((current) => ({
                                            ...current,
                                            search: event.target.value,
                                        }))
                                    }
                                    placeholder="رقم الطلب أو العميل أو المتجر"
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
                                        status: value,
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

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                الدفع
                            </span>
                            <Select
                                value={filters.payment_method}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        payment_method: value,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {payment_options.map((option) => (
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
                            قائمة الطلبات
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {orders.data.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[980px] text-sm">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="px-4 py-3 text-right">
                                                    الطلب
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    العميل
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    المتجر
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    الحالة
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    القيمة
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    إجراء
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.data.map((order) => (
                                                <tr
                                                    key={order.id}
                                                    className="border-b last:border-b-0"
                                                >
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-1">
                                                            <p className="font-semibold">
                                                                #{order.id}
                                                            </p>
                                                            <p className="text-muted-foreground">
                                                                {formatDate(
                                                                    order.created_at,
                                                                )}
                                                            </p>
                                                            <p className="text-muted-foreground">
                                                                {
                                                                    order.payment_method_label
                                                                }
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        {order.buyer_name}
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-2">
                                                            <p>{order.store_name}</p>
                                                            <Badge
                                                                variant={
                                                                    order.store_is_verified
                                                                        ? "default"
                                                                        : "outline"
                                                                }
                                                            >
                                                                {order.store_is_verified
                                                                    ? "متجر موثق"
                                                                    : "متجر غير موثق"}
                                                            </Badge>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <Badge variant="outline">
                                                            {order.status_label}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-1">
                                                            <p className="font-semibold">
                                                                {formatCurrency(
                                                                    order.total_amount,
                                                                )}
                                                            </p>
                                                            <p className="text-muted-foreground">
                                                                عناصر:{" "}
                                                                {order.items_count}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={adminOrdersShow(
                                                                    order.id,
                                                                )}
                                                            >
                                                                <Eye className="size-4" />
                                                                عرض
                                                            </Link>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {orders.last_page > 1 ? (
                                    <PaginationArabic meta={orders} />
                                ) : null}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-dashed px-6 py-12 text-center">
                                <ShoppingCart className="mx-auto size-8 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">
                                    لا توجد نتائج مطابقة
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    جرّب تعديل البحث أو الفلاتر الحالية.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminOrdersIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminOrdersIndexPage;
