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
import { adminDashboard, adminSettingsNotifications } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    AdminNotificationSettings,
    AdminNotificationSettingsPageProps,
} from "@/types/models/admin-site-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import { useEffect } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "إعدادات المنصة", href: adminSettingsNotifications() },
    { title: "الإشعارات", href: adminSettingsNotifications() },
];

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

function AdminNotificationSettingsPage() {
    const { settings, flash } =
        usePage<AdminNotificationSettingsPageProps>().props;
    const form = useForm<AdminNotificationSettings>({
        admin_email_notifications_enabled:
            settings.admin_email_notifications_enabled,
        admin_sms_notifications_enabled:
            settings.admin_sms_notifications_enabled,
        admin_order_alert_email: settings.admin_order_alert_email ?? "",
        admin_support_email: settings.admin_support_email ?? "",
        admin_daily_report_enabled: settings.admin_daily_report_enabled,
    });

    useEffect(() => {
        form.setData({
            admin_email_notifications_enabled:
                settings.admin_email_notifications_enabled,
            admin_sms_notifications_enabled:
                settings.admin_sms_notifications_enabled,
            admin_order_alert_email: settings.admin_order_alert_email ?? "",
            admin_support_email: settings.admin_support_email ?? "",
            admin_daily_report_enabled: settings.admin_daily_report_enabled,
        });
    }, [settings]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(adminSettingsNotifications());
    };

    return (
        <>
            <Head title="إعدادات الإشعارات" />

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
                            إعدادات الإشعارات الإدارية
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            تحكم في تنبيهات البريد والرسائل للإدارة، وعناوين
                            الاستقبال المستخدمة للأوامر والتنبيهات اليومية.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="space-y-8">
                            <section className="grid gap-4 md:grid-cols-2">
                                <ToggleField
                                    checked={
                                        form.data
                                            .admin_email_notifications_enabled
                                    }
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            "admin_email_notifications_enabled",
                                            checked,
                                        )
                                    }
                                    title="تنبيهات البريد الإداري"
                                    description="إرسال إشعارات البريد الإلكتروني عند الأحداث المهمة مثل الطلبات والمشاكل التشغيلية."
                                />

                                <ToggleField
                                    checked={
                                        form.data
                                            .admin_sms_notifications_enabled
                                    }
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            "admin_sms_notifications_enabled",
                                            checked,
                                        )
                                    }
                                    title="تنبيهات الرسائل النصية"
                                    description="إرسال رسائل قصيرة للتنبيهات الحرجة التي تحتاج متابعة سريعة."
                                />

                                <div className="md:col-span-2">
                                    <ToggleField
                                        checked={
                                            form.data
                                                .admin_daily_report_enabled
                                        }
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                "admin_daily_report_enabled",
                                                checked,
                                            )
                                        }
                                        title="التقرير اليومي"
                                        description="إرسال ملخص يومي لحالة الطلبات والاشتراكات والتوثيق إلى إدارة المنصة."
                                    />
                                </div>
                            </section>

                            <section className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        بريد تنبيهات الطلبات
                                    </span>
                                    <Input
                                        type="email"
                                        value={
                                            form.data.admin_order_alert_email ??
                                            ""
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "admin_order_alert_email",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                        placeholder="orders@example.com"
                                    />
                                    {form.errors.admin_order_alert_email ? (
                                        <p className="text-xs text-destructive">
                                            {
                                                form.errors
                                                    .admin_order_alert_email
                                            }
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        بريد الدعم الإداري
                                    </span>
                                    <Input
                                        type="email"
                                        value={
                                            form.data.admin_support_email ?? ""
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "admin_support_email",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                        placeholder="support@example.com"
                                    />
                                    {form.errors.admin_support_email ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.admin_support_email}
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
                                    حفظ إعدادات الإشعارات
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminNotificationSettingsPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminNotificationSettingsPage;
