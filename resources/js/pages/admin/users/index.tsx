import PaginationArabic from "@/components/pagination";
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
import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminUsersCreate,
    adminUsersEdit,
    adminUsersIndex,
    adminUsersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminUsersIndexPageProps } from "@/types/models/admin-user";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CirclePlus,
    PencilLine,
    Search,
    ShieldCheck,
    UserCheck2,
    UserRound,
    Users,
    UserX2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "المستخدمون", href: adminUsersIndex() },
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

function AdminUsersIndexPage() {
    const { users, filters: initialFilters, summary, role_options, flash } =
        usePage<AdminUsersIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminUsersIndex(),
                {
                    search: filters.search || undefined,
                    role: filters.role === "all" ? undefined : filters.role,
                    status:
                        filters.status === "all" ? undefined : filters.status,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const resetFilters = () => {
        const clearedFilters = {
            search: "",
            role: "all" as const,
            status: "all" as const,
        };

        setFilters(clearedFilters);
        startTransition(() => {
            router.get(
                adminUsersIndex(),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const summaryCards = [
        {
            label: "إجمالي المستخدمين",
            value: summary.total_users,
            icon: Users,
        },
        {
            label: "الحسابات النشطة",
            value: summary.active_users,
            icon: UserCheck2,
        },
        {
            label: "الحسابات الموقوفة",
            value: summary.inactive_users,
            icon: UserX2,
        },
        {
            label: "مديرو النظام",
            value: summary.admins_count,
            icon: ShieldCheck,
        },
        {
            label: "الحرفيون",
            value: summary.craftsmen_count,
            icon: Users,
        },
        {
            label: "العملاء",
            value: summary.customers_count,
            icon: UserRound,
        },
    ];

    return (
        <>
            <Head title="إدارة المستخدمين" />

            <div className="space-y-6">
                {flash?.success ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {flash.success}
                    </div>
                ) : null}

                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <h1 className="text-3xl font-semibold">
                                إدارة المستخدمين
                            </h1>
                            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                                راقب جميع حسابات المنصة، وابحث حسب الدور أو حالة
                                التفعيل، وأنشئ حسابات جديدة عند الحاجة.
                            </p>
                        </div>

                        <Button size="lg" asChild>
                            <Link href={adminUsersCreate()}>
                                <CirclePlus className="size-4" />
                                مستخدم جديد
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                        className="grid gap-4 xl:grid-cols-[1fr_220px_220px_auto_auto]"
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
                                        setFilters((currentFilters) => ({
                                            ...currentFilters,
                                            search: event.target.value,
                                        }))
                                    }
                                    placeholder="الاسم أو البريد أو الهاتف أو المتجر"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الدور</span>
                            <Select
                                value={filters.role}
                                onValueChange={(value) =>
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        role: value as AdminUsersIndexPageProps["filters"]["role"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    {role_options.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحالة</span>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        status: value as AdminUsersIndexPageProps["filters"]["status"],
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

                        <div className="flex items-end">
                            <Button
                                type="submit"
                                size="lg"
                                disabled={isPending}
                            >
                                تطبيق
                            </Button>
                        </div>

                        <div className="flex items-end">
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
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
                            قائمة المستخدمين
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            جميع الحسابات الظاهرة هنا حقيقية ومربوطة ببيانات
                            النظام الحالية.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {users.data.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[920px] text-sm">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="px-4 py-3 text-right">
                                                    المستخدم
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    الدور
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    حالة الحساب
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    المتجر / الملف
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    تاريخ الإنشاء
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    إجراءات
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.data.map((user) => (
                                                <tr
                                                    key={user.id}
                                                    className="border-b last:border-b-0"
                                                >
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-1">
                                                            <div className="inline-flex items-center gap-2 font-medium">
                                                                <UserRound className="size-4 text-muted-foreground" />
                                                                {user.name}
                                                            </div>
                                                            <p className="text-muted-foreground">
                                                                {user.email}
                                                            </p>
                                                            <p className="text-muted-foreground">
                                                                {user.phone ||
                                                                    "لا يوجد هاتف"}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="flex flex-wrap gap-2">
                                                            {user.role_labels.map(
                                                                (label) => (
                                                                    <Badge
                                                                        key={`${user.id}-${label}`}
                                                                        variant="outline"
                                                                    >
                                                                        {
                                                                            label
                                                                        }
                                                                    </Badge>
                                                                ),
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-2">
                                                            <Badge
                                                                variant={
                                                                    user.is_active
                                                                        ? "default"
                                                                        : "destructive"
                                                                }
                                                            >
                                                                {user.is_active
                                                                    ? "نشط"
                                                                    : "موقوف"}
                                                            </Badge>
                                                            {user.store_name ? (
                                                                <Badge
                                                                    variant={
                                                                        user.store_is_verified
                                                                            ? "secondary"
                                                                            : "outline"
                                                                    }
                                                                >
                                                                    {user.store_is_verified
                                                                        ? "متجر موثق"
                                                                        : "متجر غير موثق"}
                                                                </Badge>
                                                            ) : null}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-1 text-muted-foreground">
                                                            <p>
                                                                {user.store_name ??
                                                                    "لا يوجد متجر"}
                                                            </p>
                                                            <p>
                                                                {user.headline ??
                                                                    "لا يوجد مسمى مهني"}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top text-muted-foreground">
                                                        {formatDate(
                                                            user.created_at,
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="flex flex-wrap gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={adminUsersShow(
                                                                        user.id,
                                                                    )}
                                                                >
                                                                    عرض
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={adminUsersEdit(
                                                                        user.id,
                                                                    )}
                                                                >
                                                                    <PencilLine className="size-4" />
                                                                    تعديل
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {users.last_page > 1 ? (
                                    <PaginationArabic meta={users} />
                                ) : null}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-dashed px-6 py-12 text-center">
                                <Users className="mx-auto size-8 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">
                                    لا توجد نتائج مطابقة
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    لم نجد مستخدمين يطابقون عوامل التصفية
                                    الحالية. يمكنك إعادة ضبط البحث أو إنشاء حساب
                                    جديد.
                                </p>
                                <div className="mt-5 flex flex-wrap justify-center gap-3">
                                    <Button asChild>
                                        <Link href={adminUsersCreate()}>
                                            <CirclePlus className="size-4" />
                                            مستخدم جديد
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={resetFilters}
                                    >
                                        مسح التصفية
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminUsersIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminUsersIndexPage;
