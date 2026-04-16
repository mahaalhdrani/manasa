import GuestLayout from '@/layouts/guest-layout';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

function FrontCartPage() {
    return (
        <>
            <Head title="Cart" />
            <section className="px-4">
                <div className="rounded-2xl border bg-card p-6">
                    <h1 className="text-2xl font-semibold">سلة المشتريات</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        لم يتم إضافة عناصر بعد. اختر منتجات أو خدمات من الحرفيين.
                    </p>
                </div>
            </section>
        </>
    );
}

FrontCartPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default FrontCartPage;
