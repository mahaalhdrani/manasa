import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    adminDashboard,
    adminSubscriptionsIndex,
    adminUsersCreate,
    adminUsersIndex,
    adminUsersShow,
    adminVerificationsIndex,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminDashboardPageProps } from "@/types/models/admin-dashboard";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    BriefcaseBusiness,
    CirclePlus,
    CreditCard,
    FileCheck,
    Package,
    ShoppingCart,
    Users,
} from "lucide-react";
import type { ReactNode } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة الإدارة", href: adminDashboard() },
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

function AdminDashboardPage() {
    const {
        summary,
        recent_users,
        pending_verifications,
        expiring_subscriptions,
    } = usePage<AdminDashboardPageProps>().props;

    const summaryCards = [
        {
            label: "إجمالي المستخدمين",
            value: summary.total_users,
            icon: Users,
        },
        {
            label: "الحرفيون",
            value: summary.craftsmen_count,
            icon: BriefcaseBusiness,
        },
        {
            label: "المتاجر",
            value: summary.stores_count,
            icon: Package,
        },
        {
            label: "إجمالي الطلبات",
            value: summary.orders_count,
            icon: ShoppingCart,
        },
        {
            label: "طلبات التوثيق المعلقة",
            value: summary.pending_verifications_count,
            icon: FileCheck,
        },
        {
            label: "الاشتراكات النشطة",
            value: summary.active_subscriptions_count,
            icon: CreditCard,
        },
    ];

    return (
        <>
            <Head title="لوحة الإدارة" />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">
                                    {summary.active_users} حسابًا نشطًا
                                </Badge>
                                <Badge variant="outline">
                                    {summary.inactive_users} حسابًا موقوفًا
                                </Badge>
                            </div>
                            <h1 className="text-3xl font-semibold">
                                لوحة تحكم الإدارة
                            </h1>
                            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                                ملخص تنفيذي لحالة المنصة: المستخدمون، المتاجر،
                                الطلبات، طلبات التوثيق، والاشتراكات التي تحتاج
                                متابعة.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button variant="outline" asChild>
                                <Link href={adminVerificationsIndex()}>
                                    <FileCheck className="size-4" />
                                    مراجعة التوثيق
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href={adminUsersCreate()}>
                                    <CirclePlus className="size-4" />
                                    إضافة مستخدم
                                </Link>
                            </Button>
                        </div>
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

                <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                            <div className="space-y-1">
                                <CardTitle className="text-2xl">
                                    أحدث المستخدمين
                                </CardTitle>
                                <CardDescription className="text-sm leading-6">
                                    آخر الحسابات التي دخلت إلى المنصة.
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={adminUsersIndex()}>
                                    فتح الكل
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {recent_users.length > 0 ? (
                                recent_users.map((user) => (
                                    <div
                                        key={user.id}
                                        className="rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="space-y-2">
                                                <p className="font-semibold">
                                                    {user.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {user.email}
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {user.roles.map((role) => (
                                                        <Badge
                                                            key={`${user.id}-${role}`}
                                                            variant="outline"
                                                        >
                                                            {role}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-2 text-left">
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
                                                <p className="text-sm text-muted-foreground">
                                                    {formatDate(
                                                        user.created_at,
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4">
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
                                                    عرض الحساب
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد حسابات حديثة حالياً.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                            <div className="space-y-1">
                                <CardTitle className="text-2xl">
                                    طلبات التوثيق المعلقة
                                </CardTitle>
                                <CardDescription className="text-sm leading-6">
                                    طلبات تحتاج قرار الإدارة.
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={adminVerificationsIndex()}>
                                    فتح الطلبات
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {pending_verifications.length > 0 ? (
                                pending_verifications.map((verification) => (
                                    <div
                                        key={verification.id}
                                        className="rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <p className="font-semibold">
                                            {verification.user_name}
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {verification.email || "لا يوجد بريد"}
                                        </p>
                                        <p className="mt-3 text-sm">
                                            {verification.headline ||
                                                "بدون مسمى مهني"}
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {verification.specialty ||
                                                "بدون تخصص"}
                                        </p>
                                        <p className="mt-3 text-xs text-muted-foreground">
                                            {formatDate(verification.created_at)}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا توجد طلبات توثيق معلقة الآن.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl">
                                اشتراكات تنتهي قريبًا
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                اشتراكات نشطة تقترب من تاريخ الانتهاء وتحتاج
                                متابعة.
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={adminSubscriptionsIndex()}>
                                إدارة الاشتراكات
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {expiring_subscriptions.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {expiring_subscriptions.map((subscription) => (
                                    <div
                                        key={subscription.id}
                                        className="rounded-2xl border bg-muted/20 px-4 py-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="space-y-1">
                                                <p className="font-semibold">
                                                    {subscription.store_name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {
                                                        subscription.package_label
                                                    }
                                                </p>
                                            </div>
                                            <Badge
                                                variant={
                                                    subscription.is_active
                                                        ? "secondary"
                                                        : "outline"
                                                }
                                            >
                                                {subscription.is_active
                                                    ? "نشط"
                                                    : "غير نشط"}
                                            </Badge>
                                        </div>
                                        <p className="mt-4 text-sm text-muted-foreground">
                                            ينتهي في{" "}
                                            {formatDate(subscription.end_date)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                لا توجد اشتراكات قريبة الانتهاء في الوقت الحالي.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminDashboardPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default AdminDashboardPage;
