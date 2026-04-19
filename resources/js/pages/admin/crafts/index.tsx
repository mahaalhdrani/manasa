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
    adminCraftsCreate,
    adminCraftsEdit,
    adminCraftsIndex,
    adminDashboard,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminCraftsIndexPageProps } from "@/types/models/admin-craft";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CirclePlus,
    FolderTree,
    PencilLine,
    Search,
    Shapes,
    Trash2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "الحرف", href: adminCraftsIndex() },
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

function AdminCraftsIndexPage() {
    const { crafts, filters: initialFilters, summary, parent_options, flash } =
        usePage<AdminCraftsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminCraftsIndex(),
                {
                    search: filters.search || undefined,
                    parent:
                        filters.parent === "all" ? undefined : filters.parent,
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
            parent: "all",
        };

        setFilters(cleared);
        startTransition(() => {
            router.get(
                adminCraftsIndex(),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        });
    };

    const deleteCraft = (craftId: number, craftName: string) => {
        if (!window.confirm(`هل تريد حذف الحرفة "${craftName}"؟`)) {
            return;
        }

        router.delete(`/admin/crafts/${craftId}`, {
            preserveScroll: true,
        });
    };

    const summaryCards = [
        {
            label: "إجمالي الحرف",
            value: summary.total_crafts,
            icon: Shapes,
        },
        {
            label: "حرف رئيسية",
            value: summary.root_crafts,
            icon: FolderTree,
        },
        {
            label: "حرف فرعية",
            value: summary.child_crafts,
            icon: FolderTree,
        },
        {
            label: "مرتبطة بعناصر",
            value: summary.used_crafts,
            icon: Shapes,
        },
    ];

    return (
        <>
            <Head title="إدارة الحرف" />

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
                            <h1 className="text-3xl font-semibold">الحرف</h1>
                            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                                أدر شجرة الحرف والتصنيفات التي يعتمد عليها
                                النظام في تنظيم المنتجات والخدمات والمتاجر.
                            </p>
                        </div>

                        <Button size="lg" asChild>
                            <Link href={adminCraftsCreate()}>
                                <CirclePlus className="size-4" />
                                حرفة جديدة
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
                        className="grid gap-4 xl:grid-cols-[1fr_260px_auto_auto]"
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
                                    placeholder="اسم الحرفة أو slug أو المسار"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                الحرفة الأب
                            </span>
                            <Select
                                value={filters.parent}
                                onValueChange={(value) =>
                                    setFilters((current) => ({
                                        ...current,
                                        parent: value,
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="root">
                                        الحرف الرئيسية فقط
                                    </SelectItem>
                                    {parent_options.map((option) => (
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
                            قائمة الحرف
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {crafts.data.length > 0 ? (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[980px] text-sm">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="px-4 py-3 text-right">
                                                    الحرفة
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    المسار
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    الارتباطات
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    الإنشاء
                                                </th>
                                                <th className="px-4 py-3 text-right">
                                                    إجراءات
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {crafts.data.map((craft) => (
                                                <tr
                                                    key={craft.id}
                                                    className="border-b last:border-b-0"
                                                >
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="space-y-2">
                                                            <p className="font-semibold">
                                                                {craft.name}
                                                            </p>
                                                            <div className="flex flex-wrap gap-2">
                                                                <Badge variant="outline">
                                                                    {craft.slug}
                                                                </Badge>
                                                                {craft.parent_name ? (
                                                                    <Badge variant="secondary">
                                                                        الأب:{" "}
                                                                        {
                                                                            craft.parent_name
                                                                        }
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge variant="default">
                                                                        رئيسية
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <span dir="ltr">
                                                            {craft.path ||
                                                                craft.slug}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 align-top">
                                                        <div className="flex flex-wrap gap-2">
                                                            <Badge variant="outline">
                                                                أبناء:{" "}
                                                                {
                                                                    craft.children_count
                                                                }
                                                            </Badge>
                                                            <Badge variant="outline">
                                                                منتجات:{" "}
                                                                {
                                                                    craft.products_count
                                                                }
                                                            </Badge>
                                                            <Badge variant="outline">
                                                                خدمات:{" "}
                                                                {
                                                                    craft.services_count
                                                                }
                                                            </Badge>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 align-top text-muted-foreground">
                                                        {formatDate(
                                                            craft.created_at,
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
                                                                    href={adminCraftsEdit(
                                                                        craft.id,
                                                                    )}
                                                                >
                                                                    <PencilLine className="size-4" />
                                                                    تعديل
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() =>
                                                                    deleteCraft(
                                                                        craft.id,
                                                                        craft.name,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="size-4" />
                                                                حذف
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {crafts.last_page > 1 ? (
                                    <PaginationArabic meta={crafts} />
                                ) : null}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-dashed px-6 py-12 text-center">
                                <Shapes className="mx-auto size-8 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">
                                    لا توجد نتائج مطابقة
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    جرّب تعديل الفلاتر الحالية أو أضف حرفة جديدة.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminCraftsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminCraftsIndexPage;
