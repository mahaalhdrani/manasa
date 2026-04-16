import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import AuthLayout from '@/layouts/auth-layout';

interface RegisterFormData {
    name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
}

function RegisterPage() {
    const { data, setData, post, processing, errors } =
        useForm<RegisterFormData>({
            name: '',
            email: '',
            phone: '',
            password: '',
            password_confirmation: '',
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/register');
    };

    return (
        <>
            <Head title="Register" />

            <form onSubmit={submit} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="name">
                        الاسم الكامل
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        value={data.name}
                        onChange={(event) => setData('name', event.target.value)}
                        className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-0 transition focus:border-amber-500"
                        required
                    />
                    {errors.name ? (
                        <p className="text-xs text-destructive">{errors.name}</p>
                    ) : null}
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="email">
                        البريد الإلكتروني
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={data.email}
                        onChange={(event) => setData('email', event.target.value)}
                        className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-0 transition focus:border-amber-500"
                        required
                    />
                    {errors.email ? (
                        <p className="text-xs text-destructive">{errors.email}</p>
                    ) : null}
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="phone">
                        رقم الهاتف
                    </label>
                    <input
                        id="phone"
                        name="phone"
                        type="text"
                        value={data.phone}
                        onChange={(event) => setData('phone', event.target.value)}
                        className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-0 transition focus:border-amber-500"
                        placeholder="9665XXXXXXXX"
                    />
                    {errors.phone ? (
                        <p className="text-xs text-destructive">{errors.phone}</p>
                    ) : null}
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="password">
                        كلمة المرور
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={data.password}
                        onChange={(event) => setData('password', event.target.value)}
                        className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-0 transition focus:border-amber-500"
                        required
                    />
                    {errors.password ? (
                        <p className="text-xs text-destructive">{errors.password}</p>
                    ) : null}
                </div>

                <div className="space-y-1.5">
                    <label
                        className="text-sm font-medium"
                        htmlFor="password_confirmation"
                    >
                        تأكيد كلمة المرور
                    </label>
                    <input
                        id="password_confirmation"
                        name="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(event) =>
                            setData('password_confirmation', event.target.value)
                        }
                        className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-0 transition focus:border-amber-500"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="h-11 w-full rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                    إنشاء الحساب
                </button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
                لديك حساب بالفعل؟{' '}
                <Link href="/login" className="text-amber-700 hover:underline">
                    تسجيل الدخول
                </Link>
            </p>
        </>
    );
}

RegisterPage.layout = (page: ReactNode) => (
    <AuthLayout
        title="إنشاء حساب جديد"
        description="ابدأ كعميل ثم فعّل صلاحياتك لاحقاً كحرفي أو مدير."
    >
        {page}
    </AuthLayout>
);

export default RegisterPage;
