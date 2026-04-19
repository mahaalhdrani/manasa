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
    adminUsersShow,
    adminVerificationUpdate,
    adminVerificationsIndex,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    AdminVerificationRequestSummary,
    AdminVerificationsIndexPageProps,
} from "@/types/models/admin-verification";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CheckCircle2,
    Clock3,
    FileCheck,
    Search,
    ShieldX,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
    { title: "طلبات التوثيق", href: adminVerificationsIndex() },
];

const dateFormatter = new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
});

function formatDate(value?: string | null): string {
    if (!value) {
        return "غير متوفر";
    }

    return dateFormatter.format(new Date(value));
}

function statusTone(status: AdminVerificationRequestSummary["status"]) {
    switch (status) {
        case "approved":
            return "default" as const;
        case "rejected":
            return "destructive" as const;
        default:
            return "secondary" as const;
    }
}

function VerificationCard({
    verification,
    note,
    onNoteChange,
    onReview,
    processingId,
}: {
    verification: AdminVerificationRequestSummary;
    note: string;
    onNoteChange: (value: string) => void;
    onReview: (
        verificationId: number,
        status: "approved" | "rejected",
    ) => void;
    processingId: number | null;
}) {
    const isProcessing = processingId === verification.id;

    return (
        <Card className="rounded-3xl border-border/70">
            <CardHeader className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                            <Badge variant={statusTone(verification.status)}>
                                {verification.status_label}
                            </Badge>
                            {verification.reviewed_by_name ? (
                                <Badge variant="outline">
                                    راجعه: {verification.reviewed_by_name}
                                </Badge>
                            ) : null}
                        </div>
                        <CardTitle className="text-xl">
                            {verification.user.name}
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            {verification.user.email || "لا يوجد بريد إلكتروني"}
                            <span className="mx-2">•</span>
                            {verification.user.phone || "لا يوجد هاتف"}
                        </CardDescription>
                    </div>

                    <div className="space-y-2 text-left">
                        <p className="text-sm text-muted-foreground">
                            تاريخ الطلب
                        </p>
                        <p className="font-medium">
                            {formatDate(verification.created_at)}
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                        <p className="text-sm text-muted-foreground">
                            المسمى المهني
                        </p>
                        <p className="mt-2 font-medium">
                            {verification.user.headline || "غير متوفر"}
                        </p>
                    </div>
                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                        <p className="text-sm text-muted-foreground">التخصص</p>
                        <p className="mt-2 font-medium">
                            {verification.user.specialty || "غير متوفر"}
                        </p>
                    </div>
                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                        <p className="text-sm text-muted-foreground">العنوان</p>
                        <p className="mt-2 font-medium">
                            {verification.user.address || "غير متوفر"}
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1fr_auto]">
                    <label className="space-y-2">
                        <span className="text-sm font-medium">
                            ملاحظات الإدارة
                        </span>
                        <textarea
                            value={note}
                            onChange={(event) =>
                                onNoteChange(event.target.value)
                            }
                            rows={4}
                            className="w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                            placeholder="أضف ملاحظات تساعد المستخدم على فهم القرار أو استكمال النواقص."
                        />
                    </label>

                    <div className="flex flex-col justify-between gap-3 xl:min-w-48">
                        <Button
                            variant="outline"
                            asChild
                            className="w-full"
                        >
                            <Link
                                href={adminUsersShow(
                                    verification.user.id ?? 0,
                                )}
                            >
                                عرض الحساب
                            </Link>
                        </Button>
                        <Button
                            type="button"
                            className="w-full"
                            disabled={isProcessing}
                            onClick={() =>
                                onReview(verification.id, "approved")
                            }
                        >
                            <CheckCircle2 className="size-4" />
                            موافقة
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            className="w-full"
                            disabled={isProcessing}
                            onClick={() =>
                                onReview(verification.id, "rejected")
                            }
                        >
                            <ShieldX className="size-4" />
                            رفض
                        </Button>
                    </div>
                </div>

                {verification.reviewed_at ? (
                    <p className="text-xs text-muted-foreground">
                        آخر تحديث: {formatDate(verification.reviewed_at)}
                    </p>
                ) : null}
            </CardContent>
        </Card>
    );
}

