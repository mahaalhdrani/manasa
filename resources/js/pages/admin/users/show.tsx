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
    adminUsersEdit,
    adminUsersIndex,
    adminUsersShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type { AdminUserShowPageProps } from "@/types/models/admin-user";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    BriefcaseBusiness,
    CircleDollarSign,
    Mail,
    Phone,
    ShieldCheck,
    ShoppingCart,
    UserRound,
} from "lucide-react";
import type { ReactNode } from "react";

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

function formatDate(value?: string | null): string {
    if (!value) {
        return "غير متوفر";
    }

    return dateFormatter.format(new Date(value));
}

function AdminUsersShowPage() {
    const { user } = usePage<AdminUserShowPageProps>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: "لوحة الإدارة", href: adminDashboard() },
        { title: "المستخدمون", href: adminUsersIndex() },
        { title: user.name, href: adminUsersShow(user.id) },
    ];

    const page = (
        <>
            <Head title={user.name} />

            <div className="space-y-6">
                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        user.is_active
                                            ? "default"
                                            : "destructive"
                                    }
                                >
                                    {user.is_active ? "نشط" : "موقوف"}
                                </Badge>
                                {user.role_labels.map((label) => (
                                    <Badge key={label} variant="outline">
                                        {label}
                                    </Badge>
                                ))}
                            </div>
                            <div>
                                <h1 className="text-3xl font-semibold">
                                    {user.name}
                                </h1>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                    صفحة تفصيلية لمتابعة بيانات الحساب، نشاط
                                    الشراء، حالة طلب التوثيق، وملف المتجر إن وجد.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button asChild>
                                <Link href={adminUsersEdit(user.id)}>
                                    تعديل المستخدم
                                </Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={adminUsersIndex()}>
                                    الرجوع للقائمة
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                            <p className="text-sm text-muted-foreground">
                                البريد الإلكتروني
                            </p>
                            <p className="mt-2 inline-flex items-center gap-2 font-medium">
                                <Mail className="size-4 text-muted-foreground" />
                                {user.email}
                            </p>
                        </div>
                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                            <p className="text-sm text-muted-foreground">
                                رقم الهاتف
                            </p>
                            <p className="mt-2 inline-flex items-center gap-2 font-medium">
                                <Phone className="size-4 text-muted-foreground" />
                                {user.phone || "غير متوفر"}
                            </p>
                        </div>
                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                            <p className="text-sm text-muted-foreground">
                                تاريخ إنشاء الحساب
                            </p>
                            <p className="mt-2 inline-flex items-center gap-2 font-medium">
                                <UserRound className="size-4 text-muted-foreground" />
                                {formatDate(user.created_at)}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                الملف الشخصي
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                بيانات الملف الذي يستند إليه طلب الترقية أو
                                ظهور الحرفي داخل المنصة.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    المسمى المهني
                                </p>
                                <p className="mt-2 font-medium">
                                    {user.profile.headline || "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    التخصص
                                </p>
                                <p className="mt-2 font-medium">
                                    {user.profile.specialty || "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    العنوان
                                </p>
                                <p className="mt-2 font-medium">
                                    {user.profile.address || "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    سنوات الخبرة
                                </p>
                                <p className="mt-2 font-medium">
                                    {user.profile.experience_years ?? "غير متوفر"}
                                </p>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4 md:col-span-2">
                                <p className="text-sm text-muted-foreground">
                                    النبذة التعريفية
                                </p>
                                <p className="mt-2 leading-7">
                                    {user.profile.bio || "لا توجد نبذة حالياً."}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                مؤشرات الشراء
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                نظرة سريعة على نشاط المستخدم كعميل داخل المنصة.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    إجمالي الطلبات
                                </p>
                                <p className="mt-2 inline-flex items-center gap-2 text-2xl font-semibold">
                                    <ShoppingCart className="size-5 text-amber-600" />
                                    {user.buyer_summary.orders_count}
                                </p>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        الطلبات المكتملة
                                    </p>
                                    <p className="mt-2 font-semibold">
                                        {
                                            user.buyer_summary
                                                .completed_orders_count
                                        }
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                    <p className="text-sm text-muted-foreground">
                                        الطلبات المعلقة
                                    </p>
                                    <p className="mt-2 font-semibold">
                                        {user.buyer_summary.pending_orders_count}
                                    </p>
                                </div>
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                <p className="text-sm text-muted-foreground">
                                    إجمالي الإنفاق المكتمل
                                </p>
                                <p className="mt-2 inline-flex items-center gap-2 text-2xl font-semibold">
                                    <CircleDollarSign className="size-5 text-emerald-600" />
                                    {formatCurrency(
                                        user.buyer_summary.total_spent,
                                    )}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                طلب التوثيق الأخير
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                آخر حالة لترقية الحساب إلى صاحب حرفة.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {user.latest_verification_request ? (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        <Badge
                                            variant={
                                                user.latest_verification_request
                                                    .status === "approved"
                                                    ? "default"
                                                    : user.latest_verification_request
                                                            .status ===
                                                        "rejected"
                                                      ? "destructive"
                                                      : "secondary"
                                            }
                                        >
                                            {
                                                user.latest_verification_request
                                                    .status_label
                                            }
                                        </Badge>
                                    </div>
                                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                        <p className="text-sm text-muted-foreground">
                                            تاريخ الطلب
                                        </p>
                                        <p className="mt-2 font-medium">
                                            {formatDate(
                                                user
                                                    .latest_verification_request
                                                    .requested_at,
                                            )}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                        <p className="text-sm text-muted-foreground">
                                            ملاحظات الإدارة
                                        </p>
                                        <p className="mt-2 leading-7">
                                            {user.latest_verification_request
                                                .admin_notes ||
                                                "لا توجد ملاحظات حتى الآن."}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا يوجد طلب توثيق مسجل لهذا المستخدم حتى
                                    الآن.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                ملخص المتجر
                            </CardTitle>
                            <CardDescription className="text-sm leading-6">
                                يظهر فقط إذا كان للمستخدم متجر مرتبط أو تمّت
                                ترقيته سابقًا.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {user.store ? (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge
                                            variant={
                                                user.store.is_verified
                                                    ? "default"
                                                    : "outline"
                                            }
                                        >
                                            {user.store.is_verified
                                                ? "متجر موثق"
                                                : "متجر غير موثق"}
                                        </Badge>
                                        {user.store.active_subscription ? (
                                            <Badge variant="secondary">
                                                {
                                                    user.store
                                                        .active_subscription
                                                        .package_label
                                                }
                                            </Badge>
                                        ) : null}
                                    </div>
                                    <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                        <p className="inline-flex items-center gap-2 font-semibold">
                                            <BriefcaseBusiness className="size-4 text-muted-foreground" />
                                            {user.store.name}
                                        </p>
                                    </div>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="text-sm text-muted-foreground">
                                                المنتجات
                                            </p>
                                            <p className="mt-2 font-semibold">
                                                {user.store.products_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="text-sm text-muted-foreground">
                                                الخدمات
                                            </p>
                                            <p className="mt-2 font-semibold">
                                                {user.store.services_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="text-sm text-muted-foreground">
                                                الطلبات
                                            </p>
                                            <p className="mt-2 font-semibold">
                                                {user.store.orders_count}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                                            <p className="text-sm text-muted-foreground">
                                                الاشتراكات
                                            </p>
                                            <p className="mt-2 font-semibold">
                                                {user.store.subscriptions_count}
                                            </p>
                                        </div>
                                    </div>
                                    {user.store.active_subscription ? (
                                        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-900">
                                            <p className="inline-flex items-center gap-2 font-medium">
                                                <BadgeCheck className="size-4" />
                                                الاشتراك الحالي:{" "}
                                                {
                                                    user.store
                                                        .active_subscription
                                                        .package_label
                                                }
                                            </p>
                                            <p className="mt-2">
                                                ينتهي في{" "}
                                                {formatDate(
                                                    user.store
                                                        .active_subscription
                                                        .end_date,
                                                )}
                                            </p>
                                        </div>
                                    ) : null}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                    لا يوجد متجر مرتبط بهذا المستخدم حاليًا.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            آخر طلبات المستخدم
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            آخر العمليات الشرائية التي قام بها هذا الحساب.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {user.buyer_summary.recent_orders.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {user.buyer_summary.recent_orders.map(
                                    (order) => (
                                        <div
                                            key={order.id}
                                            className="rounded-2xl border bg-muted/20 px-4 py-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="space-y-1">
                                                    <p className="font-semibold">
                                                        الطلب #{order.id}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {order.store_name}
                                                    </p>
                                                </div>
                                                <Badge variant="outline">
                                                    {order.status_label}
                                                </Badge>
                                            </div>
                                            <p className="mt-4 font-medium">
                                                {formatCurrency(
                                                    order.total_amount,
                                                )}
                                            </p>
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                {formatDate(order.created_at)}
                                            </p>
                                        </div>
                                    ),
                                )}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                                لا توجد طلبات مسجلة لهذا المستخدم بعد.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );

    return <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>;
}

AdminUsersShowPage.layout = (page: ReactNode) => page;

export default AdminUsersShowPage;
