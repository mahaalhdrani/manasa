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
import { adminDashboard, adminSettingsPayment } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    AdminPaymentSettings,
    AdminPaymentSettingsPageProps,
} from "@/types/models/admin-site-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import { useEffect } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "إعدادات المنصة", href: adminSettingsPayment() },
    { title: "الدفع", href: adminSettingsPayment() },
];

const textareaClassName =
    "min-h-32 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface ToggleFieldProps {
    checked: boolean;
    title: string;
    description: string;
    onCheckedChange: (checked: boolean) => void;
}

function ToggleField({
    checked,
    title,
    description,
    onCheckedChange,
}: ToggleFieldProps) {
    return (
        <div className="flex items-start justify-between gap-4 rounded-2xl border bg-muted/20 px-4 py-4">
            <div className="space-y-1">
                <p className="text-sm font-medium">{title}</p>
                <p className="text-sm leading-6 text-muted-foreground">
                    {description}
                </p>
            </div>
            <Switch checked={checked} onCheckedChange={onCheckedChange} />
        </div>
    );
}

function AdminPaymentSettingsPage() {
    const { settings, flash } = usePage<AdminPaymentSettingsPageProps>().props;
    const form = useForm<AdminPaymentSettings>({
        payment_gateway_label: settings.payment_gateway_label ?? "",
        payment_gateway_enabled: settings.payment_gateway_enabled,
        cash_on_delivery_enabled: settings.cash_on_delivery_enabled,
        bank_transfer_enabled: settings.bank_transfer_enabled,
        bank_transfer_account_name:
            settings.bank_transfer_account_name ?? "",
        bank_transfer_iban: settings.bank_transfer_iban ?? "",
        bank_transfer_instructions:
            settings.bank_transfer_instructions ?? "",
    });

    useEffect(() => {
        form.setData({
            payment_gateway_label: settings.payment_gateway_label ?? "",
            payment_gateway_enabled: settings.payment_gateway_enabled,
            cash_on_delivery_enabled: settings.cash_on_delivery_enabled,
            bank_transfer_enabled: settings.bank_transfer_enabled,
            bank_transfer_account_name:
                settings.bank_transfer_account_name ?? "",
            bank_transfer_iban: settings.bank_transfer_iban ?? "",
            bank_transfer_instructions:
                settings.bank_transfer_instructions ?? "",
        });
    }, [settings]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(adminSettingsPayment());
    };

    return (
        <>
            <Head title="إعدادات الدفع" />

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
                    <CardHeader className="space-y-3">
                        <CardTitle className="text-2xl">
                            إعدادات الدفع
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            اضبط وسائل الدفع المتاحة للعملاء، وبيانات التحويل
                            البنكي، والنصوص التي تظهر أثناء إتمام الطلب.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="space-y-8">
                            <section className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        اسم بوابة الدفع
                                    </span>
                                    <Input
                                        value={form.data.payment_gateway_label}
                                        onChange={(event) =>
                                            form.setData(
                                                "payment_gateway_label",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="مثال: الدفع الإلكتروني"
                                    />
                                    {form.errors.payment_gateway_label ? (
                                        <p className="text-xs text-destructive">
                                            {
                                                form.errors
                                                    .payment_gateway_label
                                            }
                                        </p>
                                    ) : null}
                                </label>

                                <ToggleField
                                    checked={form.data.payment_gateway_enabled}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            "payment_gateway_enabled",
                                            checked,
                                        )
                                    }
                                    title="تفعيل الدفع الإلكتروني"
                                    description="إظهار وسيلة الدفع الإلكتروني في الواجهة وصفحات الشراء."
                                />

                                <ToggleField
                                    checked={
                                        form.data.cash_on_delivery_enabled
                                    }
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            "cash_on_delivery_enabled",
                                            checked,
                                        )
                                    }
                                    title="الدفع عند الاستلام"
                                    description="السماح للعميل بإتمام الطلب مع الدفع عند الاستلام."
                                />

                                <div className="md:col-span-2">
                                    <ToggleField
                                        checked={
                                            form.data.bank_transfer_enabled
                                        }
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                "bank_transfer_enabled",
                                                checked,
                                            )
                                        }
                                        title="التحويل البنكي"
                                        description="إظهار خيار التحويل البنكي مع تعليمات الحساب البنكي في صفحة الدفع."
                                    />
                                </div>
                            </section>

                            <section className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        اسم صاحب الحساب
                                    </span>
                                    <Input
                                        value={
                                            form.data
                                                .bank_transfer_account_name ??
                                            ""
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "bank_transfer_account_name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.bank_transfer_account_name ? (
                                        <p className="text-xs text-destructive">
                                            {
                                                form.errors
                                                    .bank_transfer_account_name
                                            }
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        IBAN
                                    </span>
                                    <Input
                                        value={
                                            form.data.bank_transfer_iban ?? ""
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "bank_transfer_iban",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.bank_transfer_iban ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.bank_transfer_iban}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        تعليمات التحويل البنكي
                                    </span>
                                    <textarea
                                        className={textareaClassName}
                                        value={
                                            form.data
                                                .bank_transfer_instructions ??
                                            ""
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "bank_transfer_instructions",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="اكتب الخطوات التي يجب على العميل اتباعها بعد التحويل."
                                    />
                                    {form.errors.bank_transfer_instructions ? (
                                        <p className="text-xs text-destructive">
                                            {
                                                form.errors
                                                    .bank_transfer_instructions
                                            }
                                        </p>
                                    ) : null}
                                </label>
                            </section>

                            <div className="flex flex-wrap gap-3">
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={form.processing}
                                >
                                    حفظ إعدادات الدفع
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminPaymentSettingsPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminPaymentSettingsPage;
