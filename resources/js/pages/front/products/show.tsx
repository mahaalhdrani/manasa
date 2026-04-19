import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCartStoreItem,
    frontCraftsmanShow,
    frontProductsIndex,
    frontProductsShow,
} from "@/routes";
import type {
    FrontProductCard,
    FrontProductShowPageProps,
} from "@/types/models/front-product";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    BadgeCheck,
    Box,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Link2,
    MapPin,
    MessageCircle,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Star,
    Store,
    TimerReset,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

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

function normalizePhoneNumber(value?: string | null): string {
    return (value ?? "").replace(/[^\d]/g, "");
}

function RatingStars({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
                <Star
                    key={`${rating}-${index}`}
                    className={
                        index < Math.round(rating)
                            ? "size-4 fill-amber-400 text-amber-400"
                            : "size-4 text-gray-300"
                    }
                />
            ))}
        </div>
    );
}

function RelatedProductCard({ product }: { product: FrontProductCard }) {
    return (
        <Card className="overflow-hidden rounded-3xl border-border/70 transition-all hover:-translate-y-1 hover:shadow-xl">
            <Link href={frontProductsShow(product.id)} className="block">
                <div
                    className="h-48 w-full bg-cover bg-center"
                    style={{
                        backgroundImage: product.image_url
                            ? `url(${product.image_url})`
                            : "linear-gradient(135deg, rgba(254,243,199,1), rgba(255,255,255,1), rgba(224,242,254,1))",
                    }}
                />
            </Link>
            <CardContent className="space-y-3 p-5">
                <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{product.craft_name}</Badge>
                    {product.store.is_verified ? (
                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                            متجر موثق
                        </Badge>
                    ) : null}
                </div>
                <Link href={frontProductsShow(product.id)}>
                    <h3 className="text-lg font-semibold transition hover:text-primary">
                        {product.title}
                    </h3>
                </Link>
                <p className="line-clamp-2 text-sm leading-7 text-muted-foreground">
                    {product.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-amber-700">
                        {formatCurrency(product.price)}
                    </span>
                    <span className="text-muted-foreground">
                        {product.preparation_days} يوم
                    </span>
                </div>
                <Button variant="outline" asChild className="w-full">
                    <Link href={frontProductsShow(product.id)}>
                        عرض المنتج
                    </Link>
                </Button>
            </CardContent>
        </Card>
    );
}

function FrontProductShowPage() {
    const { product, related_products, flash } =
        usePage<FrontProductShowPageProps>().props;
    const primaryImageUrl =
        product.images[0]?.url ?? product.image_url ?? null;
    const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(
        primaryImageUrl,
    );
    const [quantity, setQuantity] = useState(1);

    const whatsappHref = useMemo(() => {
        const phone = normalizePhoneNumber(product.store.whatsapp);

        if (!phone) {
            return null;
        }

        return `https://wa.me/${phone}`;
    }, [product.store.whatsapp]);

    const addToCart = () => {
        if (!product.is_in_stock) {
            return;
        }

        router.post(
            frontCartStoreItem(),
            {
                item_type: "product",
                item_id: product.id,
                quantity,
            },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title={`${product.title} | المنتجات`} />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="space-y-4">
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

                    <nav className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <Link
                            href={frontProductsIndex()}
                            className="transition hover:text-primary"
                        >
                            المنتجات
                        </Link>
                        <ChevronLeft className="size-4" />
                        <span className="font-medium text-foreground">
                            {product.title}
                        </span>
                    </nav>
                </div>

                <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <Card className="overflow-hidden rounded-3xl border-border/70">
                        <CardContent className="p-0">
                            <div className="grid gap-4 p-4">
                                <div className="overflow-hidden rounded-3xl border bg-muted/20">
                                    {selectedImageUrl ? (
                                        <img
                                            src={selectedImageUrl}
                                            alt={product.title}
                                            className="aspect-[1.05/1] h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex aspect-[1.05/1] items-center justify-center text-muted-foreground">
                                            <Box className="size-8" />
                                        </div>
                                    )}
                                </div>

                                {product.images.length > 1 ? (
                                    <div className="grid grid-cols-4 gap-3">
                                        {product.images.map((image) => (
                                            <button
                                                key={image.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedImageUrl(
                                                        image.url,
                                                    )
                                                }
                                                className={`overflow-hidden rounded-2xl border transition ${
                                                    selectedImageUrl ===
                                                    image.url
                                                        ? "border-primary ring-2 ring-primary/20"
                                                        : "border-border/70"
                                                }`}
                                            >
                                                <img
                                                    src={image.url}
                                                    alt={product.title}
                                                    className="aspect-square h-full w-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardContent className="space-y-5 p-6">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary">
                                    {product.craft_name}
                                </Badge>
                                {product.store.is_verified ? (
                                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                        <ShieldCheck className="size-3.5" />
                                        متجر موثق
                                    </Badge>
                                ) : null}
                                <Badge
                                    variant={
                                        product.is_in_stock
                                            ? "outline"
                                            : "secondary"
                                    }
                                >
                                    {product.is_in_stock
                                        ? "متوفر الآن"
                                        : "نفد المخزون"}
                                </Badge>
                            </div>

                            <div className="space-y-3">
                                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                                    {product.title}
                                </h1>
                                <p className="text-lg leading-8 text-muted-foreground">
                                    {product.description}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <RatingStars
                                        rating={product.average_rating}
                                    />
                                    <span className="font-medium text-foreground">
                                        {product.average_rating.toFixed(1)}
                                    </span>
                                    <span>
                                        ({product.reviews_count} تقييم)
                                    </span>
                                </div>
                                <span className="flex items-center gap-1">
                                    <TimerReset className="size-4" />
                                    {product.preparation_days} يوم تجهيز
                                </span>
                            </div>

                            <div className="rounded-3xl bg-amber-50 px-5 py-4 text-right">
                                <p className="text-sm text-amber-700">السعر</p>
                                <p className="mt-1 text-3xl font-semibold text-amber-900">
                                    {formatCurrency(product.price)}
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="rounded-2xl border bg-muted/20 px-4 py-3">
                                    <p className="text-sm text-muted-foreground">
                                        الكمية المتاحة
                                    </p>
                                    <p className="mt-2 text-xl font-semibold text-foreground">
                                        {product.stock}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-3">
                                    <p className="text-sm text-muted-foreground">
                                        المتجر
                                    </p>
                                    <p className="mt-2 text-xl font-semibold text-foreground">
                                        {product.store.name}
                                    </p>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <p className="text-sm font-medium">
                                    الكمية المطلوبة
                                </p>
                                <div className="flex items-center gap-2 rounded-full border bg-background px-2 py-1 w-fit">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9 rounded-full"
                                        onClick={() =>
                                            setQuantity((current) =>
                                                Math.max(current - 1, 1),
                                            )
                                        }
                                    >
                                        <Minus className="size-4" />
                                    </Button>
                                    <span className="min-w-10 text-center text-base font-medium">
                                        {quantity}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9 rounded-full"
                                        onClick={() =>
                                            setQuantity((current) =>
                                                Math.min(
                                                    current + 1,
                                                    Math.max(product.stock, 1),
                                                ),
                                            )
                                        }
                                        disabled={
                                            !product.is_in_stock ||
                                            quantity >= product.stock
                                        }
                                    >
                                        <Plus className="size-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="grid gap-3">
                                <Button
                                    type="button"
                                    onClick={addToCart}
                                    disabled={!product.is_in_stock}
                                >
                                    <ShoppingBag className="size-4" />
                                    {product.is_in_stock
                                        ? "أضف إلى السلة"
                                        : "غير متاح للشراء الآن"}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={
                                            product.store.id
                                                ? frontCraftsmanShow(
                                                      product.store.id,
                                                  )
                                                : frontProductsIndex()
                                        }
                                    >
                                        <Store className="size-4" />
                                        عرض المتجر
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="grid gap-6">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>تفاصيل المنتج</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                <p className="leading-8 text-muted-foreground">
                                    {product.description}
                                </p>

                                {product.attributes.length > 0 ? (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {product.attributes.map((attribute) => (
                                            <div
                                                key={`${attribute.name}-${attribute.value}`}
                                                className="rounded-2xl border bg-muted/20 px-4 py-3"
                                            >
                                                <p className="text-sm text-muted-foreground">
                                                    {attribute.name}
                                                </p>
                                                <p className="mt-1 font-medium">
                                                    {attribute.value}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed px-4 py-6 text-sm text-muted-foreground">
                                        لا توجد مواصفات إضافية مكتوبة لهذا
                                        المنتج بعد.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>تقييمات المنتج</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                {product.reviews.length > 0 ? (
                                    product.reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="rounded-2xl border bg-muted/20 p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <p className="font-medium">
                                                        {review.reviewer_name}
                                                    </p>
                                                    <div className="mt-1 flex items-center gap-2">
                                                        <RatingStars
                                                            rating={
                                                                review.rating
                                                            }
                                                        />
                                                        <span className="text-sm text-muted-foreground">
                                                            {formatDate(
                                                                review.created_at,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                                {review.comment}
                                            </p>
                                            {review.reply ? (
                                                <div className="mt-3 rounded-2xl bg-background px-4 py-3">
                                                    <p className="text-xs font-medium text-muted-foreground">
                                                        رد الحرفي
                                                    </p>
                                                    <p className="mt-1 text-sm leading-7">
                                                        {review.reply}
                                                    </p>
                                                </div>
                                            ) : null}
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-2xl border border-dashed px-4 py-6 text-sm text-muted-foreground">
                                        لا توجد تقييمات منشورة لهذا المنتج حتى
                                        الآن.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>عن المتجر</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-xl font-semibold">
                                            {product.store.name}
                                        </h3>
                                        {product.store.is_verified ? (
                                            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                                موثق
                                            </Badge>
                                        ) : null}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        بإدارة {product.store.owner_name}
                                    </p>
                                    {product.store.headline ? (
                                        <p className="text-sm leading-7 text-muted-foreground">
                                            {product.store.headline}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <p className="flex items-center gap-2">
                                        <MapPin className="size-4" />
                                        {product.store.location}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <Box className="size-4" />
                                        {product.store.active_products_count}{" "}
                                        منتجات نشطة
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <ShoppingBag className="size-4" />
                                        {product.store.completed_orders_count}{" "}
                                        طلبات مكتملة
                                    </p>
                                </div>

                                {product.store.description ? (
                                    <div className="rounded-2xl border bg-muted/20 px-4 py-3 text-sm leading-7 text-muted-foreground">
                                        {product.store.description}
                                    </div>
                                ) : null}

                                <div className="grid gap-2">
                                    <Button variant="outline" asChild>
                                        <Link
                                            href={
                                                product.store.id
                                                    ? frontCraftsmanShow(
                                                          product.store.id,
                                                      )
                                                    : frontProductsIndex()
                                            }
                                        >
                                            <Store className="size-4" />
                                            افتح صفحة المتجر
                                        </Link>
                                    </Button>
                                    {whatsappHref ? (
                                        <Button asChild>
                                            <a
                                                href={whatsappHref}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <MessageCircle className="size-4" />
                                                تواصل عبر واتساب
                                            </a>
                                        </Button>
                                    ) : null}
                                    {product.store.portfolio_url ? (
                                        <Button variant="outline" asChild>
                                            <a
                                                href={product.store.portfolio_url}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <Link2 className="size-4" />
                                                معرض الأعمال
                                            </a>
                                        </Button>
                                    ) : null}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70 bg-amber-50/70">
                            <CardContent className="p-6 text-sm leading-7 text-amber-900">
                                قبل الشراء، راجع وقت التجهيز وحالة المخزون، ثم
                                أضف المنتج إلى السلة. إذا كان هذا المتجر يوفّر
                                أعمالاً مخصصة، يمكنك أيضًا التواصل معه مباشرة.
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {related_products.length > 0 ? (
                    <section className="mt-14">
                        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <h2 className="text-2xl font-bold text-foreground">
                                    منتجات مشابهة
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    منتجات من نفس التصنيف أو قريبة من هذا
                                    المنتج.
                                </p>
                            </div>
                            <Button variant="outline" asChild>
                                <Link href={frontProductsIndex()}>
                                    العودة إلى الدليل
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                            {related_products.map((relatedProduct) => (
                                <RelatedProductCard
                                    key={relatedProduct.id}
                                    product={relatedProduct}
                                />
                            ))}
                        </div>
                    </section>
                ) : null}
            </main>
        </>
    );
}

FrontProductShowPage.layout = (page: ReactNode) => (
    <GuestLayout>{page}</GuestLayout>
);

export default FrontProductShowPage;
