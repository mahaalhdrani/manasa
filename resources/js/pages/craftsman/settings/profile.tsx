import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LocationSelectFields } from "@/components/location-select-fields";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import AppLayout from "@/layouts/app-layout";
import { craftsmanDashboard, craftsmanSettingsProfile } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanProfileFormValues,
    CraftsmanProfileSettingsPageProps,
} from "@/types/models/craftsman-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "إعدادات الحرفي", href: craftsmanSettingsProfile() },
    { title: "الملف المهني", href: craftsmanSettingsProfile() },
];

function CraftsmanSettingsProfilePage() {
    const { profile, store, flash } =
        usePage<CraftsmanProfileSettingsPageProps>().props;
    const form = useForm<CraftsmanProfileFormValues>({
        name: profile.name,
        phone: profile.phone ?? "",
        headline: profile.headline ?? "",
        specialty: profile.specialty ?? "",
        experience_years:
            profile.experience_years !== null &&
            profile.experience_years !== undefined
                ? String(profile.experience_years)
                : "",
        bio: profile.bio ?? "",
        address: profile.address ?? "",
        country_id:
            profile.country_id !== null && profile.country_id !== undefined
                ? String(profile.country_id)
                : "",
        governorate_id:
            profile.governorate_id !== null &&
            profile.governorate_id !== undefined
                ? String(profile.governorate_id)
                : "",
        city_id:
            profile.city_id !== null && profile.city_id !== undefined
                ? String(profile.city_id)
                : "",
        portfolio_url: profile.portfolio_url ?? "",
        whatsapp: profile.whatsapp ?? "",
        business_name: profile.business_name ?? "",
        latitude:
            profile.latitude !== null && profile.latitude !== undefined
                ? String(profile.latitude)
                : "",
        longitude:
            profile.longitude !== null && profile.longitude !== undefined
                ? String(profile.longitude)
                : "",
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(craftsmanSettingsProfile());
    };

    return (
        <>
            <Head title="الملف المهني" />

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
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                                <CardTitle className="text-2xl">
                                    الملف المهني
                                </CardTitle>
                                <CardDescription className="text-sm leading-6">
                                    حدّث بياناتك المهنية كما ستظهر في النظام
                                    الداخلي وصفحات العرض لاحقًا.
                                </CardDescription>
                            </div>
                            <Badge
                                variant={
                                    store.is_verified ? "default" : "outline"
                                }
                            >
                                {store.is_verified
                                    ? "المتجر موثق"
                                    : "المتجر غير موثق"}
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={submit} className="grid gap-6">
                            <div className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        الاسم الكامل
                                    </span>
                                    <Input
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.name ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.name}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        البريد الإلكتروني
                                    </span>
                                    <Input
                                        value={profile.email}
                                        disabled
                                        className="bg-muted"
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        رقم الهاتف
                                    </span>
                                    <Input
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData(
                                                "phone",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.phone ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.phone}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        اسم النشاط أو العلامة
                                    </span>
                                    <Input
                                        value={form.data.business_name}
                                        onChange={(event) =>
                                            form.setData(
                                                "business_name",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="مثال: لمسات الحرف"
                                    />
                                    {form.errors.business_name ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.business_name}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        المسمى المهني
                                    </span>
                                    <Input
                                        value={form.data.headline}
                                        onChange={(event) =>
                                            form.setData(
                                                "headline",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="مثال: حرفي خزف معاصر"
                                    />
                                    {form.errors.headline ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.headline}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        التخصص
                                    </span>
                                    <Input
                                        value={form.data.specialty}
                                        onChange={(event) =>
                                            form.setData(
                                                "specialty",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="مثال: تشكيل خزف يدوي"
                                    />
                                    {form.errors.specialty ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.specialty}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        سنوات الخبرة
                                    </span>
                                    <Input
                                        type="number"
                                        min="0"
                                        value={form.data.experience_years}
                                        onChange={(event) =>
                                            form.setData(
                                                "experience_years",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.experience_years ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.experience_years}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        واتساب
                                    </span>
                                    <Input
                                        value={form.data.whatsapp}
                                        onChange={(event) =>
                                            form.setData(
                                                "whatsapp",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.whatsapp ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.whatsapp}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        رابط معرض الأعمال
                                    </span>
                                    <Input
                                        value={form.data.portfolio_url}
                                        onChange={(event) =>
                                            form.setData(
                                                "portfolio_url",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="https://example.com/portfolio"
                                    />
                                    {form.errors.portfolio_url ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.portfolio_url}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        التصنيف الجغرافي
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

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        العنوان
                                    </span>
                                    <Input
                                        value={form.data.address}
                                        onChange={(event) =>
                                            form.setData(
                                                "address",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.address ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.address}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        خط العرض
                                    </span>
                                    <Input
                                        value={form.data.latitude}
                                        onChange={(event) =>
                                            form.setData(
                                                "latitude",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.latitude ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.latitude}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2">
                                    <span className="text-sm font-medium">
                                        خط الطول
                                    </span>
                                    <Input
                                        value={form.data.longitude}
                                        onChange={(event) =>
                                            form.setData(
                                                "longitude",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.longitude ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.longitude}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        نبذة تعريفية
                                    </span>
                                    <textarea
                                        className="min-h-36 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        value={form.data.bio}
                                        onChange={(event) =>
                                            form.setData(
                                                "bio",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="اكتب نبذة تلخص خبرتك، أسلوبك، وما يميز عملك."
                                    />
                                    {form.errors.bio ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.bio}
                                        </span>
                                    ) : null}
                                </label>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    حفظ الملف المهني
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CraftsmanSettingsProfilePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanSettingsProfilePage;
