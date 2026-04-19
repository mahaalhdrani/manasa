import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import AppLayout from "@/layouts/app-layout";
import { adminDashboard, adminSettingsAppearance } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    AdminAppearanceSettings,
    AdminAppearanceSettingsPageProps,
} from "@/types/models/admin-site-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import { useEffect } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "إعدادات المنصة", href: adminSettingsAppearance() },
    { title: "المظهر واللغة", href: adminSettingsAppearance() },
];

const themeOptions: Array<{
    value: AdminAppearanceSettings["theme"];
    label: string;
}> = [
    { value: "system", label: "حسب النظام" },
    { value: "light", label: "فاتح" },
    { value: "dark", label: "داكن" },
];

const directionOptions: Array<{
    value: AdminAppearanceSettings["direction"];
    label: string;
}> = [
    { value: "rtl", label: "من اليمين إلى اليسار" },
    { value: "ltr", label: "من اليسار إلى اليمين" },
];

function AdminAppearanceSettingsPage() {
    const { settings, language_options, flash } =
        usePage<AdminAppearanceSettingsPageProps>().props;
    const form = useForm<AdminAppearanceSettings>({
        theme: settings.theme,
        language: settings.language,
        direction: settings.direction,
        languages_enabled: settings.languages_enabled,
        language_switch_enabled: settings.language_switch_enabled,
    });

    useEffect(() => {
        form.setData({
            theme: settings.theme,
            language: settings.language,
            direction: settings.direction,
            languages_enabled: settings.languages_enabled,
            language_switch_enabled: settings.language_switch_enabled,
        });
    }, [settings]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(adminSettingsAppearance());
    };

    const toggleLanguage = (value: "ar" | "en", checked: boolean) => {
        const currentValues = new Set(form.data.languages_enabled);

        if (checked) {
            currentValues.add(value);
        } else {
            currentValues.delete(value);
        }

        form.setData(
            "languages_enabled",
            Array.from(currentValues) as Array<"ar" | "en">,
        );
    };

    return (
        <>
            <Head title="إعدادات المظهر واللغة" />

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
                            المظهر واللغة
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            اضبط الوضع البصري الافتراضي للمنصة، اللغة الأساسية،
                            اتجاه الواجهة، واللغات المتاحة للتبديل.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="space-y-8">
                            <section className="grid gap-5 md:grid-cols-3">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        المظهر الافتراضي
                                    </span>
                                    <Select
                                        value={form.data.theme}
                                        onValueChange={(value) =>
                                            form.setData(
                                                "theme",
                                                value as AdminAppearanceSettings["theme"],
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {themeOptions.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.theme ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.theme}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        اللغة الافتراضية
                                    </span>
                                    <Select
                                        value={form.data.language}
                                        onValueChange={(value) =>
                                            form.setData(
                                                "language",
                                                value as AdminAppearanceSettings["language"],
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {language_options.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.language ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.language}
                                        </p>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        اتجاه الواجهة
                                    </span>
                                    <Select
                                        value={form.data.direction}
                                        onValueChange={(value) =>
                                            form.setData(
                                                "direction",
                                                value as AdminAppearanceSettings["direction"],
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {directionOptions.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {form.errors.direction ? (
                                        <p className="text-xs text-destructive">
                                            {form.errors.direction}
                                        </p>
                                    ) : null}
                                </label>
                            </section>

                            <section className="space-y-4">
                                <div className="space-y-1">
                                    <h2 className="text-lg font-semibold">
                                        اللغات المتاحة
                                    </h2>
                                    <p className="text-sm leading-6 text-muted-foreground">
                                        اختر اللغات التي يمكن للمستخدم التبديل
                                        بينها من الواجهة العامة.
                                    </p>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    {language_options.map((option) => (
                                        <label
                                            key={option.value}
                                            className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-muted/20 px-4 py-4"
                                        >
                                            <input
                                                type="checkbox"
                                                className="mt-1 h-4 w-4 rounded border"
                                                checked={form.data.languages_enabled.includes(
                                                    option.value,
                                                )}
                                                onChange={(event) =>
                                                    toggleLanguage(
                                                        option.value,
                                                        event.target.checked,
                                                    )
                                                }
                                            />
                                            <span className="space-y-1">
                                                <span className="block text-sm font-medium">
                                                    {option.label}
                                                </span>
                                                <span className="block text-sm text-muted-foreground">
                                                    رمز اللغة:{" "}
                                                    <span dir="ltr">
                                                        {option.value}
                                                    </span>
                                                </span>
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                {form.errors.languages_enabled ? (
                                    <p className="text-xs text-destructive">
                                        {form.errors.languages_enabled}
                                    </p>
                                ) : null}
                            </section>

                            <section className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">
                                            إظهار مبدّل اللغة
                                        </p>
                                        <p className="text-sm leading-6 text-muted-foreground">
                                            عند تعطيله ستبقى اللغة الافتراضية
                                            فقط ظاهرة للمستخدمين حتى لو كانت أكثر
                                            من لغة مفعّلة داخليًا.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={
                                            form.data.language_switch_enabled
                                        }
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                "language_switch_enabled",
                                                checked,
                                            )
                                        }
                                    />
                                </div>
                                {form.errors.language_switch_enabled ? (
                                    <p className="mt-3 text-xs text-destructive">
                                        {form.errors.language_switch_enabled}
                                    </p>
                                ) : null}
                            </section>

                            <div className="flex flex-wrap gap-3">
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={form.processing}
                                >
                                    حفظ إعدادات المظهر
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminAppearanceSettingsPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminAppearanceSettingsPage;
