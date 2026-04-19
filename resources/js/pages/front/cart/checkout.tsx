import { PublicPageShell } from "@/components/front/public-page-shell";
import { LocationSelectFields } from "@/components/location-select-fields";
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
    frontCartPlaceOrder,
    frontCustomerOrdersIndex,
} from "@/routes";
import type { CheckoutPageProps } from "@/types/models/cart";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import { CalendarDays, CreditCard, MapPin, ReceiptText } from "lucide-react";
import type { FormEvent, ReactNode } from "react";

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

interface CheckoutValues {
    country_id: string;
    governorate_id: string;
    city_id: string;
    location: string;
    payment_method: "cash_on_delivery" | "bank_transfer";
    scheduled_date: string;
}

function CheckoutPage() {
    const { cart, checkout_defaults, payment_method_options, flash } =
        usePage<CheckoutPageProps>().props;

    const form = useForm<CheckoutValues>({
        country_id:
            checkout_defaults.country_id !== null &&
            checkout_defaults.country_id !== undefined
                ? String(checkout_defaults.country_id)
                : "",
        governorate_id:
            checkout_defaults.governorate_id !== null &&
            checkout_defaults.governorate_id !== undefined
                ? String(checkout_defaults.governorate_id)
                : "",
        city_id:
            checkout_defaults.city_id !== null &&
            checkout_defaults.city_id !== undefined
                ? String(checkout_defaults.city_id)
                : "",
        location: checkout_defaults.location,
        payment_method: checkout_defaults.payment_method,
        scheduled_date: checkout_defaults.scheduled_date ?? "",
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(frontCartPlaceOrder(), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="تأكيد الطلب" />

            <PublicPageShell
                title="تأكيد الطلب"
                description="راجع بيانات السلة، ثم أدخل عنوان التسليم وطريقة الدفع. عند التأكيد سيتم إنشاء طلب مستقل لكل متجر موجود داخل السلة."
                badgeLabel="خطوة الإنهاء"
                badgeIcon={ReceiptText}
                breadcrumbs={[
                    { title: "سلة المشتريات", href: frontCart() },
                    { title: "تأكيد الطلب" },
                ]}
                actions={
                    <>
                        <Button variant="outline" asChild>
                            <Link href={frontCart()}>العودة إلى السلة</Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={frontCustomerOrdersIndex()}>
                                طلباتي السابقة
                            </Link>
                        </Button>
                    </>
                }
            >
                {flash?.error ? (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {flash.error}
                    </div>
                ) : null}

                <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle>بيانات التسليم والدفع</CardTitle>
                            <CardDescription>
                                هذه البيانات ستستخدم لكل الطلبات التي ستُنشأ من
                                السلة الحالية.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="grid gap-5">
                                <label className="space-y-2">
                                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                                        <MapPin className="size-4 text-primary" />
                                        المدينة والتصنيف الجغرافي
                                    </span>
                                    <LocationSelectFields
                                        countryId={form.data.country_id}
                                        governorateId={
                                            form.data.governorate_id
                                        }
                                        cityId={form.data.city_id}
                                        onFieldChange={(field, value) =>
                                            form.setData(field, value)
                                        }
                                        errors={{
                                            country_id:
                                                form.errors.country_id,
                                            governorate_id:
                                                form.errors.governorate_id,
                                            city_id: form.errors.city_id,
                                        }}
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                                        <MapPin className="size-4 text-primary" />
                                        العنوان التفصيلي
                                    </span>
                                    <textarea
                                        value={form.data.location}
                                        onChange={(event) =>
                                            form.setData(
                                                "location",
                                                event.target.value,
                                            )
                                        }
                                        className="min-h-28 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        placeholder="أدخل العنوان أو تفاصيل مكان التسليم..."
                                    />
                                    {form.errors.location ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.location}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                                        <CreditCard className="size-4 text-primary" />
                                        طريقة الدفع
                                    </span>
                                    <Select
                                        value={form.data.payment_method}
                                        onValueChange={(
                                            value:
                                                | "cash_on_delivery"
                                                | "bank_transfer",
                                        ) =>
                                            form.setData(
                                                "payment_method",
                                                value,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {payment_method_options.map(
                                                (option) => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.payment_method ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.payment_method}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                                        <CalendarDays className="size-4 text-primary" />
                                        موعد مفضل للتنفيذ أو الاستلام
                                    </span>
                                    <Input
                                        type="date"
                                        value={form.data.scheduled_date}
                                        onChange={(event) =>
                                            form.setData(
                                                "scheduled_date",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.scheduled_date ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.scheduled_date}
                                        </span>
                                    ) : null}
                                </label>

                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full"
                                >
                                    {form.processing
                                        ? "جارٍ إنشاء الطلب..."
                                        : "تأكيد الطلب الآن"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="grid gap-4">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>ملخص الطلبات التي ستُنشأ</CardTitle>
                                <CardDescription>
                                    سيتم تقسيم السلة تلقائيًا حسب المتجر.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                {cart.stores.map((storeGroup) => (
                                    <div
                                        key={storeGroup.id}
                                        className="rounded-2xl border bg-muted/20 p-4"
                                    >
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">
                                                    {storeGroup.name}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {storeGroup.items_count}{" "}
                                                    عناصر /{" "}
                                                    {storeGroup.total_quantity}{" "}
                                                    وحدات
                                                </p>
                                            </div>
                                            {storeGroup.is_verified ? (
                                                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                                    موثق
                                                </Badge>
                                            ) : null}
                                        </div>

                                        <div className="space-y-2 text-sm text-muted-foreground">
                                            {storeGroup.items.map((item) => (
                                                <div
                                                    key={item.key}
                                                    className="flex items-center justify-between gap-3"
                                                >
                                                    <span>
                                                        {item.title} ×{" "}
                                                        {item.quantity}
                                                    </span>
                                                    <span className="font-medium text-foreground">
                                                        {formatCurrency(
                                                            item.line_total,
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-3 flex items-center justify-between border-t pt-3">
                                            <span className="font-medium">
                                                إجمالي هذا المتجر
                                            </span>
                                            <span className="text-lg font-semibold text-amber-900">
                                                {formatCurrency(
                                                    storeGroup.subtotal,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70 bg-amber-50/70">
                            <CardContent className="space-y-3 p-6">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-medium text-amber-800">
                                        إجمالي السلة
                                    </span>
                                    <span className="text-2xl font-semibold text-amber-900">
                                        {formatCurrency(cart.subtotal)}
                                    </span>
                                </div>
                                <p className="text-sm leading-7 text-amber-900">
                                    لا يتم احتساب الشحن بشكل منفصل في هذه
                                    المرحلة. إذا احتوت السلة على أكثر من متجر،
                                    فستظهر الطلبات بعد الإنشاء بشكل مستقل داخل
                                    صفحة طلباتي.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </PublicPageShell>
        </>
    );
}

CheckoutPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default CheckoutPage;
