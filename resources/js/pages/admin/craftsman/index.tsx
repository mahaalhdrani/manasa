import PaginationArabic from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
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
import AppLayout from "@/layouts/app-layout";
import {
    adminCraftsmenIndex,
    adminCraftsmenShow,
    adminDashboard,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminCraftsmenIndexPageProps } from "@/types/models/admin-craftsman";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    BriefcaseBusiness,
    CreditCard,
    Eye,
    Search,
    Store,
    UserCheck2,
    UserX2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "الحرفيون", href: adminCraftsmenIndex() },
];

const dateFormatter = new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
});

function formatDate(value?: string | null): string {
    if (!value) {
        return "غير متوفر";
    }

    return dateFormatter.format(new Date(value));
}

function AdminCraftsmenIndexPage() {
    const { craftsmen, filters: initialFilters, summary } =
        usePage<AdminCraftsmenIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminCraftsmenIndex(),
                {
                    search: filters.search || undefined,
                    verification:
                        filters.verification === "all"
                            ? undefined
                            : filters.verification,
                    status:
                        filters.status === "all"
                            ? undefined
                            : filters.status,
                    subscription:
                        filters.subscription === "all"
                            ? undefined
                            : filters.subscription,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: "",
            verification: "all" as const,
            status: "all" as const,
            subscription: "all" as const,
        };

        setFilters(cleared);
        startTransition(() => {
            router.get(
                adminCraftsmenIndex(),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        });
    };

    const summaryCards = [
        {
            label: "إجمالي الحرفيين",
            value: summary.total_craftsmen,
            icon: BriefcaseBusiness,
        },
        {
            label: "الحسابات النشطة",
            value: summary.active_craftsmen,
            icon: UserCheck2,
        },
        {
            label: "الحسابات الموقوفة",
            value: summary.inactive_craftsmen,
            icon: UserX2,
        },
        {
            label: "المتاجر الموثقة",
            value: summary.verified_stores,
            icon: BadgeCheck,
        },
        {
            label: "اشتراكات نشطة",
            value: summary.active_subscriptions,
            icon: CreditCard,
        },
    ];

    return (
        <>
            <Head title="إدارة الحرفيين" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">الحرفيون</h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            متابعة أصحاب الحرف، حالة متاجرهم، توثيقها، وحالة
                            اشتراكاتهم من شاشة واحدة.
                        </p>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {summaryCards.map((item) => (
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

                <section className="rounded-3xl border bg-card p-6">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            applyFilters();
                        }}
                        className="grid gap-4 xl:grid-cols-[1fr_180px_180px_180px_auto_auto]"
                    >
                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                بحث سريع
                            </span>
                            <div className="relative">
                                <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={filters.search}
                                    onChange={(event) =>
                                        setFilters((current) => ({
                                            ...current,
                                            search: event.target.value,
                                        }))
                                    }
                                    placeholder="الاسم أو المتجر أو البريد"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">التوثيق</span>
                            <Select
                                value={filters.verification}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        verification:
                                            value as AdminCraftsmenIndexPageProps["filters"]["verification"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="verified">
                                        موثق
                                    </SelectItem>
                                    <SelectItem value="unverified">
                                        غير موثق
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحالة</span>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        status:
                                            value as AdminCraftsmenIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">نشط</SelectItem>
                                    <SelectItem value="inactive">
                                        موقوف
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                الاشتراك
                            </span>
                            <Select
                                value={filters.subscription}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        subscription:
                                            value as AdminCraftsmenIndexPageProps["filters"]["subscription"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="active">نشط</SelectItem>
                                    <SelectItem value="inactive">
                                        غير نشط
                                    </SelectItem>
                                    <SelectItem value="none">
                                        بلا اشتراك
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </label>

                        <div className="flex items-end">
                            <Button type="submit" disabled={isPending}>
                                تطبيق
                            </Button>
                        </div>

                        <div className="flex items-end">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isPending}
                                onClick={resetFilters}
                            >
                                إعادة ضبط
                            </Button>
                        </div>
                    </form>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            قائمة الحرفيين
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {craftsmen.data.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[980px] text-sm">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="px-4 py-3 text-right">
                                                    الحرفي
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    المتجر
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    النشاط
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    الاشتراك
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    تاريخ الانضمام
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    إجراء
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {craftsmen.data.map((craftsman) => (
                                                <tr
                                                    key={craftsman.id}
                                                    className="border-b last:border-b-0"
                                                >
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-1">
                                                            <p className="font-semibold">
                                                                {craftsman.name}
                                                            </p>
                                                            <p className="text-muted-foreground">
                                                                {
                                                                    craftsman.email
                                                                }
                                                            </p>
                                                            <p className="text-muted-foreground">
                                                                {craftsman.headline ||
                                                                    "بدون مسمى مهني"}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-2">
                                                            <p className="font-medium">
                                                                {craftsman.store_name ||
                                                                    "لا يوجد متجر"}
                                                            </p>
                                                            <div className="flex flex-wrap gap-2">
                                                                <Badge
                                                                    variant={
                                                                        craftsman.store_is_verified
                                                                            ? "default"
                                                                            : "outline"
                                                                    }
                                                                >
                                                                    {craftsman.store_is_verified
                                                                        ? "موثق"
                                                                        : "غير موثق"}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="grid gap-1 text-muted-foreground">
                                                            <span>
                                                                منتجات:{" "}
                                                                {
                                                                    craftsman.products_count
                                                                }
                                                            </span>
                                                            <span>
                                                                خدمات:{" "}
                                                                {
                                                                    craftsman.services_count
                                                                }
                                                            </span>
                                                            <span>
                                                                طلبات:{" "}
                                                                {
                                                                    craftsman.orders_count
                                                                }
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-2">
                                                            <Badge
                                                                variant={
                                                                    craftsman.has_active_subscription
                                                                        ? "secondary"
                                                                        : "outline"
                                                                }
                                                            >
                                                                {craftsman.has_active_subscription
                                                                    ? (craftsman.subscription_label ??
                                                                      "نشط")
                                                                    : "غير نشط"}
                                                            </Badge>
                                                            <Badge
                                                                variant={
                                                                    craftsman.is_active
                                                                        ? "default"
                                                                        : "destructive"
                                                                }
                                                            >
                                                                {craftsman.is_active
                                                                    ? "الحساب نشط"
                                                                    : "الحساب موقوف"}
                                                            </Badge>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top text-muted-foreground">
                                                        {formatDate(
                                                            craftsman.created_at,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={adminCraftsmenShow(
                                                                    craftsman.id,
                                                                )}
                                                            >
                                                                <Eye className="size-4" />
                                                                عرض
                                                            </Link>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {craftsmen.last_page > 1 ? (
                                    <PaginationArabic meta={craftsmen} />
                                ) : null}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-dashed px-6 py-12 text-center">
                                <Store className="mx-auto size-8 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">
                                    لا توجد نتائج مطابقة
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    جرّب تعديل عوامل التصفية أو مسح البحث.
                                </p>
                                <Button
                                    className="mt-5"
                                    variant="outline"
                                    onClick={resetFilters}
                                >
                                    مسح التصفية
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminCraftsmenIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminCraftsmenIndexPage;