function AdminVerificationsIndexPage() {
    const {
        verification_requests,
        filters: initialFilters,
        summary,
    } = usePage<AdminVerificationsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [notes, setNotes] = useState<Record<number, string>>({});
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    useEffect(() => {
        setNotes(
            verification_requests.data.reduce<Record<number, string>>(
                (carry, verification) => {
                    carry[verification.id] = verification.admin_notes ?? "";
                    return carry;
                },
                {},
            ),
        );
    }, [verification_requests.data]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                adminVerificationsIndex(),
                {
                    search: filters.search || undefined,
                    status:
                        filters.status === "all" ? undefined : filters.status,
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
        const clearedFilters = {
            search: "",
            status: "all" as const,
        };

        setFilters(clearedFilters);
        startTransition(() => {
            router.get(
                adminVerificationsIndex(),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        });
    };

    const reviewVerification = (
        verificationId: number,
        status: "approved" | "rejected",
    ) => {
        setProcessingId(verificationId);
        router.patch(
            adminVerificationUpdate(verificationId),
            {
                status,
                admin_notes: notes[verificationId] || "",
            },
            {
                preserveScroll: true,
                onFinish: () => setProcessingId(null),
            },
        );
    };

    const summaryCards = [
        {
            label: "كل الطلبات",
            value: summary.all,
            icon: FileCheck,
        },
        {
            label: "قيد المراجعة",
            value: summary.pending,
            icon: Clock3,
        },
        {
            label: "تمت الموافقة",
            value: summary.approved,
            icon: CheckCircle2,
        },
        {
            label: "مرفوضة",
            value: summary.rejected,
            icon: ShieldX,
        },
    ];

    return (
        <>
            <Head title="طلبات التوثيق" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">
                            طلبات التوثيق
                        </h1>
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            راجع الطلبات الواردة من المستخدمين الذين يريدون
                            الترقية إلى أصحاب حرفة، وسجّل القرار مع ملاحظات
                            واضحة.
                        </p>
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
                        className="grid gap-4 lg:grid-cols-[1fr_220px_auto_auto]"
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
                                    placeholder="ابحث بالاسم أو البريد أو التخصص"
                                    className="pr-10"
                                />
                            </div>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحالة</span>
                            <Select
                                value={filters.status}
                                onValueChange={(value) =>
                                    setFilters((currentFilters) => ({
                                        ...currentFilters,
                                        status: value as AdminVerificationsIndexPageProps["filters"]["status"],
                                    }))
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">الكل</SelectItem>
                                    <SelectItem value="pending">
                                        قيد المراجعة
                                    </SelectItem>
                                    <SelectItem value="approved">
                                        تمت الموافقة
                                    </SelectItem>
                                    <SelectItem value="rejected">
                                        مرفوض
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

                {verification_requests.data.length > 0 ? (
                    <>
                        <section className="grid gap-4">
                            {verification_requests.data.map((verification) => (
                                <VerificationCard
                                    key={verification.id}
                                    verification={verification}
                                    note={notes[verification.id] ?? ""}
                                    onNoteChange={(value) =>
                                        setNotes((currentNotes) => ({
                                            ...currentNotes,
                                            [verification.id]: value,
                                        }))
                                    }
                                    onReview={reviewVerification}
                                    processingId={processingId}
                                />
                            ))}
                        </section>

                        {verification_requests.last_page > 1 ? (
                            <section className="rounded-3xl border bg-card p-5">
                                <PaginationArabic meta={verification_requests} />
                            </section>
                        ) : null}
                    </>
                ) : (
                    <section className="rounded-3xl border border-dashed bg-card px-6 py-12 text-center">
                        <FileCheck className="mx-auto size-8 text-muted-foreground" />
                        <h2 className="mt-4 text-xl font-semibold">
                            لا توجد طلبات مطابقة
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            لم تظهر أي طلبات توثيق توافق البحث أو الحالة الحالية.
                        </p>
                        <Button
                            className="mt-5"
                            variant="outline"
                            onClick={resetFilters}
                        >
                            مسح التصفية
                        </Button>
                    </section>
                )}
            </div>
        </>
    );
}

AdminVerificationsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminVerificationsIndexPage;
