import PaginationArabic from "@/components/pagination";
import { PublicPageShell } from "@/components/front/public-page-shell";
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
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCart,
    frontCustomerOrdersIndex,
    frontCustomerOrdersShow,
} from "@/routes";
import type { CustomerOrdersIndexPageProps } from "@/types/models/customer-order";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CalendarDays,
    PackageCheck,
    ReceiptText,
    Search,
    ShoppingBag,
    Store,
} from "lucide-react";
import {
    useEffect,
    useMemo,
    useState,
    useTransition,
    type ReactNode,
} from "react";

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

function statusBadgeClass(status: string): string {
    switch (status) {
        case "completed":
            return "bg-emerald-100 text-emerald-700 hover:bg-emerald-100";
        case "cancelled":
            return "bg-rose-100 text-rose-700 hover:bg-rose-100";
        case "pending":
            return "bg-amber-100 text-amber-700 hover:bg-amber-100";
        default:
            return "bg-slate-100 text-slate-700 hover:bg-slate-100";
    }
}

function CustomerOrdersIndexPage() {
    const {
        orders,
        filters: initialFilters,
        status_options,
        flash,
    } = usePage<CustomerOrdersIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const totalValue = useMemo(
        () =>
            orders.data.reduce(
                (sum, order) => sum + Number(order.total_amount),
                0,
            ),
        [orders.data],
    );

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                frontCustomerOrdersIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status !== "all" ? filters.status : undefined,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const buildPageUrl = (page: number): string => {
        const params = new URLSearchParams();

        if (initialFilters.search) {
            params.set("search", initialFilters.search);
        }

        if (initialFilters.status !== "all") {
            params.set("status", initialFilters.status);
        }

        params.set("page", String(page));

        return `${frontCustomerOrdersIndex()}?${params.toString()}`;
    };

    return (
        <>
            <Head title="طلباتي" />

            <PublicPageShell
                title="طلباتي"
                description="كل الطلبات التي أنشأتها من الواجهة العامة تظهر هنا، مع حالة كل طلب، المتجر المرتبط به، وتفاصيل التنفيذ."
                badgeLabel="متابعة العميل"
                badgeIcon={PackageCheck}
                breadcrumbs={[{ title: "طلباتي" }]}
                actions={
                    <>
                        <Button variant="outline" asChild>
                            <Link href={frontCart()}>العودة إلى السلة</Link>
                        </Button>
                    </>
                }
            >
                {flash?.success ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {flash.success}
                    </div>
                ) : null}

                <section className="grid gap-4 md:grid-cols-3">
                    <Card className="rounded-3xl border-border/70">
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                <ReceiptText className="size-6" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold">
                                    {orders.total}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    إجمالي الطلبات
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
                                <ShoppingBag className="size-6" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold">
                                    {orders.data.length}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    طلبات هذه الصفحة
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                                <Store className="size-6" />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold">
                                    {formatCurrency(totalValue)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    قيمة الطلبات المعروضة
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle>تصفية الطلبات</CardTitle>
                        <CardDescription>
                            ابحث برقم الطلب أو اسم المتجر، أو فلتر حسب الحالة.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                applyFilters();
                            }}
                            className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px_auto]"
                        >
                            <div className="relative">
                                <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={filters.search}
                                    onChange={(event) =>
                                        setFilters((current) => ({
                                            ...current,
                                            search: event.target.value,
                                        }))
                                    }
                                    className="pr-10"
                                    placeholder="ابحث برقم الطلب أو اسم المتجر..."
                                />
                            </div>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        status: value as typeof current.status,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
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
                            <Button type="submit" disabled={isPending}>
                                {isPending ? "جارٍ التحديث..." : "تطبيق"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <section className="grid gap-4">
                    {orders.data.length > 0 ? (
                        orders.data.map((order) => (
                            <Card
                                key={order.id}
                                className="rounded-3xl border-border/70"
                            >
                                <CardContent className="grid gap-5 p-6 lg:grid-cols-[1fr_auto] lg:items-center">
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                className={statusBadgeClass(
                                                    order.status,
                                                )}
                                            >
                                                {order.status_label}
                                            </Badge>
                                            <Badge variant="outline">
                                                {order.payment_method_label}
                                            </Badge>
                                        </div>

                                        <div className="space-y-2">
                                            <h2 className="text-xl font-semibold">
                                                الطلب #{order.id}
                                            </h2>
                                            <p className="text-sm text-muted-foreground">
                                                لدى متجر{" "}
                                                <span className="font-medium text-foreground">
                                                    {order.store.name ??
                                                        "غير معروف"}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                            <span className="inline-flex items-center gap-1.5">
                                                <ShoppingBag className="size-4" />
                                                {order.items_count} عناصر /{" "}
                                                {order.total_quantity} وحدات
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays className="size-4" />
                                                {formatDate(order.created_at)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-4 text-right">
                                        <div>
                                            <p className="text-sm text-muted-foreground">
                                                الإجمالي
                                            </p>
                                            <p className="text-2xl font-semibold text-amber-900">
                                                {formatCurrency(
                                                    order.total_amount,
                                                )}
                                            </p>
                                        </div>
                                        <Button asChild>
                                            <Link
                                                href={frontCustomerOrdersShow(
                                                    order.id,
                                                )}
                                            >
                                                عرض التفاصيل
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card className="rounded-3xl border-border/70">
                            <CardContent className="py-14 text-center text-muted-foreground">
                                لا توجد طلبات مطابقة حاليًا.
                            </CardContent>
                        </Card>
                    )}
                </section>

                {orders.last_page > 1 ? (
                    <div className="flex justify-center">
                        <PaginationArabic
                            meta={orders}
                            buildUrl={buildPageUrl}
                        />
                    </div>
                ) : null}
            </PublicPageShell>
        </>
    );
}

CustomerOrdersIndexPage.layout = (page: ReactNode) => (
    <GuestLayout>{page}</GuestLayout>
);

export default CustomerOrdersIndexPage;
