import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import AppLayout from "@/layouts/app-layout";
import { craftsmanDashboard, craftsmanSettingsShipping } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanShippingFormValues,
    CraftsmanShippingSettingsPageProps,
} from "@/types/models/craftsman-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "إعدادات الحرفي", href: craftsmanSettingsShipping() },
    { title: "الشحن والاستلام", href: craftsmanSettingsShipping() },
];

function CraftsmanSettingsShippingPage() {
    const { shipping, store, flash } =
        usePage<CraftsmanShippingSettingsPageProps>().props;
    const form = useForm<CraftsmanShippingFormValues>({
        shipping_enabled: shipping.shipping_enabled,
        pickup_enabled: shipping.pickup_enabled,
        local_shipping_fee: shipping.local_shipping_fee,
        national_shipping_fee: shipping.national_shipping_fee,
        free_shipping_threshold: shipping.free_shipping_threshold,
        estimated_shipping_days: shipping.estimated_shipping_days,
        shipping_notes: shipping.shipping_notes,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(craftsmanSettingsShipping());
    };

    return (
        <>
            <Head title="الشحن والاستلام" />

            <div className="space-y-6">
                <SettingsNavigation />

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

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            الشحن والاستلام
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            اضبط رسوم الشحن وخيارات الاستلام الخاصة بمتجر{" "}
                            <span className="font-medium text-foreground">
                                {store.name}
                            </span>
                            .
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="grid gap-6">
                            <section className="grid gap-4 md:grid-cols-2">
                                <div className="flex items-center justify-between gap-4 rounded-2xl border bg-muted/20 px-4 py-4">
                                    <div className="space-y-1">
                                        <h3 className="font-semibold">
                                            تفعيل الشحن
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            إتاحة خدمة شحن الطلبات للعملاء.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={form.data.shipping_enabled}
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                "shipping_enabled",
                                                checked,
                                            )
                                        }
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-4 rounded-2xl border bg-muted/20 px-4 py-4">
                                    <div className="space-y-1">
                                        <h3 className="font-semibold">
                                            تفعيل الاستلام
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            السماح للعميل باستلام الطلب من
                                            المتجر.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={form.data.pickup_enabled}
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                "pickup_enabled",
                                                checked,
                                            )
                                        }
                                    />
                                </div>
                            </section>

                            <section className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        رسوم الشحن المحلي
                                    </span>
                                    <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.local_shipping_fee}
                                        onChange={(event) =>
                                            form.setData(
                                                "local_shipping_fee",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.local_shipping_fee ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.local_shipping_fee}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        رسوم الشحن الوطني
                                    </span>
                                    <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.national_shipping_fee}
                                        onChange={(event) =>
                                            form.setData(
                                                "national_shipping_fee",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.national_shipping_fee ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.national_shipping_fee}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        حد الشحن المجاني
                                    </span>
                                    <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={
                                            form.data.free_shipping_threshold
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "free_shipping_threshold",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="اختياري"
                                    />
                                    {form.errors.free_shipping_threshold ? (
                                        <span className="text-xs text-destructive">
                                            {
                                                form.errors
                                                    .free_shipping_threshold
                                            }
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        مدة الشحن التقديرية بالأيام
                                    </span>
                                    <Input
                                        type="number"
                                        min="1"
                                        value={
                                            form.data.estimated_shipping_days
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "estimated_shipping_days",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.estimated_shipping_days ? (
                                        <span className="text-xs text-destructive">
                                            {
                                                form.errors
                                                    .estimated_shipping_days
                                            }
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        ملاحظات الشحن
                                    </span>
                                    <textarea
                                        className="min-h-36 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        value={form.data.shipping_notes}
                                        onChange={(event) =>
                                            form.setData(
                                                "shipping_notes",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="اشرح أي تفاصيل مهمة تخص الشحن أو الاستلام أو التوقيت."
                                    />
                                    {form.errors.shipping_notes ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.shipping_notes}
                                        </span>
                                    ) : null}
                                </label>
                            </section>

                            <div className="flex flex-wrap gap-3">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    حفظ إعدادات الشحن
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CraftsmanSettingsShippingPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanSettingsShippingPage;
