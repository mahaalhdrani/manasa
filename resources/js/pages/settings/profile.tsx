import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { requestUpgrade, update } from '@/routes/profile';
import type { SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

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

interface SettingsProfilePageProps extends SharedData {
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

function SettingsProfilePage() {
    const { profile, upgradeAccount, flash } =
        usePage<SettingsProfilePageProps>().props;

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

    const submitProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        profileForm.patch(update());
    };

    const submitUpgradeRequest = () => {
        upgradeForm.post(requestUpgrade());
    };

    const isPendingUpgrade = upgradeAccount.latest_status === 'pending';
    const isApprovedUpgrade = upgradeAccount.is_craftsman;

    return (
        <>
            <Head title="Profile Settings" />

            <div className="space-y-6">
                <section className="rounded-xl border bg-card p-5">
                    <h2 className="text-lg font-semibold">
                        الملف الشخصي الاحترافي
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        أكمل بياناتك المهنية لتظهر بشكل احترافي داخل المنصة.
                    </p>

                    {flash?.success ? (
                        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            {flash.success}
                        </div>
                    ) : null}

                    {flash?.error ? (
                        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {flash.error}
                        </div>
                    ) : null}

                    <form
                        onSubmit={submitProfile}
                        className="mt-5 grid gap-4 md:grid-cols-2"
                    >
                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">الاسم الكامل</span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.name}
                                onChange={(event) =>
                                    profileForm.setData('name', event.target.value)
                                }
                            />
                            {profileForm.errors.name ? (
                                <span className="text-xs text-destructive">
                                    {profileForm.errors.name}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                البريد الإلكتروني
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border bg-muted px-3 text-sm text-muted-foreground"
                                value={profile.email}
                                disabled
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                رقم الهاتف
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.phone}
                                onChange={(event) =>
                                    profileForm.setData('phone', event.target.value)
                                }
                            />
                            {profileForm.errors.phone ? (
                                <span className="text-xs text-destructive">
                                    {profileForm.errors.phone}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                المسمى المهني
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                placeholder="مثال: حرفي نجارة خشب"
                                value={profileForm.data.headline}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'headline',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                التخصص الأساسي
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                placeholder="مثال: تفصيل أثاث خشبي"
                                value={profileForm.data.specialty}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'specialty',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">سنوات الخبرة</span>
                            <input
                                type="number"
                                min={0}
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.experience_years}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'experience_years',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                اسم المتجر (اختياري)
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                placeholder="مثال: متجر لمسات الحرف"
                                value={profileForm.data.business_name}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'business_name',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">واتساب</span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.whatsapp}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'whatsapp',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5 md:col-span-2">
                            <span className="text-sm font-medium">
                                رابط معرض الأعمال
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                placeholder="https://example.com/portfolio"
                                value={profileForm.data.portfolio_url}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'portfolio_url',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5 md:col-span-2">
                            <span className="text-sm font-medium">العنوان</span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.address}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'address',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                خط العرض (Latitude)
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.latitude}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'latitude',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5">
                            <span className="text-sm font-medium">
                                خط الطول (Longitude)
                            </span>
                            <input
                                className="h-11 w-full rounded-lg border px-3 text-sm"
                                value={profileForm.data.longitude}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'longitude',
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="space-y-1.5 md:col-span-2">
                            <span className="text-sm font-medium">
                                نبذة تعريفية
                            </span>
                            <textarea
                                className="min-h-28 w-full rounded-lg border px-3 py-2 text-sm"
                                value={profileForm.data.bio}
                                onChange={(event) =>
                                    profileForm.setData('bio', event.target.value)
                                }
                            />
                        </label>

                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-70"
                            >
                                حفظ بيانات الملف الشخصي
                            </button>
                        </div>
                    </form>
                </section>

                <section className="rounded-xl border bg-card p-5">
                    <h3 className="text-base font-semibold">
                        ترقية الحساب إلى صاحب متجر
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        بعد اكتمال بيانات الملف الشخصي، يمكنك إرسال طلب توثيق
                        الحساب ليتم تحويله إلى حساب صاحب متجر.
                    </p>

                    <div className="mt-4 space-y-3">
                        {isApprovedUpgrade ? (
                            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                                حسابك موثّق بالفعل كصاحب متجر.
                            </p>
                        ) : isPendingUpgrade ? (
                            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                                طلبك قيد المراجعة. سيتم إشعارك بعد اتخاذ القرار.
                            </p>
                        ) : (
                            <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
                                حسابك الحالي: مستخدم عادي. اضغط الزر لإرسال طلب
                                الترقية.
                            </p>
                        )}

                        {upgradeAccount.latest_status === 'rejected' &&
                        upgradeAccount.admin_notes ? (
                            <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                سبب الرفض: {upgradeAccount.admin_notes}
                            </p>
                        ) : null}

                        <button
                            type="button"
                            disabled={
                                upgradeForm.processing ||
                                isPendingUpgrade ||
                                isApprovedUpgrade
                            }
                            onClick={submitUpgradeRequest}
                            className="rounded-lg border border-amber-300 bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            طلب ترقية الحساب
                        </button>
                    </div>
                </section>
            </div>
        </>
    );
}

SettingsProfilePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'الإعدادات', href: '/settings/profile' }]}>
        <SettingsLayout>{page}</SettingsLayout>
    </AppLayout>
);

export default SettingsProfilePage;
