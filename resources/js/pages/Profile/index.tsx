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
import { cn } from "@/lib/utils";
import AppLayout from "@/layouts/app-layout";
import {
    craftsmanDashboard,
    frontCart,
    frontCraftsmenIndex,
    frontCustomerOrdersIndex,
    frontCustomerOrdersShow,
} from "@/routes";
import { edit, requestUpgrade, update } from "@/routes/profile";
import type { BreadcrumbItem, SharedData } from "@/types";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    BadgeCheck,
    BriefcaseBusiness,
    CheckCircle2,
    ChevronRight,
    Clock3,
    Compass,
    LayoutDashboard,
    Mail,
    MapPin,
    Phone,
    ReceiptText,
    ShoppingBag,
    Store,
    UserRound,
    Wallet,
    XCircle,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";

interface ProfilePageProps extends SharedData {
    profile: {
        name: string;
        email: string;
        phone?: string | null;
        headline?: string | null;
        specialty?: string | null;
        experience_years?: number | null;
        bio?: string | null;
        address?: string | null;
        country_id?: number | null;
        governorate_id?: number | null;
        city_id?: number | null;
        portfolio_url?: string | null;
        whatsapp?: string | null;
        business_name?: string | null;
        latitude?: number | null;
        longitude?: number | null;
    };
    accountOverview: {
        type: "craftsman" | "buyer" | "member";
        type_label: string;
        roles: string[];
        joined_at?: string | null;
        store_name?: string | null;
    };
    buyerSummary: {
        total_orders: number;
        completed_orders: number;
        pending_orders: number;
        total_spent: number;
        recent_orders: Array<{
            id: number;
            store_name: string;
            store_verified: boolean;
            status: string;
            status_label: string;
            total_amount: number;
            created_at?: string | null;
        }>;
    };
    upgradeAccount: {
        is_craftsman: boolean;
        latest_status?: "pending" | "approved" | "rejected" | null;
        latest_status_label?: string | null;
        admin_notes?: string | null;
        requested_at?: string | null;
        completion_percent: number;
        checklist: Array<{
            key: string;
            label: string;
            completed: boolean;
        }>;
        can_request_upgrade: boolean;
    };
}

interface ProfileFormData {
    name: string;
    phone: string;
    headline: string;
    specialty: string;
    experience_years: string;
    bio: string;
    address: string;
    country_id: string;
    governorate_id: string;
    city_id: string;
    portfolio_url: string;
    whatsapp: string;
    business_name: string;
    latitude: string;
    longitude: string;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: "الملف الشخصي", href: edit() }];

function getInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return "U";
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatDateTime(value: string | null | undefined): string {
    if (!value) {
        return "—";
    }

    const parsedDate = new Date(value.replace(" ", "T"));

    if (Number.isNaN(parsedDate.getTime())) {
        return value;
    }

    return parsedDate.toLocaleString("ar-SA");
}

function formatCurrency(value: number): string {
    return `${new Intl.NumberFormat("ar-SA", {
        maximumFractionDigits: 2,
        minimumFractionDigits: 0,
    }).format(value)} ر.س`;
}

function statusBadgeClass(status?: string | null): string {
    switch (status) {
        case "approved":
            return "bg-emerald-600 text-white";
        case "pending":
            return "bg-amber-500 text-white";
        case "rejected":
            return "bg-rose-600 text-white";
        default:
            return "border-sky-200 bg-sky-50 text-sky-700";
    }
}

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="text-xs text-destructive">{message}</p>;
}

