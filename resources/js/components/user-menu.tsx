"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { frontCustomerOrdersIndex } from "@/routes";
import type { SharedData } from "@/types";
import { Link, router, usePage } from "@inertiajs/react";
import {
    LayoutDashboard,
    LogIn,
    LogOut,
    PackageCheck,
    UserPlus,
    UserRound,
} from "lucide-react";
import { route } from "ziggy-js";

function getUserInitials(fullName: string): string {
    const words = fullName
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0);

    if (words.length === 0) {
        return "U";
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function UserMenu() {
    const authenticatedUser = usePage<SharedData>().props.auth?.user ?? null;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="border border-border/40 hover:bg-primary/10"
                >
                    {authenticatedUser?.avatar ? (
                        <img
                            src={authenticatedUser.avatar}
                            alt={authenticatedUser.name}
                            className="h-6 w-6 rounded-full object-cover"
                        />
                    ) : authenticatedUser ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                            {getUserInitials(authenticatedUser.name)}
                        </span>
                    ) : (
                        <UserRound className="h-5 w-5 text-primary" />
                    )}
                    <span className="sr-only">Open user menu</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
                {authenticatedUser ? (
                    <>
                        <DropdownMenuLabel className="font-cairo space-y-1">
                            <p className="truncate text-sm font-semibold">
                                {authenticatedUser.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {authenticatedUser.email}
                            </p>
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem asChild>
                            <Link
                                href={route("dashboard")}
                                className="font-cairo"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                لوحة التحكم
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                            <Link
                                href={frontCustomerOrdersIndex()}
                                className="font-cairo"
                            >
                                <PackageCheck className="h-4 w-4" />
                                طلباتي
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                            onClick={() => router.post(route("logout"))}
                            className="font-cairo cursor-pointer text-destructive focus:text-destructive"
                        >
                            <LogOut className="h-4 w-4" />
                            تسجيل الخروج
                        </DropdownMenuItem>
                    </>
                ) : (
                    <>
                        <DropdownMenuItem asChild>
                            <Link href={route("login")} className="font-cairo">
                                <LogIn className="h-4 w-4" />
                                تسجيل الدخول
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                            <Link
                                href={route("register")}
                                className="font-cairo"
                            >
                                <UserPlus className="h-4 w-4" />
                                إنشاء حساب
                            </Link>
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
