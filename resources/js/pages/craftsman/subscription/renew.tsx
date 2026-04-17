import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    craftsmanDashboard,
    craftsmanSubscriptionIndex,
    craftsmanSubscriptionRenew,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    SubscriptionPackage,
    SubscriptionPackageOption,
    SubscriptionRenewFormValues,
    SubscriptionRenewPageProps,
} from "@/types/models/subscription";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    Boxes,
    CircleDollarSign,
    CreditCard,
    Package,
    ShoppingCart,
    Star,
} from "lucide-react";
import { useEffect, type FormEvent, type ReactNode } from "react";
import PackageOptionCard from "./package-option-card";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "الاشتراك", href: craftsmanSubscriptionIndex() },
    { title: "تجديد الباقة", href: craftsmanSubscriptionRenew() },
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

function selectionHint(
    selectedOption: SubscriptionPackageOption,
    isReplacingCurrent: boolean,
): string {
    if (isReplacingCurrent) {
        return "سيتم إيقاف الباقة النشطة الحالية وتفعيل الباقة الجديدة مباشرة بعد الحفظ.";
    }

    if (selectedOption.value === "premium") {
        return "مناسبة إذا كان متجرك يستقبل حجمًا أكبر من الطلبات ويحتاج رؤية تشغيلية أوسع.";
    }

    if (selectedOption.value === "growth") {
        return "خيار متوازن للمتاجر النشطة التي تجاوزت مرحلة البداية.";
    }

    return "خيار مناسب للبداية أو للمتاجر ذات حجم الطلبات المحدود.";
}

