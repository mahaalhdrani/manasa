import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import AppLayout from '@/layouts/app-layout';
import { edit, requestUpgrade, update } from '@/routes/profile';
import type { BreadcrumbItem, SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    CheckCircle2,
    Clock3,
    Mail,
    MapPin,
    Phone,
    Store,
    UserRound,
    XCircle,
} from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';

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
        portfolio_url?: string | null;
        whatsapp?: string | null;
        business_name?: string | null;
        latitude?: number | null;
        longitude?: number | null;
    };
    upgradeAccount: {
        is_craftsman: boolean;
        latest_status?: 'pending' | 'approved' | 'rejected' | null;
        admin_notes?: string | null;
        requested_at?: string | null;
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
    portfolio_url: string;
    whatsapp: string;
    business_name: string;
    latitude: string;
    longitude: string;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'الملف الشخصي', href: edit() }];

function getInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
        return 'U';
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatDateTime(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    const parsedDate = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(parsedDate.getTime())) {
        return value;
    }

    return parsedDate.toLocaleString('ar-SA');
}

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="text-xs text-destructive">{message}</p>;
}

function ProfileIndexPage() {
    const { profile, upgradeAccount, flash, auth } =
        usePage<ProfilePageProps>().props;

    const profileForm = useForm<ProfileFormData>({
        name: profile.name,
        phone: profile.phone ?? '',
        headline: profile.headline ?? '',
        specialty: profile.specialty ?? '',
        experience_years:
            profile.experience_years !== null &&
            profile.experience_years !== undefined
                ? String(profile.experience_years)
                : '',
        bio: profile.bio ?? '',
        address: profile.address ?? '',
        portfolio_url: profile.portfolio_url ?? '',
        whatsapp: profile.whatsapp ?? '',
        business_name: profile.business_name ?? '',
        latitude:
            profile.latitude !== null && profile.latitude !== undefined
                ? String(profile.latitude)
                : '',
        longitude:
            profile.longitude !== null && profile.longitude !== undefined
                ? String(profile.longitude)
                : '',
    });

    const upgradeForm = useForm({});

    const requiredForUpgrade = [
        profileForm.data.phone,
        profileForm.data.headline,
        profileForm.data.specialty,
        profileForm.data.experience_years,
        profileForm.data.bio,
        profileForm.data.address,
    ];

    const completionPercent = Math.round(
        (requiredForUpgrade.filter((value) => value.trim().length > 0).length /
            requiredForUpgrade.length) *
            100,
    );

    const isPendingUpgrade = upgradeAccount.latest_status === 'pending';
    const isRejectedUpgrade = upgradeAccount.latest_status === 'rejected';
    const isApprovedUpgrade = upgradeAccount.is_craftsman;

    const submitProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        profileForm.patch(update(), { preserveScroll: true });
    };

    const submitUpgrade = () => {
        upgradeForm.post(requestUpgrade(), { preserveScroll: true });
    };

    return (
        <>
            <Head title="الملف الشخصي" />

            <div className="space-y-6 p-4 md:p-6">
                <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-sky-50 p-5">
                    <h1 className="text-2xl font-bold text-slate-900">الملف الشخصي الاحترافي</h1>
                    <p className="mt-2 text-sm text-slate-600">
                        اكمل بياناتك المهنية لإظهار حسابك بشكل احترافي ثم إرسال طلب الترقية إلى صاحب متجر.
                    </p>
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

                <div className="grid gap-6 xl:grid-cols-[330px_1fr]">
                    <Card className="h-fit">
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700">
                                    {getInitials(auth?.user?.name ?? profile.name)}
                                </div>
                                <div>
                                    <CardTitle>{profile.name}</CardTitle>
                                    <CardDescription>{profile.email}</CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {isApprovedUpgrade ? (
                                <Badge className="bg-emerald-600 text-white">
                                    <CheckCircle2 />
                                    صاحب متجر موثّق
                                </Badge>
                            ) : isPendingUpgrade ? (
                                <Badge className="bg-amber-500 text-white">
                                    <Clock3 />
                                    الطلب قيد المراجعة
                                </Badge>
                            ) : isRejectedUpgrade ? (
                                <Badge className="bg-rose-600 text-white">
                                    <XCircle />
                                    الطلب مرفوض
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="border-sky-200 bg-sky-50 text-sky-700">
                                    <UserRound />
                                    مستخدم عادي
                                </Badge>
                            )}

                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>جاهزية ملف الترقية</span>
                                    <span>{completionPercent}%</span>
                                </div>
                                <div className="h-2 rounded-full bg-muted">
                                    <div
                                        className={cn(
                                            'h-2 rounded-full transition-all',
                                            completionPercent >= 80
                                                ? 'bg-emerald-500'
                                                : completionPercent >= 50
                                                  ? 'bg-amber-500'
                                                  : 'bg-rose-500',
                                        )}
                                        style={{ width: `${completionPercent}%` }}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 rounded-xl border bg-muted/30 p-3 text-sm text-muted-foreground">
                                <p className="flex items-center gap-2"><Mail className="size-4" />{profile.email}</p>
                                <p className="flex items-center gap-2"><Phone className="size-4" />{profile.phone || 'لم تتم الإضافة'}</p>
                                <p className="flex items-center gap-2"><MapPin className="size-4" />{profile.address || 'العنوان غير مكتمل'}</p>
                            </div>

                            {isRejectedUpgrade && upgradeAccount.admin_notes ? (
                                <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                                    سبب الرفض: {upgradeAccount.admin_notes}
                                </p>
                            ) : null}

                            <p className="rounded-xl border bg-card p-3 text-xs text-muted-foreground">
                                آخر تحديث للطلب: {formatDateTime(upgradeAccount.requested_at)}
                            </p>

                            <Button
                                type="button"
                                onClick={submitUpgrade}
                                disabled={upgradeForm.processing || isPendingUpgrade || isApprovedUpgrade}
                                className="w-full gap-2"
                            >
                                <Store className="size-4" />
                                طلب ترقية الحساب
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BriefcaseBusiness className="size-5 text-amber-600" />
                                البيانات المهنية
                            </CardTitle>
                            <CardDescription>
                                احرص على دقة هذه البيانات لأنها تؤثر مباشرة على قبول طلبات الترقية.
                            </CardDescription>
                        </CardHeader>

                        <CardContent>
                            <form onSubmit={submitProfile} className="grid gap-4 md:grid-cols-2">
                                <label className="space-y-1.5"><span className="text-sm font-medium">الاسم الكامل</span><Input value={profileForm.data.name} onChange={(event) => profileForm.setData('name', event.target.value)} /><FieldError message={profileForm.errors.name} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">البريد الإلكتروني</span><Input value={profile.email} disabled /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">رقم الهاتف</span><Input value={profileForm.data.phone} onChange={(event) => profileForm.setData('phone', event.target.value)} /><FieldError message={profileForm.errors.phone} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">المسمى المهني</span><Input value={profileForm.data.headline} onChange={(event) => profileForm.setData('headline', event.target.value)} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">التخصص الأساسي</span><Input value={profileForm.data.specialty} onChange={(event) => profileForm.setData('specialty', event.target.value)} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">سنوات الخبرة</span><Input type="number" min={0} max={60} value={profileForm.data.experience_years} onChange={(event) => profileForm.setData('experience_years', event.target.value)} /><FieldError message={profileForm.errors.experience_years} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">اسم المتجر</span><Input value={profileForm.data.business_name} onChange={(event) => profileForm.setData('business_name', event.target.value)} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">واتساب</span><Input value={profileForm.data.whatsapp} onChange={(event) => profileForm.setData('whatsapp', event.target.value)} /></label>
                                <label className="space-y-1.5 md:col-span-2"><span className="text-sm font-medium">رابط معرض الأعمال</span><Input value={profileForm.data.portfolio_url} onChange={(event) => profileForm.setData('portfolio_url', event.target.value)} /><FieldError message={profileForm.errors.portfolio_url} /></label>
                                <label className="space-y-1.5 md:col-span-2"><span className="text-sm font-medium">العنوان</span><Input value={profileForm.data.address} onChange={(event) => profileForm.setData('address', event.target.value)} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">Latitude</span><Input value={profileForm.data.latitude} onChange={(event) => profileForm.setData('latitude', event.target.value)} /><FieldError message={profileForm.errors.latitude} /></label>
                                <label className="space-y-1.5"><span className="text-sm font-medium">Longitude</span><Input value={profileForm.data.longitude} onChange={(event) => profileForm.setData('longitude', event.target.value)} /><FieldError message={profileForm.errors.longitude} /></label>

                                <label className="space-y-1.5 md:col-span-2">
                                    <span className="text-sm font-medium">نبذة تعريفية</span>
                                    <textarea
                                        className="min-h-28 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                        value={profileForm.data.bio}
                                        onChange={(event) => profileForm.setData('bio', event.target.value)}
                                    />
                                    <FieldError message={profileForm.errors.bio} />
                                </label>

                                <div className="md:col-span-2">
                                    <Button type="submit" disabled={profileForm.processing} className="w-full sm:w-auto">
                                        حفظ بيانات الملف الشخصي
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

ProfileIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default ProfileIndexPage;
