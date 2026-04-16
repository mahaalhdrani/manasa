import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { useAppearance } from '@/hooks/use-appearance';

function SettingsAppearancePage() {
    const { appearance, setAppearance } = useAppearance();

    return (
        <>
            <Head title="Appearance Settings" />

            <div className="rounded-xl border bg-card p-5">
                <h2 className="text-lg font-semibold">المظهر</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    اختر شكل الواجهة الذي يناسبك.
                </p>

                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    {(['light', 'dark', 'system'] as const).map((mode) => (
                        <button
                            key={mode}
                            type="button"
                            onClick={() => setAppearance(mode)}
                            className={`rounded-lg border px-3 py-2 text-sm transition ${
                                appearance === mode
                                    ? 'border-amber-500 bg-amber-50 text-amber-700'
                                    : 'hover:bg-muted'
                            }`}
                        >
                            {mode === 'light'
                                ? 'فاتح'
                                : mode === 'dark'
                                  ? 'داكن'
                                  : 'تلقائي'}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
}

SettingsAppearancePage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[{ title: 'الإعدادات', href: '/settings/appearance' }]}
    >
        <SettingsLayout>{page}</SettingsLayout>
    </AppLayout>
);

export default SettingsAppearancePage;