function ProfileIndexPage() {
    const { profile, accountOverview, buyerSummary, upgradeAccount, flash, auth } =
        usePage<ProfilePageProps>().props;

    const profileForm = useForm<ProfileFormData>({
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

    const upgradeForm = useForm({});

    const submitProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        profileForm.patch(update(), { preserveScroll: true });
    };

    const submitUpgrade = () => {
        upgradeForm.post(requestUpgrade(), { preserveScroll: true });
    };

    const accountHighlights = [
        {
            label: "نوع الحساب",
            value: accountOverview.type_label,
        },
        {
            label: "إجمالي الطلبات",
            value: buyerSummary.total_orders,
        },
        {
            label: "جاهزية الترقية",
            value: `${upgradeAccount.completion_percent}%`,
        },
        {
            label: "إجمالي الإنفاق",
            value: formatCurrency(buyerSummary.total_spent),
        },
    ];

    const buyerStats = [
        {
            label: "طلبات مكتملة",
            value: buyerSummary.completed_orders,
        },
        {
            label: "طلبات قيد المعالجة",
            value: buyerSummary.pending_orders,
        },
        {
            label: "آخر حالة ترقية",
            value:
                upgradeAccount.is_craftsman
                    ? "تمت الموافقة"
                    : (upgradeAccount.latest_status_label ?? "لا يوجد"),
        },
    ];

    const upgradeStatus =
        upgradeAccount.is_craftsman ? "approved" : upgradeAccount.latest_status;
    const upgradeActionLabel = upgradeAccount.latest_status === "rejected"
        ? "إعادة إرسال طلب الترقية"
        : "طلب ترقية الحساب";

    return (
        <>
            <Head title="الملف الشخصي" />

            <div className="space-y-6 p-4 md:p-6">
                <section className="rounded-3xl border border-amber-200 bg-[linear-gradient(135deg,rgba(255,251,235,0.92),rgba(255,255,255,0.96),rgba(240,249,255,0.96))] p-6">
                    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
                        <div className="space-y-3">
                            <Badge className="w-fit gap-2 bg-amber-100 text-amber-800 hover:bg-amber-100">
                                <UserRound className="size-4" />
                                الحساب العام للمستخدم
                            </Badge>
                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                                    ملفك العام على المنصة
                                </h1>
                                <p className="max-w-3xl text-sm leading-8 text-slate-600 md:text-base">
                                    هذه الصفحة هي نقطة إدارة الحساب لأي مستخدم:
                                    عضو جديد، عميل مشتري، أو صاحب حرفة. من هنا
                                    تحدّث بياناتك الأساسية، تتابع نشاطك الشرائي،
                                    وتقدّم طلب ترقية الحساب عندما يكتمل ملفك
                                    المهني.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {accountHighlights.map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border bg-white/90 p-4 shadow-sm"
                                >
                                    <p className="text-sm text-muted-foreground">
                                        {item.label}
                                    </p>
                                    <p className="mt-2 text-lg font-semibold text-slate-900">
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {flash?.success ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {flash.success}
                    </div>
                ) : null}

                {flash?.error ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {flash.error}
                    </div>
                ) : null}

                <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
                    <div className="grid gap-6">
                        <Card className="rounded-3xl">
                            <CardHeader className="pb-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-lg font-bold text-amber-700">
                                        {getInitials(auth?.user?.name ?? profile.name)}
                                    </div>
                                    <div className="space-y-1">
                                        <CardTitle>{profile.name}</CardTitle>
                                        <CardDescription>
                                            {profile.email}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <Badge
                                    className={cn(
                                        "gap-2",
                                        statusBadgeClass(upgradeStatus),
                                    )}
                                    variant={
                                        upgradeStatus ? "default" : "outline"
                                    }
                                >
                                    {upgradeStatus === "approved" ? (
                                        <CheckCircle2 className="size-4" />
                                    ) : upgradeStatus === "pending" ? (
                                        <Clock3 className="size-4" />
                                    ) : upgradeStatus === "rejected" ? (
                                        <XCircle className="size-4" />
                                    ) : (
                                        <UserRound className="size-4" />
                                    )}
                                    {upgradeAccount.is_craftsman
                                        ? "صاحب حرفة معتمد"
                                        : (upgradeAccount.latest_status_label ??
                                          "مستخدم عام")}
                                </Badge>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>جاهزية ملف الترقية</span>
                                        <span>
                                            {upgradeAccount.completion_percent}%
                                        </span>
                                    </div>
                                    <div className="h-2 rounded-full bg-muted">
                                        <div
                                            className={cn(
                                                "h-2 rounded-full transition-all",
                                                upgradeAccount.completion_percent >=
                                                    80
                                                    ? "bg-emerald-500"
                                                    : upgradeAccount.completion_percent >=
                                                        50
                                                      ? "bg-amber-500"
                                                      : "bg-rose-500",
                                            )}
                                            style={{
                                                width: `${upgradeAccount.completion_percent}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {accountOverview.roles.length > 0 ? (
                                        accountOverview.roles.map((role) => (
                                            <Badge
                                                key={role}
                                                variant="secondary"
                                            >
                                                {role}
                                            </Badge>
                                        ))
                                    ) : (
                                        <Badge variant="outline">
                                            مستخدم مسجل
                                        </Badge>
                                    )}
                                </div>

                                <div className="space-y-2 rounded-2xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                                    <p className="flex items-center gap-2">
                                        <Mail className="size-4" />
                                        {profile.email}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <Phone className="size-4" />
                                        {profile.phone || "لم تتم إضافة رقم الهاتف"}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <MapPin className="size-4" />
                                        {profile.address || "العنوان غير مكتمل"}
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <Clock3 className="size-4" />
                                        عضو منذ{" "}
                                        {formatDateTime(
                                            accountOverview.joined_at,
                                        )}
                                    </p>
                                    {accountOverview.store_name ? (
                                        <p className="flex items-center gap-2">
                                            <Store className="size-4" />
                                            {accountOverview.store_name}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="grid gap-2">
                                    {accountOverview.type === "craftsman" ? (
                                        <Button asChild className="w-full">
                                            <Link href={craftsmanDashboard()}>
                                                <LayoutDashboard className="size-4" />
                                                الذهاب إلى لوحة الحرفي
                                            </Link>
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            onClick={submitUpgrade}
                                            disabled={
                                                upgradeForm.processing ||
                                                !upgradeAccount.can_request_upgrade
                                            }
                                            className="w-full gap-2"
                                        >
                                            <Store className="size-4" />
                                            {upgradeActionLabel}
                                        </Button>
                                    )}

                                    <Button variant="outline" asChild>
                                        <Link href={frontCustomerOrdersIndex()}>
                                            <ReceiptText className="size-4" />
                                            عرض طلباتي
                                        </Link>
                                    </Button>

                                    <Button variant="outline" asChild>
                                        <Link href={frontCraftsmenIndex()}>
                                            <Compass className="size-4" />
                                            استكشاف الحرفيين
                                        </Link>
                                    </Button>
                                </div>

                                {profileForm.isDirty ? (
                                    <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                        لديك تعديلات غير محفوظة. احفظ البيانات
                                        أولًا ليُحتسب اكتمال الملف المهني فعليًا
                                        عند إرسال طلب الترقية.
                                    </p>
                                ) : null}

                                {upgradeAccount.latest_status === "rejected" &&
                                upgradeAccount.admin_notes ? (
                                    <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                                        سبب الرفض: {upgradeAccount.admin_notes}
                                    </p>
                                ) : null}

                                <p className="rounded-xl border bg-card p-3 text-xs text-muted-foreground">
                                    آخر تحديث لطلب الترقية:{" "}
                                    {formatDateTime(
                                        upgradeAccount.requested_at,
                                    )}
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl">
                                    <Wallet className="size-5 text-emerald-600" />
                                    ملخص نشاط العميل
                                </CardTitle>
                                <CardDescription>
                                    نظرة سريعة على نشاط الشراء المرتبط بهذا
                                    الحساب.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="grid gap-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {buyerStats.map((item) => (
                                        <div
                                            key={item.label}
                                            className="rounded-2xl border bg-muted/20 p-4"
                                        >
                                            <p className="text-sm text-muted-foreground">
                                                {item.label}
                                            </p>
                                            <p className="mt-2 text-lg font-semibold text-slate-900">
                                                {item.value}
                                            </p>
                                        </div>
                                    ))}
                                    <div className="rounded-2xl border bg-muted/20 p-4">
                                        <p className="text-sm text-muted-foreground">
                                            القيمة الإجمالية
                                        </p>
                                        <p className="mt-2 text-lg font-semibold text-slate-900">
                                            {formatCurrency(
                                                buyerSummary.total_spent,
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <Button variant="outline" asChild>
                                    <Link href={frontCart()}>
                                        <ShoppingBag className="size-4" />
                                        الانتقال إلى السلة
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6">
                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-2xl">
                                    <UserRound className="size-6 text-primary" />
                                    بيانات الحساب العامة
                                </CardTitle>
                                <CardDescription>
                                    هذه البيانات تخدم ملفك العام، وتجهيزك
                                    كعميل، كما تُستخدم عند التقديم على الترقية
                                    إلى صاحب حرفة.
                                </CardDescription>
                            </CardHeader>

                            <CardContent>
                                <form
                                    onSubmit={submitProfile}
                                    className="space-y-6"
                                >
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <label className="space-y-1.5">
                                            <span className="text-sm font-medium">
                                                الاسم الكامل
                                            </span>
                                            <Input
                                                value={profileForm.data.name}
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        "name",
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                            <FieldError
                                                message={
                                                    profileForm.errors.name
                                                }
                                            />
                                        </label>

                                        <label className="space-y-1.5">
                                            <span className="text-sm font-medium">
                                                رقم الهاتف
                                            </span>
                                            <Input
                                                value={profileForm.data.phone}
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        "phone",
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                            <FieldError
                                                message={
                                                    profileForm.errors.phone
                                                }
                                            />
                                        </label>

                                        <label className="space-y-1.5">
                                            <span className="text-sm font-medium">
                                                الاسم التجاري
                                            </span>
                                            <Input
                                                value={
                                                    profileForm.data
                                                        .business_name
                                                }
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        "business_name",
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                            <FieldError
                                                message={
                                                    profileForm.errors
                                                        .business_name
                                                }
                                            />
                                        </label>

                                        <label className="space-y-1.5">
                                            <span className="text-sm font-medium">
                                                واتساب
                                            </span>
                                            <Input
                                                value={
                                                    profileForm.data.whatsapp
                                                }
                                                onChange={(event) =>
                                                    profileForm.setData(
                                                        "whatsapp",
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                            <FieldError
                                                message={
                                                    profileForm.errors
                                                        .whatsapp
                                                }
                                            />
                                        </label>
                                    </div>

                                    <div className="rounded-2xl border bg-muted/10 p-4">
                                        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold">
                                            <BriefcaseBusiness className="size-4 text-primary" />
                                            التجهيز المهني للترقية
                                        </h3>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <label className="space-y-1.5">
                                                <span className="text-sm font-medium">
                                                    المسمى المهني
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .headline
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "headline",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .headline
                                                    }
                                                />
                                            </label>

                                            <label className="space-y-1.5">
                                                <span className="text-sm font-medium">
                                                    التخصص الأساسي
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .specialty
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "specialty",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .specialty
                                                    }
                                                />
                                            </label>

                                            <label className="space-y-1.5">
                                                <span className="text-sm font-medium">
                                                    سنوات الخبرة
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .experience_years
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "experience_years",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .experience_years
                                                    }
                                                />
                                            </label>

                                            <label className="space-y-1.5">
                                                <span className="text-sm font-medium">
                                                    رابط معرض الأعمال
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .portfolio_url
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "portfolio_url",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .portfolio_url
                                                    }
                                                />
                                            </label>

                                            <label className="space-y-1.5 md:col-span-2">
                                                <span className="text-sm font-medium">
                                                    التصنيف الجغرافي
                                                </span>
                                                <LocationSelectFields
                                                    countryId={
                                                        profileForm.data
                                                            .country_id
                                                    }
                                                    governorateId={
                                                        profileForm.data
                                                            .governorate_id
                                                    }
                                                    cityId={
                                                        profileForm.data.city_id
                                                    }
                                                    onFieldChange={(
                                                        field,
                                                        value,
                                                    ) =>
                                                        profileForm.setData(
                                                            field,
                                                            value,
                                                        )
                                                    }
                                                    errors={{
                                                        country_id:
                                                            profileForm.errors
                                                                .country_id,
                                                        governorate_id:
                                                            profileForm.errors
                                                                .governorate_id,
                                                        city_id:
                                                            profileForm.errors
                                                                .city_id,
                                                    }}
                                                />
                                            </label>

                                            <label className="space-y-1.5 md:col-span-2">
                                                <span className="text-sm font-medium">
                                                    العنوان
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .address
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "address",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .address
                                                    }
                                                />
                                            </label>

                                            <label className="space-y-1.5 md:col-span-2">
                                                <span className="text-sm font-medium">
                                                    نبذة تعريفية
                                                </span>
                                                <textarea
                                                    className="min-h-28 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                                    value={profileForm.data.bio}
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "bio",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors.bio
                                                    }
                                                />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border bg-muted/10 p-4">
                                        <h3 className="mb-4 text-base font-semibold">
                                            تفاصيل إضافية اختيارية
                                        </h3>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <label className="space-y-1.5">
                                                <span className="text-sm font-medium">
                                                    Latitude
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .latitude
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "latitude",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .latitude
                                                    }
                                                />
                                            </label>

                                            <label className="space-y-1.5">
                                                <span className="text-sm font-medium">
                                                    Longitude
                                                </span>
                                                <Input
                                                    value={
                                                        profileForm.data
                                                            .longitude
                                                    }
                                                    onChange={(event) =>
                                                        profileForm.setData(
                                                            "longitude",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <FieldError
                                                    message={
                                                        profileForm.errors
                                                            .longitude
                                                    }
                                                />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <Button
                                            type="submit"
                                            disabled={profileForm.processing}
                                        >
                                            حفظ بيانات الحساب
                                        </Button>
                                        <Button variant="outline" asChild>
                                            <Link href={frontCraftsmenIndex()}>
                                                <Compass className="size-4" />
                                                متابعة الاستكشاف
                                            </Link>
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BadgeCheck className="size-5 text-primary" />
                                    مسار الترقية إلى صاحب حرفة
                                </CardTitle>
                                <CardDescription>
                                    اكتمال القائمة التالية يعتمد على البيانات
                                    المحفوظة فعليًا في حسابك، وهي المرجع المعتمد
                                    عند مراجعة طلب الترقية.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="grid gap-5 lg:grid-cols-[1fr_0.95fr]">
                                <div className="space-y-3">
                                    {upgradeAccount.checklist.map((item) => (
                                        <div
                                            key={item.key}
                                            className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3"
                                        >
                                            <span className="text-sm">
                                                {item.label}
                                            </span>
                                            {item.completed ? (
                                                <span className="inline-flex items-center gap-1 text-sm text-emerald-700">
                                                    <CheckCircle2 className="size-4" />
                                                    مكتمل
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-sm text-rose-700">
                                                    <XCircle className="size-4" />
                                                    غير مكتمل
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-4 rounded-2xl border bg-amber-50/60 p-5">
                                    <div>
                                        <p className="text-sm text-amber-700">
                                            حالة الطلب الحالية
                                        </p>
                                        <p className="mt-2 text-xl font-semibold text-amber-950">
                                            {upgradeAccount.is_craftsman
                                                ? "تمت الموافقة وأصبح الحساب صاحب حرفة"
                                                : (upgradeAccount.latest_status_label ??
                                                  "لا يوجد طلب سابق")}
                                        </p>
                                    </div>

                                    <p className="text-sm leading-7 text-amber-900">
                                        أكمل البيانات المهنية، احفظها، ثم أرسل
                                        الطلب. عند الرفض يمكنك تعديل الملف
                                        وإعادة الإرسال من نفس الصفحة.
                                    </p>

                                    <div className="rounded-2xl border border-amber-200 bg-white/70 p-4">
                                        <p className="text-sm text-amber-700">
                                            نسبة الاكتمال الحالية
                                        </p>
                                        <p className="mt-2 text-3xl font-bold text-amber-950">
                                            {upgradeAccount.completion_percent}%
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        {accountOverview.type ===
                                        "craftsman" ? (
                                            <Button asChild>
                                                <Link
                                                    href={craftsmanDashboard()}
                                                >
                                                    <LayoutDashboard className="size-4" />
                                                    فتح لوحة الحرفي
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                onClick={submitUpgrade}
                                                disabled={
                                                    upgradeForm.processing ||
                                                    !upgradeAccount.can_request_upgrade
                                                }
                                            >
                                                <Store className="size-4" />
                                                {upgradeActionLabel}
                                            </Button>
                                        )}

                                        <Button variant="outline" asChild>
                                            <Link
                                                href={frontCustomerOrdersIndex()}
                                            >
                                                <ChevronRight className="size-4" />
                                                مراجعة طلباتي
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Wallet className="size-5 text-emerald-600" />
                                    آخر نشاط على الحساب
                                </CardTitle>
                                <CardDescription>
                                    أحدث الطلبات المرتبطة بحسابك كمستخدم أو
                                    عميل مشتري.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="grid gap-4">
                                {buyerSummary.recent_orders.length > 0 ? (
                                    buyerSummary.recent_orders.map((order) => (
                                        <Link
                                            key={order.id}
                                            href={frontCustomerOrdersShow(
                                                order.id,
                                            )}
                                            className="block"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-muted/20 p-4 transition hover:border-primary/40 hover:bg-muted/30">
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-medium">
                                                            الطلب #{order.id}
                                                        </span>
                                                        {order.store_verified ? (
                                                            <Badge
                                                                variant="secondary"
                                                                className="bg-emerald-100 text-emerald-700"
                                                            >
                                                                متجر موثق
                                                            </Badge>
                                                        ) : null}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {order.store_name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {formatDateTime(
                                                            order.created_at,
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-sm text-muted-foreground">
                                                        {order.status_label}
                                                    </p>
                                                    <p className="mt-1 font-semibold text-amber-900">
                                                        {formatCurrency(
                                                            order.total_amount,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
                                        لا توجد طلبات سابقة على الحساب حتى الآن.
                                        يمكنك البدء من صفحة الحرفيين أو من السلة
                                        إذا كانت لديك عناصر محفوظة.
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-3">
                                    <Button variant="outline" asChild>
                                        <Link href={frontCustomerOrdersIndex()}>
                                            <ReceiptText className="size-4" />
                                            عرض جميع الطلبات
                                        </Link>
                                    </Button>
                                    <Button variant="outline" asChild>
                                        <Link href={frontCart()}>
                                            <Compass className="size-4" />
                                            الذهاب إلى السلة
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

ProfileIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default ProfileIndexPage;
