"use client";

import { NavUser } from "@/components/nav-user";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";

import {
    LayoutGrid, // لوحة التحكم
    Users, // المستخدمين
    Briefcase, // الحرفيون
    Package, // المنتجات
    Wrench, // الخدمات
    ShoppingCart, // الطلبات
    CreditCard, // الاشتراكات
    FileCheck, // طلبات التوثيق
    BarChart3, // التقارير
    Settings, // الإعدادات العامة
    ShieldCheck, // الصلاحيات
    MessageCircle, // الرسائل
    Bell, // الإشعارات
    Star, // التقييمات
    HelpCircle, // المساعدة
    LogOut, // تسجيل الخروج
} from "lucide-react";
import { useLang } from "@/hooks/useLang";
import type { SharedData } from "@/types";
import { Link, usePage } from "@inertiajs/react";
import clsx from "clsx";
// import { LayoutGrid, Settings } from 'lucide-react';
import { route } from "ziggy-js";
import AppLogo from "./app-logo";

export function AppSidebar() {
    const { isRtl } = useLang();
    const isRtlLayout = isRtl();
    const { url, props } = usePage<SharedData>();

    // ---------------------------
    // Get auth user roles & permissions from shared props
    // ---------------------------
    const user = props.auth?.user ?? null;
    const rawRoles = user?.roles ?? [];
    const rawPermissions = user?.permissions ?? [];

    const roles: string[] = Array.isArray(rawRoles)
        ? rawRoles
              .map((roleValue: unknown) =>
                  typeof roleValue === "string" ? roleValue : "",
              )
              .filter(Boolean)
        : [];

    const permissions: string[] = Array.isArray(rawPermissions)
        ? rawPermissions
              .map((permissionValue: unknown) =>
                  typeof permissionValue === "string" ? permissionValue : "",
              )
              .filter(Boolean)
        : [];

    const dashboardHref = roles.includes("admin")
        ? route("dashboard")
        : roles.includes("craftsman")
          ? route("craftsman.dashboard")
          : route("dashboard");

    const hasAccess = (accessString?: string) => {
        if (!accessString) {
            return true;
        }

        const [rolesPart = "", permsPart = ""] = accessString.split("|");
        const rolesList = rolesPart
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean);
        const permsList = permsPart
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean);

        if (rolesList.length && rolesList.some((r) => roles.includes(r))) {
            return true;
        }

        if (
            permsList.length &&
            permsList.some((p) => permissions.includes(p))
        ) {
            return true;
        }

        return false;
    };

    const resolvePathname = (href: string): string => {
        try {
            return new URL(href, "http://localhost").pathname;
        } catch {
            return href;
        }
    };

    // ---------------------------
    // MAIN NAVIGATION (Arabic)
    // ---------------------------

    const mainNavItems = [
        {
            title: "لوحة التحكم",
            href: dashboardHref,
            icon: LayoutGrid,
            access: "admin,craftsman",
        },
        {
            title: "المستخدمون",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: Users,
            access: "admin",
        },
        {
            title: "الحرفيون",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: Briefcase,
            access: "admin",
        },
        {
            title: "المنتجات",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: Package,
            access: "admin",
        },
        {
            title: "منتجاتي",
            href: route("craftsman.products.index"),
            icon: Package,
            access: "craftsman",
        },
        {
            title: "الخدمات",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: Wrench,
            access: "admin",
        },
        {
            title: "خدماتي",
            href: route("craftsman.services.index"),
            icon: Wrench,
            access: "craftsman",
        },
        {
            title: "الطلبات",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: ShoppingCart,
            access: "admin",
        },
        {
            title: "طلباتي",
            href: route("craftsman.orders.index"),
            icon: ShoppingCart,
            access: "craftsman",
        },
        {
            title: "التقييمات",
            href: route("craftsman.reviews.index"),
            icon: Star,
            access: "craftsman",
        },
        {
            title: "اشتراكي",
            href: route("craftsman.subscription.index"),
            icon: CreditCard,
            access: "craftsman",
        },
        {
            title: "إعدادات المتجر",
            href: route("craftsman.settings.store"),
            icon: Settings,
            access: "craftsman",
        },
        {
            title: "الاشتراكات",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: CreditCard,
            access: "admin",
        },
        {
            title: "طلبات التوثيق",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: FileCheck,
            access: "admin",
        },
        {
            title: "التقارير",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: BarChart3,
            access: "admin",
        },
        {
            title: "الرسائل",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: MessageCircle,
            access: "admin",
        },
        {
            title: "الإشعارات",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: Bell,
            access: "admin",
        },
        {
            title: "الصلاحيات والأدوار",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: ShieldCheck,
            access: "admin",
        },
        {
            title: "المساعدة والدعم",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: HelpCircle,
            access: "admin",
        },
        {
            title: "تسجيل الخروج",
            href: "#", // يمكن تحديث الرابط لاحقاً
            icon: LogOut,
            access: "admin",
        },
    ];

    // ---------------------------
    // FOOTER NAVIGATION (Arabic)
    // ---------------------------
    const footerNavItems = [
        {
            title: "الإعدادات",
            href: roles.includes("craftsman")
                ? route("craftsman.settings.profile")
                : "/profile",
            icon: Settings,
            access: "",
        },
    ];

    // ---------------------------
    // SIDEBAR STRUCTURE
    // ---------------------------
    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            side={isRtlLayout ? "right" : "left"}
            className={clsx(isRtlLayout ? "rtl text-right" : "ltr text-left")}
        >
            {/* Header with logo */}
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardHref} prefetch>
                                {/* parent <Link> already surrounds logo so avoid nested anchors */}
                                <AppLogo skipLink />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Main Content */}
            <SidebarContent>
                <SidebarMenu>
                    {mainNavItems
                        .filter((item) => hasAccess(item.access))
                        .map((item) => {
                            const isActive = url.startsWith(
                                resolvePathname(item.href),
                            );
                            const Icon = item.icon;
                            return (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        asChild
                                        className={clsx(
                                            "flex items-center gap-3 rounded-lg px-4 py-2 transition-all",
                                            isActive
                                                ? "bg-primary/10 font-semibold text-primary shadow-sm"
                                                : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                                        )}
                                    >
                                        <Link href={item.href}>
                                            <Icon
                                                className={clsx(
                                                    "h-5 w-5 transition-all",
                                                    {
                                                        "text-primary":
                                                            isActive,
                                                        "text-muted-foreground":
                                                            !isActive,
                                                    },
                                                )}
                                            />
                                            <span className="text-sm">
                                                {item.title}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                </SidebarMenu>
            </SidebarContent>

            {/* Footer */}
            <SidebarFooter>
                <SidebarMenu>
                    {footerNavItems
                        .filter((item) => hasAccess(item.access))
                        .map((item) => {
                            const isActive = url.startsWith(
                                resolvePathname(item.href),
                            );
                            const Icon = item.icon;
                            return (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        asChild
                                        className={clsx(
                                            "flex items-center gap-3 rounded-lg px-4 py-2 transition-all",
                                            isActive
                                                ? "bg-primary/10 font-semibold text-primary shadow-sm"
                                                : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                                        )}
                                    >
                                        <Link href={item.href}>
                                            <Icon
                                                className={clsx(
                                                    "h-5 w-5 transition-all",
                                                    {
                                                        "text-primary":
                                                            isActive,
                                                        "text-muted-foreground":
                                                            !isActive,
                                                    },
                                                )}
                                            />
                                            <span className="text-sm">
                                                {item.title}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

// import { Link } from '@inertiajs/react';
// import {
//     CircleUserRound,
//     LayoutDashboard,
//     Package,
//     Settings,
//     Users,
// } from 'lucide-react';
// import { adminUsersIndex, craftsmanProductsIndex, dashboard, home } from '@/routes';
// import { cn } from '@/lib/utils';

// const navItems = [
//     { title: 'الرئيسية', href: home(), icon: LayoutDashboard },
//     { title: 'لوحة التحكم', href: dashboard(), icon: LayoutDashboard },
//     { title: 'المستخدمون', href: adminUsersIndex(), icon: Users },
//     { title: 'المنتجات', href: craftsmanProductsIndex(), icon: Package },
//     { title: 'الإعدادات', href: '/settings/profile', icon: Settings },
// ];

// export function AppSidebar() {
//     const currentPath =
//         typeof window === 'undefined' ? '' : window.location.pathname;

//     return (
//         <aside className="w-full border-r bg-background md:sticky md:top-0 md:h-screen md:w-72">
//             <div className="flex h-16 items-center gap-3 border-b px-5">
//                 <div className="flex size-9 items-center justify-center rounded-full bg-amber-500/20 text-amber-600">
//                     <CircleUserRound className="size-5" />
//                 </div>
//                 <div>
//                     <p className="text-sm font-semibold">Crafts Platform</p>
//                     <p className="text-xs text-muted-foreground">Control Panel</p>
//                 </div>
//             </div>

//             <nav className="space-y-1 p-3">
//                 {navItems.map((item) => {
//                     const isActive =
//                         currentPath === item.href ||
//                         (item.href !== '/' && currentPath.startsWith(item.href));

//                     return (
//                         <Link
//                             key={item.href}
//                             href={item.href}
//                             className={cn(
//                                 'inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
//                                 isActive
//                                     ? 'bg-amber-500 text-white'
//                                     : 'text-muted-foreground hover:bg-muted hover:text-foreground'
//                             )}
//                         >
//                             <item.icon className="size-4" />
//                             {item.title}
//                         </Link>
//                     );
//                 })}
//             </nav>
//         </aside>
//     );
// }
