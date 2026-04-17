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
import AppLayout from "@/layouts/app-layout";
import { craftsmanDashboard, craftsmanSettingsStore } from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanStoreFormValues,
    CraftsmanStoreSettingsPageProps,
} from "@/types/models/craftsman-settings";
import { Head, useForm, usePage } from "@inertiajs/react";
import type { FormEvent, ReactNode } from "react";
import SettingsNavigation from "./settings-navigation";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: craftsmanDashboard() },
    { title: "إعدادات الحرفي", href: craftsmanSettingsStore() },
    { title: "بيانات المتجر", href: craftsmanSettingsStore() },
];

function CraftsmanSettingsStorePage() {
    const { store, flash } = usePage<CraftsmanStoreSettingsPageProps>().props;
    const form = useForm<CraftsmanStoreFormValues>({
        name: store.name,
        description: store.description,
        support_phone: store.support_phone,
        support_email: store.support_email,
        custom_order_policy: store.custom_order_policy,
        pickup_notes: store.pickup_notes,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(craftsmanSettingsStore());
    };

    return (
        <>
            <Head title="بيانات المتجر" />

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
                                    بيانات المتجر
                                </CardTitle>
                                <CardDescription className="text-sm leading-6">
                                    حدّث الاسم العام ووصف المتجر ووسائل التواصل
                                    والسياسات التي يحتاجها العميل قبل الطلب.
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
                                        اسم المتجر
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
                                        هاتف الدعم أو المتجر
                                    </span>
                                    <Input
                                        value={form.data.support_phone}
                                        onChange={(event) =>
                                            form.setData(
                                                "support_phone",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.support_phone ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.support_phone}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        بريد الدعم
                                    </span>
                                    <Input
                                        value={form.data.support_email}
                                        onChange={(event) =>
                                            form.setData(
                                                "support_email",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    {form.errors.support_email ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.support_email}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        وصف المتجر
                                    </span>
                                    <textarea
                                        className="min-h-36 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        value={form.data.description}
                                        onChange={(event) =>
                                            form.setData(
                                                "description",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="قدّم وصفًا مختصرًا يوضح نوع المنتجات أو الخدمات التي تقدمها."
                                    />
                                    {form.errors.description ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.description}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        سياسة الطلبات الخاصة
                                    </span>
                                    <textarea
                                        className="min-h-32 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        value={form.data.custom_order_policy}
                                        onChange={(event) =>
                                            form.setData(
                                                "custom_order_policy",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="اشرح كيف يتعامل المتجر مع الطلبات المخصصة أو الأعمال حسب الطلب."
                                    />
                                    {form.errors.custom_order_policy ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.custom_order_policy}
                                        </span>
                                    ) : null}
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="text-sm font-medium">
                                        ملاحظات الاستلام من المتجر
                                    </span>
                                    <textarea
                                        className="min-h-32 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                        value={form.data.pickup_notes}
                                        onChange={(event) =>
                                            form.setData(
                                                "pickup_notes",
                                                event.target.value,
                                            )
                                        }
                                        placeholder="مثال: الاستلام خلال أوقات العمل وبعد تأكيد جاهزية الطلب."
                                    />
                                    {form.errors.pickup_notes ? (
                                        <span className="text-xs text-destructive">
                                            {form.errors.pickup_notes}
                                        </span>
                                    ) : null}
                                </label>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    حفظ بيانات المتجر
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CraftsmanSettingsStorePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanSettingsStorePage;
