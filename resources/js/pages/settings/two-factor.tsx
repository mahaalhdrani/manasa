import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

function SettingsTwoFactorPage() {
    return (
        <>
            <Head title="Two Factor Settings" />

            <div className="rounded-xl border bg-card p-5">
                <h2 className="text-lg font-semibold">التحقق الثنائي</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    عزز أمان الحساب عبر طبقة إضافية عند تسجيل الدخول.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                    <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                        تفعيل التحقق الثنائي
                    </button>
                    <button className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">
                        عرض رموز الاسترداد
                    </button>
                </div>
            </div>
        </>
    );
}

SettingsTwoFactorPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[{ title: 'الإعدادات', href: '/settings/two-factor' }]}
    >
        <SettingsLayout>{page}</SettingsLayout>
    </AppLayout>
);

export default SettingsTwoFactorPage;
