import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import AppLayout from "@/layouts/app-layout";
import { adminDashboard, adminSettingsGeneral } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    AdminGeneralSettings,
    AdminGeneralSettingsPageProps,
} from "@/types/models/admin-site-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import { useEffect } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "إعدادات المنصة", href: adminSettingsGeneral() },
    { title: "الإعدادات العامة", href: adminSettingsGeneral() },
];

const textareaClassName =
    "min-h-32 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function AdminGeneralSettingsPage() {
    const { settings, flash } = usePage<AdminGeneralSettingsPageProps>().props;
    const form = useForm<AdminGeneralSettings>({
        site_name: settings.site_name ?? "",
        site_tagline: settings.site_tagline ?? "",
        site_description: settings.site_description ?? "",
        site_logo: settings.site_logo ?? "",
        phone_primary: settings.phone_primary ?? "",
        email_primary: settings.email_primary ?? "",
        address: settings.address ?? "",
        footer_text: settings.footer_text ?? "",
        twitter: settings.twitter ?? "",
        facebook: settings.facebook ?? "",
        instagram: settings.instagram ?? "",
        linkedin: settings.linkedin ?? "",
        youtube: settings.youtube ?? "",
        whatsapp: settings.whatsapp ?? "",
    });

    useEffect(() => {
        form.setData({
            site_name: settings.site_name ?? "",
            site_tagline: settings.site_tagline ?? "",
            site_description: settings.site_description ?? "",
            site_logo: settings.site_logo ?? "",
            phone_primary: settings.phone_primary ?? "",
            email_primary: settings.email_primary ?? "",
            address: settings.address ?? "",
            footer_text: settings.footer_text ?? "",
            twitter: settings.twitter ?? "",
            facebook: settings.facebook ?? "",
            instagram: settings.instagram ?? "",
            linkedin: settings.linkedin ?? "",
            youtube: settings.youtube ?? "",
            whatsapp: settings.whatsapp ?? "",
        });
    }, [settings]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(adminSettingsGeneral());
    };

    return (
        <>
            <Head title="الإعدادات العامة" />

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
                            الإعدادات العامة للمنصة
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            حدّث هوية المنصة، بيانات التواصل العامة، وروابط
                            الشبكات الاجتماعية التي تظهر في الواجهة العامة.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="space-y-8">
                            <section className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        اسم المنصة
                                    </span>
                                    <Input
                                        value={form.data.site_name}
                                        onChange={(event) =>
                                            form.setData(
                                                "site_name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.site_name ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.site_name}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        الشعار النصي المختصر
                                    </span>
                                    <Input
                                        value={form.data.site_tagline ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "site_tagline",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="رسالة مختصرة تظهر مع اسم المنصة"
                                    />
                                    {form.errors.site_tagline ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.site_tagline}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        وصف المنصة
                                    </span>
                                    <textarea
                                        className={textareaClassName}
                                        value={
                                            form.data.site_description ?? ""
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                "site_description",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="نبذة موجزة عن المنصة ودورها"
                                    />
                                    {form.errors.site_description ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.site_description}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        رابط الشعار أو الصورة التعريفية
                                    </span>
                                    <Input
                                        value={form.data.site_logo ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "site_logo",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="https://example.com/logo.png"
                                        dir="ltr"
                                    />
                                    {form.errors.site_logo ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.site_logo}
                                        </p>
                                    ) : null}
                                </label>
                            </section>

                            <section className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        الهاتف الرئيسي
                                    </span>
                                    <Input
                                        value={form.data.phone_primary ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "phone_primary",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.phone_primary ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.phone_primary}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        البريد الإلكتروني الرئيسي
                                    </span>
                                    <Input
                                        type="email"
                                        value={form.data.email_primary ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "email_primary",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.email_primary ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.email_primary}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        العنوان
                                    </span>
                                    <Input
                                        value={form.data.address ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "address",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.address ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.address}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        نص الفوتر
                                    </span>
                                    <textarea
                                        className="min-h-24 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        value={form.data.footer_text ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "footer_text",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="نص حقوق النشر أو رسالة الفوتر"
                                    />
                                    {form.errors.footer_text ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.footer_text}
                                        </p>
                                    ) : null}
                                </label>
                            </section>

                            <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        Twitter / X
                                    </span>
                                    <Input
                                        value={form.data.twitter ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "twitter",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                        placeholder="https://x.com/your-brand"
                                    />
                                    {form.errors.twitter ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.twitter}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        Facebook
                                    </span>
                                    <Input
                                        value={form.data.facebook ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "facebook",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.facebook ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.facebook}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        Instagram
                                    </span>
                                    <Input
                                        value={form.data.instagram ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "instagram",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.instagram ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.instagram}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        LinkedIn
                                    </span>
                                    <Input
                                        value={form.data.linkedin ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "linkedin",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.linkedin ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.linkedin}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        YouTube
                                    </span>
                                    <Input
                                        value={form.data.youtube ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "youtube",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.youtube ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.youtube}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        WhatsApp
                                    </span>
                                    <Input
                                        value={form.data.whatsapp ?? ""}
                                        onChange={(event) =>
                                            form.setData(
                                                "whatsapp",
                                                event.target.value,
                                            )
                                        }
                                        dir="ltr"
                                    />
                                    {form.errors.whatsapp ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.whatsapp}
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
                                    حفظ الإعدادات العامة
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminGeneralSettingsPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminGeneralSettingsPage;
