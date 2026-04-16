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
    craftsmanProductsCreate,
    craftsmanProductsEdit,
    craftsmanProductsIndex,
    craftsmanProductsShow,
    craftsmanProductsToggleAvailability,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanProductSummary,
    ProductsIndexPageProps,
} from "@/types/models/product";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CirclePlus,
    Eye,
    Package2,
    PackageCheck,
    PackageX,
    PencilLine,
    Search,
    TimerReset,
    Trash2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "منتجات الحرفي", href: craftsmanProductsIndex() },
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

function ProductCard({ product }: { product: CraftsmanProductSummary }) {
    const toggleAvailability = () => {
        router.patch(
            craftsmanProductsToggleAvailability(product.id),
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const deleteProduct = () => {
        const confirmed = window.confirm(
            `هل تريد حذف المنتج "${product.title}"؟ لا يمكن التراجع بعد ذلك.`,
        );

        if (!confirmed) {
            return;
        }

        router.delete(craftsmanProductsShow(product.id), {
            preserveScroll: true,
        });
    };

    return (
        <Card className="h-full rounded-3xl border-border/70 transition hover:-translate-y-1 hover:shadow-lg">
            <div className="aspect-[4/3] overflow-hidden rounded-t-3xl border-b bg-muted">
                {product.primary_image_url ? (
                    <img
                        src={product.primary_image_url}
                        alt={product.title}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-100 via-background to-slate-100 text-sm font-medium text-muted-foreground">
                        لا توجد صورة بعد
                    </div>
                )}
            </div>
            <CardHeader className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                        <CardTitle className="text-lg leading-7">
                            {product.title}
                        </CardTitle>
                        <div className="flex flex-wrap gap-2">
                            <Badge
                                variant={
                                    product.is_active ? "default" : "secondary"
                                }
                            >
                                {product.is_active ? "مفعل" : "متوقف"}
                            </Badge>
                            {product.stock === 0 ? (
                                <Badge variant="destructive">نفد المخزون</Badge>
                            ) : null}
                        </div>
                    </div>
                    <div className="rounded-2xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                        {formatCurrency(product.price)}
                    </div>
                </div>

                <CardDescription className="flex flex-wrap gap-3 text-sm">
                    <span className="rounded-full border px-3 py-1">
                        {product.craft.name ?? "بدون تصنيف"}
                    </span>
                    <span className="rounded-full border px-3 py-1">
                        المخزون: {product.stock}
                    </span>
                    <span className="rounded-full border px-3 py-1">
                        التجهيز: {product.preparation_days} يوم
                    </span>
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Package2 className="size-4" />
                            حالة التوفر
                        </span>
                        <span className="font-medium">
                            {product.stock > 0
                                ? "متاح للطلب"
                                : "غير متاح حالياً"}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <TimerReset className="size-4" />
                            آخر تحديث
                        </span>
                        <span className="font-medium">
                            {formatDate(product.updated_at)}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={craftsmanProductsShow(product.id)}>
                            <Eye className="size-4" />
                            عرض
                        </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={craftsmanProductsEdit(product.id)}>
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
                        {product.is_active ? (
                            <PackageX className="size-4" />
                        ) : (
                            <PackageCheck className="size-4" />
                        )}
                        {product.is_active ? "إيقاف" : "تفعيل"}
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={deleteProduct}
                    >
                        <Trash2 className="size-4" />
                        حذف
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function CraftsmanProductsIndexPage() {
    const {
        products,
        filters: initialFilters,
        summary,
        flash,
    } = usePage<ProductsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                craftsmanProductsIndex(),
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
                craftsmanProductsIndex(),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const hasProducts = products.data.length > 0;

    const summaryCards = [
        {
            label: "إجمالي المنتجات",
            value: summary.total_products,
            icon: Package2,
        },
        {
            label: "المنتجات المفعلة",
            value: summary.active_products,
            icon: PackageCheck,
        },
        {
            label: "المنتجات المتوقفة",
            value: summary.inactive_products,
            icon: PackageX,
        },
        {
            label: "نفد مخزونها",
            value: summary.out_of_stock_products,
            icon: TimerReset,
        },
    ];

    return (
        <>
            <Head title="منتجات الحرفي" />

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
                            <h1 className="text-3xl font-semibold">منتجاتي</h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                أنشئ المنتجات، حدّث تفاصيلها، تحكم في تفعيلها،
                                وراجع المخزون من مكان واحد.
                            </p>
                        </div>

                        <Button size="lg" asChild>
                            <Link href={craftsmanProductsCreate()}>
                                <CirclePlus className="size-4" />
                                إضافة منتج
                            </Link>
                        </Button>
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
                                    placeholder="ابحث باسم المنتج أو الوصف"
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
                                        status: value as ProductsIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">مفعل</SelectItem>
                                    <SelectItem value="inactive">
                                        متوقف
                                    </SelectItem>
                                    <SelectItem value="out_of_stock">
                                        نفد المخزون
                                    </SelectItem>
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

                {hasProducts ? (
                    <>
                        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {products.data.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </section>

                        <section className="rounded-3xl border bg-card p-5">
                            <PaginationArabic meta={products} />
                        </section>
                    </>
                ) : (
                    <section className="rounded-3xl border border-dashed bg-card px-6 py-12 text-center">
                        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
                            <div className="rounded-full bg-amber-100 p-4 text-amber-700">
                                <PackageX className="size-7" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                لا توجد منتجات مطابقة حالياً
                            </h2>
                            <p className="text-sm leading-6 text-muted-foreground">
                                ابدأ بإضافة أول منتج إلى متجرك، أو عدّل عوامل
                                التصفية لإظهار نتائج أخرى.
                            </p>
                            <div className="flex flex-wrap justify-center gap-3">
                                <Button asChild>
                                    <Link href={craftsmanProductsCreate()}>
                                        <CirclePlus className="size-4" />
                                        إضافة منتج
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

CraftsmanProductsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanProductsIndexPage;
