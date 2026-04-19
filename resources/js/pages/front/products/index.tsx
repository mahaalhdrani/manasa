import PaginationArabic from "@/components/pagination";
import { PublicPageShell } from "@/components/front/public-page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    frontCartStoreItem,
    frontCraftsmanShow,
    frontCraftsmenIndex,
    frontProductsIndex,
    frontProductsShow,
    home,
} from "@/routes";
import type {
    FrontProductCard,
    FrontProductsIndexPageProps,
} from "@/types/models/front-product";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    Box,
    Filter,
    MapPin,
    Search,
    ShoppingBag,
    Star,
    Store,
    TimerReset,
} from "lucide-react";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function ProductCard({ product }: { product: FrontProductCard }) {
    const addToCart = () => {
        router.post(
            frontCartStoreItem(),
            {
                item_type: "product",
                item_id: product.id,
                quantity: 1,
            },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <Card className="overflow-hidden rounded-3xl border-border/70 transition-all hover:-translate-y-1 hover:shadow-xl">
            <Link href={frontProductsShow(product.id)} className="block">
                <div
                    className="h-64 w-full bg-cover bg-center"
                    style={{
                        backgroundImage: product.image_url
                            ? `url(${product.image_url})`
                            : "linear-gradient(135deg, rgba(254,243,199,1), rgba(255,255,255,1), rgba(224,242,254,1))",
                    }}
                />
            </Link>

            <CardContent className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{product.craft_name}</Badge>
                    {product.store.is_verified ? (
                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                            <BadgeCheck className="size-3.5" />
                            متجر موثق
                        </Badge>
                    ) : null}
                    <Badge
                        variant={product.is_in_stock ? "outline" : "secondary"}
                    >
                        {product.is_in_stock ? "متوفر" : "نفد المخزون"}
                    </Badge>
                </div>

                <div className="space-y-2">
                    <Link href={frontProductsShow(product.id)}>
                        <h3 className="text-xl font-bold text-foreground transition hover:text-primary">
                            {product.title}
                        </h3>
                    </Link>
                    <p className="line-clamp-3 text-sm leading-7 text-muted-foreground">
                        {product.description}
                    </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <p className="text-2xl font-semibold text-amber-700">
                        {formatCurrency(product.price)}
                    </p>
                    <div className="text-right text-sm text-muted-foreground">
                        <p className="flex items-center gap-1">
                            <TimerReset className="size-4" />
                            {product.preparation_days} يوم
                        </p>
                    </div>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                    <Link
                        href={
                            product.store.id
                                ? frontCraftsmanShow(product.store.id)
                                : frontCraftsmenIndex()
                        }
                        className="flex items-center gap-2 transition hover:text-primary"
                    >
                        <Store className="size-4" />
                        {product.store.name}
                    </Link>
                    <p className="flex items-center gap-2">
                        <MapPin className="size-4" />
                        {product.store.location}
                    </p>
                    <div className="flex items-center gap-2">
                        <Star className="size-4 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-foreground">
                            {product.average_rating.toFixed(1)}
                        </span>
                        <span>({product.reviews_count} تقييم)</span>
                    </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                    <Button variant="outline" asChild>
                        <Link href={frontProductsShow(product.id)}>
                            عرض المنتج
                        </Link>
                    </Button>
                    <Button
                        type="button"
                        onClick={addToCart}
                        disabled={!product.is_in_stock}
                    >
                        أضف إلى السلة
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function FrontProductsIndexPage() {
    const {
        products,
        filters: initialFilters,
        crafts,
        summary,
        flash,
    } = usePage<FrontProductsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const stats = [
        { label: "إجمالي المنتجات", value: summary.total_products },
        { label: "منتجات متوفرة", value: summary.in_stock_products },
        { label: "متاجر موثقة", value: summary.verified_stores },
        { label: "تصنيفات نشطة", value: summary.crafts_count },
    ];

    const resultLabel = useMemo(() => {
        if (products.total === 0) {
            return "لا توجد منتجات مطابقة حالياً";
        }

        return `عرض ${products.data.length} من ${products.total} منتج`;
    }, [products.data.length, products.total]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                frontProductsIndex(),
                {
                    search: filters.search || undefined,
                    craft: filters.craft || undefined,
                    verified:
                        filters.verified === "verified"
                            ? "verified"
                            : undefined,
                    availability:
                        filters.availability === "in-stock"
                            ? "in-stock"
                            : undefined,
                    sort:
                        filters.sort !== "recommended"
                            ? filters.sort
                            : undefined,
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
        const clearedFilters: FrontProductsIndexPageProps["filters"] = {
            search: "",
            craft: "",
            verified: "all",
            availability: "all",
            sort: "recommended",
        };

        setFilters(clearedFilters);

        startTransition(() => {
            router.get(
                frontProductsIndex(),
                {},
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

        if (initialFilters.craft) {
            params.set("craft", initialFilters.craft);
        }

        if (initialFilters.verified === "verified") {
            params.set("verified", "verified");
        }

        if (initialFilters.availability === "in-stock") {
            params.set("availability", "in-stock");
        }

        if (initialFilters.sort !== "recommended") {
            params.set("sort", initialFilters.sort);
        }

        params.set("page", String(page));

        return `${frontProductsIndex()}?${params.toString()}`;
    };

    return (
        <>
            <Head title="المنتجات" />

            <PublicPageShell
                title="دليل المنتجات الحرفية"
                description="استكشف المنتجات المنشورة من الحرفيين النشطين على المنصة، مع إمكانية البحث والفرز والانتقال السريع إلى صفحة المنتج أو المتجر."
                badgeLabel="واجهة المنتجات"
                badgeIcon={ShoppingBag}
                breadcrumbs={[{ title: "المنتجات" }]}
                actions={
                    <>
                        <Button asChild>
                            <Link href={frontCraftsmenIndex()}>
                                استكشاف الحرفيين
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={home()}>العودة للرئيسية</Link>
                        </Button>
                    </>
                }
            >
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

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {stats.map((item) => (
                        <Card
                            key={item.label}
                            className="rounded-3xl border-border/70"
                        >
                            <CardContent className="p-5">
                                <p className="text-sm text-muted-foreground">
                                    {item.label}
                                </p>
                                <p className="mt-2 text-3xl font-semibold text-foreground">
                                    {item.value}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="text-3xl font-bold tracking-tight">
                                المنتجات المتاحة الآن
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {resultLabel}
                            </p>
                        </div>
                    </div>

                    <Card className="rounded-3xl border-border/70">
                        <CardContent className="p-5">
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    applyFilters();
                                }}
                                className="grid gap-4 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]"
                            >
                                <div className="relative xl:col-span-2">
                                    <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={filters.search}
                                        onChange={(event) =>
                                            setFilters((current) => ({
                                                ...current,
                                                search: event.target.value,
                                            }))
                                        }
                                        placeholder="ابحث باسم المنتج أو الحرفة أو المتجر..."
                                        className="h-12 pr-11"
                                    />
                                </div>

                                <Select
                                    value={filters.craft || "all"}
                                    onValueChange={(value) =>
                                        setFilters((current) => ({
                                            ...current,
                                            craft:
                                                value === "all" ? "" : value,
                                        }))
                                    }
                                >
                                    <SelectTrigger className="h-12">
                                        <SelectValue placeholder="التصنيف" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            جميع التصنيفات
                                        </SelectItem>
                                        {crafts.map((craft) => (
                                            <SelectItem
                                                key={craft.id}
                                                value={craft.slug}
                                            >
                                                {craft.name} ({craft.products_count})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={filters.verified}
                                    onValueChange={(
                                        value: FrontProductsIndexPageProps["filters"]["verified"],
                                    ) =>
                                        setFilters((current) => ({
                                            ...current,
                                            verified: value,
                                        }))
                                    }
                                >
                                    <SelectTrigger className="h-12">
                                        <SelectValue placeholder="حالة المتجر" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            كل المتاجر
                                        </SelectItem>
                                        <SelectItem value="verified">
                                            المتاجر الموثقة
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={filters.availability}
                                    onValueChange={(
                                        value: FrontProductsIndexPageProps["filters"]["availability"],
                                    ) =>
                                        setFilters((current) => ({
                                            ...current,
                                            availability: value,
                                        }))
                                    }
                                >
                                    <SelectTrigger className="h-12">
                                        <SelectValue placeholder="التوفر" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            كل المنتجات
                                        </SelectItem>
                                        <SelectItem value="in-stock">
                                            المتوفرة فقط
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={filters.sort}
                                    onValueChange={(
                                        value: FrontProductsIndexPageProps["filters"]["sort"],
                                    ) =>
                                        setFilters((current) => ({
                                            ...current,
                                            sort: value,
                                        }))
                                    }
                                >
                                    <SelectTrigger className="h-12">
                                        <SelectValue placeholder="الترتيب" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="recommended">
                                            موصى به
                                        </SelectItem>
                                        <SelectItem value="top-rated">
                                            الأعلى تقييمًا
                                        </SelectItem>
                                        <SelectItem value="price-low">
                                            السعر: من الأقل
                                        </SelectItem>
                                        <SelectItem value="price-high">
                                            السعر: من الأعلى
                                        </SelectItem>
                                        <SelectItem value="newest">
                                            الأحدث
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="flex gap-2 xl:justify-end">
                                    <Button
                                        type="submit"
                                        disabled={isPending}
                                        className="h-12"
                                    >
                                        <Filter className="size-4" />
                                        {isPending ? "جارٍ التطبيق..." : "تطبيق"}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={isPending}
                                        className="h-12"
                                        onClick={resetFilters}
                                    >
                                        إعادة ضبط
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {products.data.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {products.data.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    ) : (
                        <Card className="rounded-3xl border-border/70">
                            <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                                <Box className="size-10 text-muted-foreground" />
                                <div>
                                    <h3 className="text-xl font-semibold">
                                        لا توجد منتجات مطابقة
                                    </h3>
                                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                                        جرّب تغيير كلمات البحث أو التصفية، أو
                                        استعرض المتاجر العامة مباشرة.
                                    </p>
                                </div>
                                <Button variant="outline" asChild>
                                    <Link href={frontCraftsmenIndex()}>
                                        تصفح الحرفيين
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {products.last_page > 1 ? (
                        <div className="flex justify-center pt-4">
                            <PaginationArabic
                                meta={products}
                                buildUrl={buildPageUrl}
                            />
                        </div>
                    ) : null}
                </section>
            </PublicPageShell>
        </>
    );
}

FrontProductsIndexPage.layout = (page: ReactNode) => (
    <GuestLayout>{page}</GuestLayout>
);

export default FrontProductsIndexPage;
