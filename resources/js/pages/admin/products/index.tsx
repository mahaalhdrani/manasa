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
    adminProductsIndex,
    adminProductsShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminProductsIndexPageProps } from "@/types/models/admin-product";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Eye,
    Package,
    PackageCheck,
    PackageSearch,
    PackageX,
    Search,
    Store,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "المنتجات", href: adminProductsIndex() },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function AdminProductsIndexPage() {
    const { products, filters: initialFilters, summary, craft_options } =
        usePage<AdminProductsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminProductsIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status === "all" ? undefined : filters.status,
                    verification:
                        filters.verification === "all"
                            ? undefined
                            : filters.verification,
                    craft: filters.craft === "all" ? undefined : filters.craft,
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
        };

        setFilters(cleared);
        startTransition(() => {
            router.get(
                adminProductsIndex(),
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
            label: "إجمالي المنتجات",
            value: summary.total_products,
            icon: Package,
        },
        {
            label: "المنتجات النشطة",
            value: summary.active_products,
            icon: PackageCheck,
        },
        {
            label: "المنتجات الموقوفة",
            value: summary.inactive_products,
            icon: PackageX,
        },
        {
            label: "نفد مخزونها",
            value: summary.out_of_stock_products,
            icon: PackageSearch,
        },
        {
            label: "ضمن متاجر موثقة",
            value: summary.verified_store_products,
            icon: Store,
        },
    ];

    return (
        <>
            <Head title="إدارة المنتجات" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">المنتجات</h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            راقب كامل كتالوج المنصة، فرز المنتجات حسب التفعيل
                            أو المخزون أو التوثيق، وادخل إلى تفاصيل أي منتج.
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
                        className="grid gap-4 xl:grid-cols-[1fr_180px_180px_220px_auto_auto]"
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
                                    placeholder="المنتج أو المتجر أو المالك"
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
                                            value as AdminProductsIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">نشط</SelectItem>
                                    <SelectItem value="inactive">
                                        موقوف
                                    </SelectItem>
                                    <SelectItem value="out_of_stock">
                                        نفد المخزون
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
                                            value as AdminProductsIndexPageProps["filters"]["verification"],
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
                            قائمة المنتجات
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {products.data.length > 0 ? (
                            <>
                                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {products.data.map((product) => (
                                        <Card
                                            key={product.id}
                                            className="rounded-3xl border-border/70"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden rounded-t-3xl border-b bg-muted">
                                                {product.primary_image_url ? (
                                                    <img
                                                        src={
                                                            product.primary_image_url
                                                        }
                                                        alt={product.title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                                                        لا توجد صورة
                                                    </div>
                                                )}
                                            </div>
                                            <CardContent className="space-y-4 p-5">
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div className="space-y-2">
                                                        <h3 className="font-semibold">
                                                            {product.title}
                                                        </h3>
                                                        <p className="text-sm text-muted-foreground">
                                                            {product.craft_name ||
                                                                "بدون تصنيف"}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        variant={
                                                            product.is_active
                                                                ? "default"
                                                                : "destructive"
                                                        }
                                                    >
                                                        {product.is_active
                                                            ? "نشط"
                                                            : "موقوف"}
                                                    </Badge>
                                                </div>

                                                <div className="grid gap-2 text-sm text-muted-foreground">
                                                    <p>
                                                        السعر:{" "}
                                                        {formatCurrency(
                                                            product.price,
                                                        )}
                                                    </p>
                                                    <p>
                                                        المخزون: {product.stock}
                                                    </p>
                                                    <p>
                                                        المتجر:{" "}
                                                        {product.store.name}
                                                    </p>
                                                    <p>
                                                        المالك:{" "}
                                                        {product.store.owner_name}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <Badge variant="outline">
                                                        {product.store
                                                            .is_verified
                                                            ? "متجر موثق"
                                                            : "متجر غير موثق"}
                                                    </Badge>
                                                    <Badge variant="outline">
                                                        تقييم{" "}
                                                        {product.average_rating.toFixed(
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
                                                        href={adminProductsShow(
                                                            product.id,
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

                                {products.last_page > 1 ? (
                                    <PaginationArabic meta={products} />
                                ) : null}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-dashed px-6 py-12 text-center">
                                <PackageSearch className="mx-auto size-8 text-muted-foreground" />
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

AdminProductsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminProductsIndexPage;
