import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCartStoreItem,
    frontCraftsmanShow,
    frontCraftsmenIndex,
    frontProductsShow,
} from "@/routes";
import type {
    FrontCraftsmanCard,
    FrontCraftsmanShowPageProps,
} from "@/types/models/front-craftsman";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    CalendarDays,
    Clock3,
    Globe,
    Mail,
    MapPin,
    MessageCircle,
    Package,
    Phone,
    ScrollText,
    ShieldCheck,
    ShoppingBag,
    Star,
    Truck,
    Wrench,
} from "lucide-react";
import { useMemo, type ReactNode } from "react";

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

function formatDuration(durationMinutes: number): string {
    const hours = Math.floor(durationMinutes / 60);
    const remainingMinutes = durationMinutes % 60;

    if (hours === 0) {
        return `${durationMinutes} دقيقة`;
    }

    if (remainingMinutes === 0) {
        return `${hours} ساعة`;
    }

    return `${hours} ساعة و${remainingMinutes} دقيقة`;
}

function normalizePhoneNumber(value?: string | null): string {
    return (value ?? "").replace(/[^\d]/g, "");
}

function RatingStars({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
                <Star
                    key={`show-stars-${rating}-${index}`}
                    className={
                        index < Math.round(rating)
                            ? "h-4 w-4 fill-amber-400 text-amber-400"
                            : "h-4 w-4 text-gray-300"
                    }
                />
            ))}
        </div>
    );
}

function VerificationBadge() {
    return (
        <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            موثق
        </div>
    );
}

function StatsCard({
    icon: Icon,
    value,
    label,
}: {
    icon: typeof Package;
    value: string | number;
    label: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <div className="rounded-full bg-white p-2 shadow-sm">
                <Icon className="h-5 w-5 text-amber-600" />
            </div>
            <div>
                <div className="text-xl font-bold text-gray-900">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
            </div>
        </div>
    );
}

function RelatedStoreCard({ store }: { store: FrontCraftsmanCard }) {
    return (
        <Link href={frontCraftsmanShow(store.id)} className="block group">
            <Card className="overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
                <div
                    className={`h-40 w-full ${
                        store.hero_image_url
                            ? "bg-cover bg-center"
                            : "bg-gradient-to-r from-amber-500 to-orange-600"
                    }`}
                    style={
                        store.hero_image_url
                            ? {
                                  backgroundImage: `url(${store.hero_image_url})`,
                              }
                            : undefined
                    }
                />
                <div className="p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-gray-900">
                            {store.name}
                        </h3>
                        {store.is_verified ? <VerificationBadge /> : null}
                    </div>
                    <p className="flex items-center gap-1 text-sm text-gray-500">
                        <MapPin className="h-4 w-4" />
                        {store.location}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1.5">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                            <span className="font-semibold">
                                {store.average_rating.toFixed(1)}
                            </span>
                        </div>
                        <span className="text-gray-500">
                            {store.reviews_count} تقييم
                        </span>
                    </div>
                </div>
            </Card>
        </Link>
    );
}

