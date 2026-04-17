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
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCartCheckout,
    frontCartDestroyItem,
    frontCartUpdateItem,
    frontCraftsmenIndex,
    home,
    login,
} from "@/routes";
import type { FrontCartPageProps } from "@/types/models/cart";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    Clock3,
    Minus,
    PackageSearch,
    Plus,
    ShoppingCart,
    Trash2,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function formatDuration(durationMinutes?: number | null): string | null {
    if (!durationMinutes || durationMinutes < 1) {
        return null;
    }

    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;

    if (hours === 0) {
        return `${durationMinutes} دقيقة`;
    }

    if (minutes === 0) {
        return `${hours} ساعة`;
    }

    return `${hours} ساعة و${minutes} دقيقة`;
}

function FrontCartPage() {
    const { cart, can_checkout, flash } = usePage<FrontCartPageProps>().props;

    const updateQuantity = (itemKey: string, quantity: number) => {
        router.patch(
            frontCartUpdateItem(itemKey),
            { quantity },
            {
                preserveScroll: true,
            },
        );
    };

    const removeItem = (itemKey: string) => {
        router.delete(frontCartDestroyItem(itemKey), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="سلة المشتريات" />

            <PublicPageShell
                title="سلة المشتريات"
                description="هذه هي نقطة تجميع رحلة العميل الآن: مراجعة العناصر المختارة، تعديل الكميات، ثم الانتقال إلى خطوة تأكيد الطلب."
                badgeLabel="السلة العامة"
                badgeIcon={ShoppingCart}
                breadcrumbs={[{ title: "سلة المشتريات" }]}
                actions={
                    <>
                        <Button asChild>
                            <Link href={frontCraftsmenIndex()}>
                                واصل التسوق
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={home()}>العودة إلى الرئيسية</Link>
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

                {cart.is_empty ? (
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader className="text-center">
                            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                                <PackageSearch className="size-8" />
                            </div>
                            <CardTitle className="text-2xl">
                                لا توجد عناصر في السلة بعد
                            </CardTitle>
                            <CardDescription className="mx-auto max-w-2xl text-sm leading-8">
                                ابدأ من دليل الحرفيين، ثم أضف المنتجات أو
                                الخدمات التي تهمك. ستظهر هنا مباشرة بمجرد
                                إضافتها.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                ) : (
                    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="grid gap-5">
                            {cart.stores.map((storeGroup) => (
                                <Card
                                    key={storeGroup.id}
                                    className="rounded-3xl border-border/70"
                                >
                                    <CardHeader>
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <CardTitle className="text-xl">
                                                    {storeGroup.name}
                                                </CardTitle>
                                                <CardDescription className="mt-1">
                                                    {storeGroup.items_count}{" "}
                                                    عناصر /{" "}
                                                    {storeGroup.total_quantity}{" "}
                                                    وحدات
                                                </CardDescription>
                                            </div>
                                            {storeGroup.is_verified ? (
                                                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                                    متجر موثق
                                                </Badge>
                                            ) : null}
                                        </div>
                                    </CardHeader>

                                    <CardContent className="grid gap-4">
                                        {storeGroup.items.map((item) => {
                                            const durationLabel =
                                                formatDuration(
                                                    item.duration_minutes,
                                                );

                                            return (
                                                <div
                                                    key={item.key}
                                                    className="grid gap-4 rounded-2xl border bg-muted/20 p-4 md:grid-cols-[96px_1fr_auto]"
                                                >
                                                    <div className="overflow-hidden rounded-2xl border bg-background">
                                                        {item.image_url ? (
                                                            <img
                                                                src={
                                                                    item.image_url
                                                                }
                                                                alt={item.title}
                                                                className="aspect-square h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex aspect-square items-center justify-center text-muted-foreground">
                                                                {item.item_type ===
                                                                "service" ? (
                                                                    <Wrench className="size-5" />
                                                                ) : (
                                                                    <PackageSearch className="size-5" />
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="space-y-3">
                                                        <div className="flex flex-wrap gap-2">
                                                            <Badge variant="outline">
                                                                {
                                                                    item.item_type_label
                                                                }
                                                            </Badge>
                                                            {item.craft_name ? (
                                                                <Badge variant="secondary">
                                                                    {
                                                                        item.craft_name
                                                                    }
                                                                </Badge>
                                                            ) : null}
                                                            {item.price_type_label ? (
                                                                <Badge variant="secondary">
                                                                    {
                                                                        item.price_type_label
                                                                    }
                                                                </Badge>
                                                            ) : null}
                                                        </div>

                                                        <div>
                                                            <h3 className="font-semibold">
                                                                {item.title}
                                                            </h3>
                                                            <p className="mt-1 text-sm leading-7 text-muted-foreground">
                                                                {
                                                                    item.description
                                                                }
                                                            </p>
                                                        </div>

                                                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                                                            {item.preparation_days ? (
                                                                <span>
                                                                    مدة التجهيز:{" "}
                                                                    {
                                                                        item.preparation_days
                                                                    }{" "}
                                                                    يوم
                                                                </span>
                                                            ) : null}
                                                            {durationLabel ? (
                                                                <span className="inline-flex items-center gap-1">
                                                                    <Clock3 className="size-3.5" />
                                                                    {
                                                                        durationLabel
                                                                    }
                                                                </span>
                                                            ) : null}
                                                        </div>
                                                    </div>

                                                    <div className="flex min-w-36 flex-col items-end justify-between gap-3">
                                                        <div className="text-right">
                                                            <p className="text-sm text-muted-foreground">
                                                                السعر
                                                            </p>
                                                            <p className="text-lg font-semibold">
                                                                {formatCurrency(
                                                                    item.line_total,
                                                                )}
                                                            </p>
                                                        </div>

                                                        <div className="flex flex-col items-end gap-2">
                                                            {item.item_type ===
                                                            "product" ? (
                                                                <div className="flex items-center gap-2 rounded-full border bg-background px-2 py-1">
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="size-8 rounded-full"
                                                                        onClick={() =>
                                                                            updateQuantity(
                                                                                item.key,
                                                                                item.quantity -
                                                                                    1,
                                                                            )
                                                                        }
                                                                    >
                                                                        <Minus className="size-4" />
                                                                    </Button>
                                                                    <span className="min-w-8 text-center text-sm font-medium">
                                                                        {
                                                                            item.quantity
                                                                        }
                                                                    </span>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="size-8 rounded-full"
                                                                        onClick={() =>
                                                                            updateQuantity(
                                                                                item.key,
                                                                                item.quantity +
                                                                                    1,
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            item.quantity >=
                                                                            item.max_quantity
                                                                        }
                                                                    >
                                                                        <Plus className="size-4" />
                                                                    </Button>
                                                                </div>
                                                            ) : (
                                                                <Badge variant="outline">
                                                                    خدمة واحدة
                                                                </Badge>
                                                            )}

                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    removeItem(
                                                                        item.key,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="size-4" />
                                                                حذف
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="grid gap-4">
                            <Card className="rounded-3xl border-border/70">
                                <CardHeader>
                                    <CardTitle>ملخص السلة</CardTitle>
                                    <CardDescription>
                                        مراجعة إجمالية قبل المتابعة إلى تأكيد
                                        الطلب.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3 text-sm">
                                        <span className="text-muted-foreground">
                                            عدد العناصر
                                        </span>
                                        <span className="font-medium">
                                            {cart.items_count}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3 text-sm">
                                        <span className="text-muted-foreground">
                                            إجمالي الوحدات
                                        </span>
                                        <span className="font-medium">
                                            {cart.total_quantity}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-amber-50 px-4 py-3">
                                        <span className="font-medium text-amber-800">
                                            الإجمالي الحالي
                                        </span>
                                        <span className="text-lg font-semibold text-amber-900">
                                            {formatCurrency(cart.subtotal)}
                                        </span>
                                    </div>

                                    {can_checkout ? (
                                        <Button className="w-full" asChild>
                                            <Link href={frontCartCheckout()}>
                                                متابعة إلى تأكيد الطلب
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button className="w-full" asChild>
                                            <Link href={login()}>
                                                سجّل الدخول لإكمال الطلب
                                            </Link>
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="rounded-3xl border-border/70 bg-amber-50/70">
                                <CardContent className="p-6 text-sm leading-7 text-amber-900">
                                    إذا احتوت السلة على عناصر من أكثر من متجر،
                                    فسيتم إنشاء طلب مستقل لكل متجر ضمن نفس
                                    العملية عند تأكيد الطلب.
                                </CardContent>
                            </Card>
                        </div>
                    </section>
                )}
            </PublicPageShell>
        </>
    );
}

FrontCartPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default FrontCartPage;
