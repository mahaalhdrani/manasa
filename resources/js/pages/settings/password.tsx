import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

function SettingsPasswordPage() {
    return (
        <>
            <Head title="Password Settings" />

            <div className="rounded-xl border bg-card p-5">
                <h2 className="text-lg font-semibold">كلمة المرور</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    استخدم كلمة مرور قوية تتضمن رموزاً وأرقاماً.
                </p>

                <div className="mt-4 grid gap-4">
                    <input
                        type="password"
                        className="h-11 rounded-lg border px-3 text-sm"
                        placeholder="كلمة المرور الحالية"
                    />
                    <input
                        type="password"
                        className="h-11 rounded-lg border px-3 text-sm"
                        placeholder="كلمة المرور الجديدة"
                    />
                    <input
                        type="password"
                        className="h-11 rounded-lg border px-3 text-sm"
                        placeholder="تأكيد كلمة المرور"
                    />
                    <button className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                        تحديث كلمة المرور
                    </button>
                </div>
            </div>
        </>
    );
}

SettingsPasswordPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'الإعدادات', href: '/settings/password' }]}>
        <SettingsLayout>{page}</SettingsLayout>
    </AppLayout>
);

export default SettingsPasswordPage;
