import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    const { name, quote } = usePage<SharedData>().props;

    return (
        <div className="relative grid min-h-screen lg:grid-cols-2 bg-background">

            {/* LEFT SPLIT – Modern Branded Panel */}
            <div className="relative hidden lg:flex flex-col justify-between p-10
                text-white bg-gradient-to-br from-[#1E2A38] via-[#0F1B28] to-black">

                {/* Subtle pattern */}
                <div className="absolute inset-0 opacity-[0.15] bg-[url('/patterns/dots.svg')] bg-cover bg-center" />

                {/* Logo */}
                <Link
                    href={home()}
                    className="relative z-20 flex items-center gap-3 text-lg font-semibold tracking-wide"
                >
                    <AppLogoIcon />
                    {name}
                </Link>

                {/* Quote */}
                {quote && (
                    <div className="relative z-20 mt-auto">
                        <blockquote className="space-y-3 border-l-4 border-yellow-400 pl-4">
                            <p className="text-lg text-neutral-200 leading-relaxed">
                                &ldquo;{quote.message}&rdquo;
                            </p>
                            <footer className="text-sm text-neutral-400">
                                — {quote.author}
                            </footer>
                        </blockquote>
                    </div>
                )}
            </div>

            {/* RIGHT SPLIT – Form Area (kept original form, only improved wrapper) */}
            <div className="flex items-center justify-center px-8 lg:px-16 py-10">
                <div className="w-full max-w-sm flex flex-col space-y-6">

                    {/* Mobile Logo */}
                    <Link
                        href={home()}
                        className="flex items-center justify-center lg:hidden"
                    >
                        <AppLogoIcon />
                    </Link>

                    {/* Title + Description */}
                    <div className="flex flex-col items-center sm:items-center text-left sm:text-center gap-2">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground leading-relaxed text-balance">
                            {description}
                        </p>
                    </div>

                    {/* --- NEW: Small Feature / Trust Badge (you can remove easily) --- */}
                    <div className="rounded-lg border bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md
                        p-3 text-xs text-center text-muted-foreground shadow-sm">
                        موثوقية عالية • خصوصية البيانات • تصميم حديث
                    </div>

                    {/* FORM (unchanged) */}
                    {children}
                </div>
            </div>
        </div>
    );
}
