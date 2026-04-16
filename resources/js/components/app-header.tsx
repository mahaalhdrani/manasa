import { Breadcrumbs } from '@/components/breadcrumbs';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
    adminUsersIndex,
    craftsmanProductsIndex,
    dashboard,
    home,
    login,
    register,
} from '@/routes';
import type { BreadcrumbItem, SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    LogIn,
    Menu,
    Package,
    Settings,
    UserRound,
    Users,
} from 'lucide-react';

interface AppHeaderProps {
    breadcrumbs?: BreadcrumbItem[];
}

interface HeaderNavItem {
    title: string;
    href: string;
    icon: typeof LayoutDashboard;
}

const mainNavItems: HeaderNavItem[] = [
    {
        title: 'الرئيسية',
        href: home(),
        icon: LayoutDashboard,
    },
    {
        title: 'لوحة التحكم',
        href: dashboard(),
        icon: LayoutDashboard,
    },
    {
        title: 'المستخدمون',
        href: adminUsersIndex(),
        icon: Users,
    },
    {
        title: 'المنتجات',
        href: craftsmanProductsIndex(),
        icon: Package,
    },
    {
        title: 'الإعدادات',
        href: '/profile',
        icon: Settings,
    },
];

function getUserInitials(fullName: string): string {
    const words = fullName
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0);

    if (words.length === 0) {
        return 'U';
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function AppHeader({ breadcrumbs = [] }: AppHeaderProps) {
    const page = usePage<SharedData>();
    const currentPath = page.url.split('?')[0];
    const authenticatedUser = page.props.auth?.user ?? null;

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
                <div className="mx-auto flex h-16 items-center gap-2 px-4 md:max-w-7xl">
                    <div className="lg:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-9">
                                    <Menu className="size-5" />
                                    <span className="sr-only">Open menu</span>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-72">
                                <SheetHeader>
                                    <SheetTitle>القائمة</SheetTitle>
                                </SheetHeader>

                                <nav className="mt-4 space-y-1">
                                    {mainNavItems.map((item) => {
                                        const isActive =
                                            currentPath === item.href ||
                                            (item.href !== '/' &&
                                                currentPath.startsWith(item.href));

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={cn(
                                                    'inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                                                    isActive
                                                        ? 'bg-amber-500 text-white'
                                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                                )}
                                            >
                                                <item.icon className="size-4" />
                                                {item.title}
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>

                    <Link
                        href={dashboard()}
                        className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-semibold"
                    >
                        <AppLogoIcon className="size-8 text-amber-500" />
                        <span className="hidden sm:inline">Crafts Platform</span>
                    </Link>

                    <nav className="ms-6 hidden items-center gap-1 lg:flex">
                        {mainNavItems.map((item) => {
                            const isActive =
                                currentPath === item.href ||
                                (item.href !== '/' &&
                                    currentPath.startsWith(item.href));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                                        isActive
                                            ? 'bg-amber-500 text-white'
                                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    )}
                                >
                                    <item.icon className="size-4" />
                                    {item.title}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="ms-auto hidden w-56 lg:block">
                        <Input
                            placeholder="بحث سريع..."
                            aria-label="Quick search"
                            className="h-9 bg-muted/30"
                        />
                    </div>

                    <div className="ms-2 flex items-center gap-2">
                        {authenticatedUser === null ? (
                            <>
                                <Link
                                    href={login()}
                                    className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                >
                                    <LogIn className="size-4" />
                                    دخول
                                </Link>
                                <Link
                                    href={register()}
                                    className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
                                >
                                    تسجيل
                                </Link>
                            </>
                        ) : (
                            <>
                                <div className="hidden items-center gap-2 md:flex">
                                    <div className="flex size-9 items-center justify-center rounded-full bg-amber-500/20 text-xs font-semibold text-amber-700">
                                        {getUserInitials(authenticatedUser.name)}
                                    </div>
                                    <div className="leading-tight">
                                        <p className="max-w-36 truncate text-sm font-medium">
                                            {authenticatedUser.name}
                                        </p>
                                        <p className="max-w-36 truncate text-xs text-muted-foreground">
                                            {authenticatedUser.email}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                >
                                    <UserRound className="size-4" />
                                    خروج
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {breadcrumbs.length > 0 ? (
                <div className="border-b border-border/60 bg-muted/20">
                    <div className="mx-auto flex h-12 items-center px-4 md:max-w-7xl">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            ) : null}
        </>
    );
}