function FrontCraftsmenShowPage() {
    const { store, related_stores, flash } =
        usePage<FrontCraftsmanShowPageProps>().props;

    const primaryContactHref = useMemo(() => {
        const whatsapp = normalizePhoneNumber(store.whatsapp);

        if (whatsapp) {
            return `https://wa.me/${whatsapp}`;
        }

        if (store.phone) {
            return `tel:${store.phone}`;
        }

        if (store.email) {
            return `mailto:${store.email}`;
        }

        return null;
    }, [store.email, store.phone, store.whatsapp]);

    const primaryContactLabel = store.whatsapp
        ? "تواصل عبر واتساب"
        : store.phone
          ? "اتصال مباشر"
          : store.email
            ? "إرسال بريد"
            : null;

    return (
        <>
            <Head title={`${store.name} | حرفة`} />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="space-y-3 pb-4">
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
                </div>
            </div>

            <div className="relative">
                <div
                    className={`h-48 w-full overflow-hidden md:h-64 ${
                        store.hero_image_url
                            ? "bg-cover bg-center"
                            : "bg-gradient-to-r from-amber-500 to-orange-600"
                    }`}
                    style={
                        store.hero_image_url
                            ? {
                                  backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.34) 100%), url(${store.hero_image_url})`,
                              }
                            : undefined
                    }
                />

                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="relative -mt-16 flex flex-col items-center gap-4 pb-6 sm:-mt-20 sm:flex-row sm:items-end">
                        <Avatar className="h-32 w-32 border-4 border-white bg-white shadow-lg">
                            <AvatarFallback className="text-4xl font-bold">
                                {store.name.charAt(0)}
                            </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 text-center sm:text-right">
                            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                                    {store.name}
                                </h1>
                                {store.is_verified ? (
                                    <VerificationBadge />
                                ) : null}
                            </div>

                            <p className="mt-2 text-sm text-gray-600">
                                بإدارة {store.owner_name}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm text-gray-500 sm:justify-start">
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-4 w-4" />
                                    {store.location}
                                </span>
                                {store.experience_years ? (
                                    <span className="flex items-center gap-1">
                                        <CalendarDays className="h-4 w-4" />
                                        خبرة {store.experience_years} سنة
                                    </span>
                                ) : null}
                                <span className="flex items-center gap-1">
                                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                    {store.average_rating.toFixed(1)} (
                                    {store.reviews_count} تقييم)
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={frontCraftsmenIndex()}>
                                    <ArrowRight className="h-4 w-4" />
                                    رجوع للحرفيين
                                </Link>
                            </Button>
                            {primaryContactHref && primaryContactLabel ? (
                                <Button
                                    size="sm"
                                    className="bg-amber-700 hover:bg-amber-800"
                                    asChild
                                >
                                    <a
                                        href={primaryContactHref}
                                        target={
                                            primaryContactHref.startsWith(
                                                "http",
                                            )
                                                ? "_blank"
                                                : undefined
                                        }
                                        rel={
                                            primaryContactHref.startsWith(
                                                "http",
                                            )
                                                ? "noreferrer"
                                                : undefined
                                        }
                                    >
                                        <MessageCircle className="h-4 w-4" />
                                        {primaryContactLabel}
                                    </a>
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
                    <StatsCard
                        icon={Package}
                        value={store.products_count}
                        label="منتج"
                    />
                    <StatsCard
                        icon={Wrench}
                        value={store.services_count}
                        label="خدمة"
                    />
                    <StatsCard
                        icon={ShoppingBag}
                        value={store.completed_orders_count}
                        label="طلبات مكتملة"
                    />
                    <StatsCard
                        icon={Star}
                        value={store.average_rating.toFixed(1)}
                        label="التقييم"
                    />
                </div>

                <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <Card className="p-6 lg:col-span-2">
                        <h2 className="mb-3 text-xl font-bold text-gray-900">
                            نبذة عن المتجر
                        </h2>
                        <p className="leading-8 text-gray-600">
                            {store.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {store.specialties.map((specialty) => (
                                <Badge key={specialty} variant="secondary">
                                    {specialty}
                                </Badge>
                            ))}
                        </div>

                        {store.custom_order_policy ? (
                            <div className="mt-5 rounded-xl bg-gray-50 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium text-gray-900">
                                    <ScrollText className="h-4 w-4 text-amber-700" />
                                    سياسة الطلبات الخاصة
                                </div>
                                <p className="text-sm leading-7 text-gray-600">
                                    {store.custom_order_policy}
                                </p>
                            </div>
                        ) : null}
                    </Card>

                    <Card className="p-6">
                        <h3 className="mb-3 font-semibold text-gray-900">
                            معلومات التواصل
                        </h3>

                        <div className="space-y-3 text-sm">
                            {store.phone ? (
                                <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-gray-400" />
                                    <span>{store.phone}</span>
                                </div>
                            ) : null}
                            {store.whatsapp ? (
                                <div className="flex items-center gap-2">
                                    <MessageCircle className="h-4 w-4 text-gray-400" />
                                    <span>{store.whatsapp}</span>
                                </div>
                            ) : null}
                            {store.email ? (
                                <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-gray-400" />
                                    <span>{store.email}</span>
                                </div>
                            ) : null}
                            {store.website ? (
                                <div className="flex items-center gap-2">
                                    <Globe className="h-4 w-4 text-gray-400" />
                                    <a
                                        href={store.website}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-amber-700 hover:underline"
                                    >
                                        {store.website}
                                    </a>
                                </div>
                            ) : null}
                        </div>

                        {(store.shipping_notes || store.pickup_notes) &&
                        !primaryContactHref ? (
                            <Separator className="my-4" />
                        ) : null}

                        {primaryContactHref && primaryContactLabel ? (
                            <>
                                <Separator className="my-4" />
                                <Button className="w-full" asChild>
                                    <a
                                        href={primaryContactHref}
                                        target={
                                            primaryContactHref.startsWith(
                                                "http",
                                            )
                                                ? "_blank"
                                                : undefined
                                        }
                                        rel={
                                            primaryContactHref.startsWith(
                                                "http",
                                            )
                                                ? "noreferrer"
                                                : undefined
                                        }
                                    >
                                        <MessageCircle className="h-4 w-4" />
                                        {primaryContactLabel}
                                    </a>
                                </Button>
                            </>
                        ) : null}

                        {store.shipping_notes || store.pickup_notes ? (
                            <>
                                <Separator className="my-4" />
                                <div className="space-y-4 text-sm">
                                    {store.shipping_notes ? (
                                        <div className="rounded-xl bg-gray-50 p-4">
                                            <div className="mb-1 flex items-center gap-2 font-medium text-gray-900">
                                                <Truck className="h-4 w-4 text-amber-700" />
                                                الشحن
                                            </div>
                                            <p className="leading-7 text-gray-600">
                                                {store.shipping_notes}
                                            </p>
                                        </div>
                                    ) : null}

                                    {store.pickup_notes ? (
                                        <div className="rounded-xl bg-gray-50 p-4">
                                            <div className="mb-1 flex items-center gap-2 font-medium text-gray-900">
                                                <Package className="h-4 w-4 text-amber-700" />
                                                الاستلام
                                            </div>
                                            <p className="leading-7 text-gray-600">
                                                {store.pickup_notes}
                                            </p>
                                        </div>
                                    ) : null}
                                </div>
                            </>
                        ) : null}
                    </Card>
                </div>

                <Tabs defaultValue="products" className="w-full">
                    <TabsList className="mb-8 grid w-full grid-cols-3">
                        <TabsTrigger value="products">
                            المنتجات ({store.products_count})
                        </TabsTrigger>
                        <TabsTrigger value="services">
                            الخدمات ({store.services_count})
                        </TabsTrigger>
                        <TabsTrigger value="reviews">
                            التقييمات ({store.reviews_count})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="products">
                        {store.products.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {store.products.map((product) => (
                                    <Card
                                        key={product.id}
                                        className="group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div className="aspect-square overflow-hidden bg-gray-100">
                                            {product.image_url ? (
                                                <img
                                                    src={product.image_url}
                                                    alt={product.title}
                                                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center bg-gray-100 text-sm text-gray-500">
                                                    لا توجد صورة متاحة
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <Link
                                                    href={frontProductsShow(
                                                        product.id,
                                                    )}
                                                    className="min-w-0"
                                                >
                                                    <h3 className="line-clamp-1 font-semibold text-gray-800 transition hover:text-amber-700">
                                                        {product.title}
                                                    </h3>
                                                </Link>
                                                <Badge variant="secondary">
                                                    {product.craft_name}
                                                </Badge>
                                            </div>
                                            <p className="mt-2 line-clamp-2 text-sm leading-7 text-gray-500">
                                                {product.description}
                                            </p>
                                            <div className="mt-3 flex items-center justify-between">
                                                <span className="font-bold text-amber-700">
                                                    {formatCurrency(
                                                        product.price,
                                                    )}
                                                </span>
                                                <div className="flex items-center gap-1 text-sm">
                                                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                                    <span>
                                                        {product.average_rating.toFixed(
                                                            1,
                                                        )}
                                                    </span>
                                                    <span className="text-xs text-gray-400">
                                                        ({product.reviews_count}
                                                        )
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                                                <span>
                                                    المخزون: {product.stock}
                                                </span>
                                                <span>
                                                    التجهيز:{" "}
                                                    {product.preparation_days}{" "}
                                                    يوم
                                                </span>
                                            </div>
                                            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                                <Button variant="outline" asChild>
                                                    <Link
                                                        href={frontProductsShow(
                                                            product.id,
                                                        )}
                                                    >
                                                        عرض المنتج
                                                    </Link>
                                                </Button>
                                                <Button
                                                    type="button"
                                                    onClick={() =>
                                                        router.post(
                                                            frontCartStoreItem(),
                                                            {
                                                                item_type:
                                                                    "product",
                                                                item_id:
                                                                    product.id,
                                                                quantity: 1,
                                                            },
                                                            {
                                                                preserveScroll:
                                                                    true,
                                                            },
                                                        )
                                                    }
                                                >
                                                    أضف إلى السلة
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                                لا توجد منتجات منشورة حالياً في هذا المتجر.
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="services">
                        {store.services.length > 0 ? (
                            <div className="space-y-4">
                                {store.services.map((service) => (
                                    <Card
                                        key={service.id}
                                        className="p-4 transition-all hover:shadow-md"
                                    >
                                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                                            <div>
                                                <div className="mb-2 flex flex-wrap gap-2">
                                                    <Badge variant="secondary">
                                                        {service.craft_name}
                                                    </Badge>
                                                    <Badge variant="outline">
                                                        {
                                                            service.price_type_label
                                                        }
                                                    </Badge>
                                                </div>
                                                <h3 className="font-semibold text-gray-800">
                                                    {service.title}
                                                </h3>
                                                <p className="mt-1 text-sm leading-7 text-gray-500">
                                                    {service.description}
                                                </p>
                                                <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <Clock3 className="h-3.5 w-3.5" />
                                                        {formatDuration(
                                                            service.duration_minutes,
                                                        )}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Star className="h-3.5 w-3.5 text-amber-500" />
                                                        {service.average_rating.toFixed(
                                                            1,
                                                        )}{" "}
                                                        / 5
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="rounded-2xl bg-amber-50 px-5 py-4 text-right">
                                                <p className="text-sm text-amber-700">
                                                    السعر
                                                </p>
                                                <p className="mt-1 text-2xl font-semibold text-amber-900">
                                                    {formatCurrency(
                                                        service.base_price,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            className="mt-4 w-full md:w-auto"
                                            onClick={() =>
                                                router.post(
                                                    frontCartStoreItem(),
                                                    {
                                                        item_type: "service",
                                                        item_id: service.id,
                                                        quantity: 1,
                                                    },
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                )
                                            }
                                        >
                                            أضف الخدمة إلى السلة
                                        </Button>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                                لا توجد خدمات منشورة حالياً في هذا المتجر.
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="reviews">
                        {store.reviews.length > 0 ? (
                            <div className="max-w-3xl">
                                {store.reviews.map((review) => (
                                    <div
                                        key={review.id}
                                        className="mb-4 border-b border-gray-100 pb-4 last:mb-0 last:border-0"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9">
                                                    <AvatarFallback>
                                                        {review.reviewer_name.charAt(
                                                            0,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium text-gray-800">
                                                        {review.reviewer_name}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <RatingStars
                                                            rating={
                                                                review.rating
                                                            }
                                                        />
                                                        <span className="text-xs text-gray-500">
                                                            {
                                                                review.reviewed_item_title
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400">
                                                {formatDate(review.created_at)}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-sm leading-7 text-gray-600">
                                            {review.comment}
                                        </p>

                                        {review.reply ? (
                                            <div className="mt-2 mr-6 rounded-lg bg-gray-50 p-3">
                                                <span className="text-xs font-medium text-gray-500">
                                                    رد الحرفي:
                                                </span>
                                                <p className="mt-1 text-sm text-gray-600">
                                                    {review.reply}
                                                </p>
                                            </div>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                                لا توجد تقييمات منشورة بعد لهذا المتجر.
                            </div>
                        )}
                    </TabsContent>
                </Tabs>

                {related_stores.length > 0 ? (
                    <section className="mt-14">
                        <div className="mb-5">
                            <h2 className="text-2xl font-bold text-gray-900">
                                متاجر قريبة في التخصص
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                نفس أسلوب الاستكشاف السابق مع اقتراحات حقيقية من
                                متاجر أخرى مشابهة.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {related_stores.map((relatedStore) => (
                                <RelatedStoreCard
                                    key={relatedStore.id}
                                    store={relatedStore}
                                />
                            ))}
                        </div>
                    </section>
                ) : null}
            </main>
        </>
    );
}

FrontCraftsmenShowPage.layout = (page: ReactNode) => (
    <GuestLayout>{page}</GuestLayout>
);

export default FrontCraftsmenShowPage;