function CraftsmanSubscriptionRenewPage() {
    const {
        current_subscription,
        package_options,
        recommended_package,
        usage_summary,
        flash,
    } = usePage<SubscriptionRenewPageProps>().props;

    const defaultPackage = (
        current_subscription?.is_active
            ? current_subscription.package
            : recommended_package
    ) as SubscriptionPackage;
    const form = useForm<SubscriptionRenewFormValues>({
        package: defaultPackage,
    });

    useEffect(() => {
        const hasSelectedPackage = package_options.some(
            (option) => option.value === form.data.package,
        );

        if (!hasSelectedPackage && package_options.length > 0) {
            form.setData("package", package_options[0].value);
        }
    }, [form, package_options]);

    const selectedOption =
        package_options.find((option) => option.value === form.data.package) ??
        package_options[0];
    const isReplacingCurrent = current_subscription?.is_active ?? false;
    const usageCards = [
        {
            label: "المنتجات",
            value: usage_summary.products_count,
            icon: Package,
        },
        {
            label: "الخدمات",
            value: usage_summary.services_count,
            icon: Boxes,
        },
        {
            label: "الطلبات",
            value: usage_summary.orders_count,
            icon: ShoppingCart,
        },
        {
            label: "التقييمات",
            value: usage_summary.reviews_count,
            icon: Star,
        },
        {
            label: "الإيراد المكتمل",
            value: formatCurrency(usage_summary.total_revenue),
            icon: CircleDollarSign,
        },
    ];

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(craftsmanSubscriptionRenew());
    };

    return (
        <>
            <Head title="تجديد الاشتراك" />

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
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">تجديد أو ترقية</Badge>
                                <Badge>
                                    التوصية الحالية:{" "}
                                    {
                                        package_options.find(
                                            (option) =>
                                                option.value ===
                                                recommended_package,
                                        )?.label
                                    }
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                اختيار باقة الاشتراك
                            </h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                اختر الباقة المناسبة ثم فعّلها. يمكنك الانتقال
                                بين الباقات في أي وقت حسب نمو نشاط المتجر.
                            </p>
                        </div>

                        <Button variant="outline" asChild>
                            <Link href={craftsmanSubscriptionIndex()}>
                                <ArrowLeft className="size-4" />
                                العودة إلى صفحة الاشتراك
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {usageCards.map((item) => (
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

                <form
                    onSubmit={submit}
                    className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]"
                >
                    <section className="space-y-4">
                        {form.errors.package ? (
                            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {form.errors.package}
                            </div>
                        ) : null}

                        <div className="grid gap-4 xl:grid-cols-3">
                            {package_options.map((option) => (
                                <PackageOptionCard
                                    key={option.value}
                                    option={option}
                                    isRecommended={
                                        option.value === recommended_package
                                    }
                                    isCurrent={
                                        current_subscription?.is_active &&
                                        current_subscription.package ===
                                            option.value
                                    }
                                    isSelected={
                                        form.data.package === option.value
                                    }
                                    onSelect={(value) =>
                                        form.setData("package", value)
                                    }
                                />
                            ))}
                        </div>
                    </section>

                    <section className="space-y-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle className="text-2xl">
                                    ملخص الاختيار
                                </CardTitle>
                                <CardDescription className="text-sm leading-6">
                                    تأكد من تفاصيل الباقة قبل التفعيل.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {selectedOption ? (
                                    <>
                                        <div className="rounded-3xl border bg-amber-50 p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="space-y-2">
                                                    <Badge>
                                                        {selectedOption.label}
                                                    </Badge>
                                                    <p className="text-sm leading-6 text-amber-900/80">
                                                        {
                                                            selectedOption.description
                                                        }
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs text-amber-700">
                                                        القيمة
                                                    </p>
                                                    <p className="mt-1 text-2xl font-semibold text-amber-900">
                                                        {formatCurrency(
                                                            selectedOption.amount,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-muted-foreground">
                                                    مدة الباقة
                                                </span>
                                                <span className="font-medium">
                                                    {
                                                        selectedOption.duration_days
                                                    }{" "}
                                                    يوم
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-muted-foreground">
                                                    نوع العملية
                                                </span>
                                                <span className="font-medium">
                                                    {isReplacingCurrent
                                                        ? "استبدال الباقة الحالية"
                                                        : "تفعيل باقة جديدة"}
                                                </span>
                                            </div>
                                            {current_subscription ? (
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-muted-foreground">
                                                        الباقة الحالية
                                                    </span>
                                                    <span className="font-medium">
                                                        {
                                                            current_subscription.package_label
                                                        }
                                                    </span>
                                                </div>
                                            ) : null}
                                        </div>

                                        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                                            {selectionHint(
                                                selectedOption,
                                                isReplacingCurrent,
                                            )}
                                        </div>

                                        <div className="grid gap-3">
                                            {selectedOption.features.map(
                                                (feature) => (
                                                    <div
                                                        key={`selected-${feature}`}
                                                        className="rounded-2xl border bg-muted/20 px-4 py-3 text-sm"
                                                    >
                                                        {feature}
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </>
                                ) : null}

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={
                                        form.processing || !selectedOption
                                    }
                                >
                                    <CreditCard className="size-4" />
                                    {form.processing
                                        ? "جارٍ تفعيل الباقة..."
                                        : "تأكيد التفعيل"}
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>الاشتراك الحالي</CardTitle>
                                <CardDescription className="text-sm leading-6">
                                    آخر حالة اشتراك مسجلة على المتجر.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {current_subscription ? (
                                    <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-muted-foreground">
                                                الباقة
                                            </span>
                                            <span className="font-medium">
                                                {
                                                    current_subscription.package_label
                                                }
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-muted-foreground">
                                                الحالة
                                            </span>
                                            <span className="font-medium">
                                                {
                                                    current_subscription.status_label
                                                }
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-muted-foreground">
                                                النهاية
                                            </span>
                                            <span className="font-medium">
                                                {formatDate(
                                                    current_subscription.end_date,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                                        لا توجد باقة سابقة على هذا المتجر.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </section>
                </form>
            </div>
        </>
    );
}

CraftsmanSubscriptionRenewPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanSubscriptionRenewPage;
