import { home } from "@/routes";
import { Link } from "@inertiajs/react";
import { motion } from "framer-motion";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface BreadcrumbItem {
    title: string;
    href?: string;
}

interface PublicPageShellProps {
    title: string;
    description: string;
    badgeLabel: string;
    badgeIcon: LucideIcon;
    children: ReactNode;
    actions?: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export function PublicPageShell({
    title,
    description,
    badgeLabel,
    badgeIcon: BadgeIcon,
    children,
    actions,
    breadcrumbs = [],
}: PublicPageShellProps) {
    const items: BreadcrumbItem[] = [
        { title: "الرئيسية", href: home() },
        ...breadcrumbs,
    ];

    return (
        <>
            <div className="absolute inset-0 -z-20 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]" />

            <main className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
                <header className="relative rounded-3xl pb-14 pt-8 md:pb-16">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.10)_0%,rgba(245,158,11,0)_62%)]" />

                    <nav aria-label="Breadcrumb" className="mb-8">
                        <ol className="flex items-center gap-2 text-sm text-muted-foreground">
                            {items.map((item, index) => {
                                const isLast = index === items.length - 1;

                                return (
                                    <li
                                        key={`${item.title}-${index}`}
                                        className="flex items-center gap-2"
                                    >
                                        {index > 0 ? (
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        ) : null}
                                        {isLast || !item.href ? (
                                            <span className="font-semibold text-foreground">
                                                {item.title}
                                            </span>
                                        ) : (
                                            <Link
                                                href={item.href}
                                                className="transition hover:text-primary"
                                            >
                                                {item.title}
                                            </Link>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>

                    <div className="text-center">
                        <div className="inline-flex items-center gap-2 rounded-full border bg-background/90 px-4 py-2 text-sm font-medium text-muted-foreground shadow-sm backdrop-blur">
                            <BadgeIcon className="h-4 w-4 text-primary" />
                            {badgeLabel}
                        </div>

                        <h1 className="relative mt-6 inline-block text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
                            {title}
                            <motion.div
                                className="absolute -bottom-2 right-0 h-1 bg-primary"
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{
                                    duration: 0.9,
                                    ease: "easeOut",
                                    delay: 0.15,
                                }}
                            />
                        </h1>

                        <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-muted-foreground">
                            {description}
                        </p>

                        {actions ? (
                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                {actions}
                            </div>
                        ) : null}
                    </div>
                </header>

                <div className="space-y-8 md:space-y-10">{children}</div>
            </main>
        </>
    );
}
