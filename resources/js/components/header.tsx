"use client";

import ThemeToggle from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserMenu } from "@/components/user-menu";
import type { PageProps } from "@/types/app";
import { Link, router, usePage } from "@inertiajs/react";
import { Check, Languages, Menu, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { route } from "ziggy-js";
import { frontCart } from "@/routes";
import AppLogoIcon from "./app-logo-icon";

export function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { appSettings, currentLocale, cartCount } =
        usePage<PageProps>().props;
    const activeLocale = currentLocale ?? "ar";

    const siteName = appSettings?.site_name || " Crafts Platform";
    const siteTagline =
        appSettings?.site_tagline ||
        "  منصة الحرفيين لعرض وبيع منتجاتهم الحرفية الفريدة";
    const logo = appSettings?.site_logo;
    const languagesEnabled = (() => {
        try {
            return JSON.parse(appSettings?.languages_enabled || '["ar", "en"]');
        } catch {
            return ["ar", "en"];
        }
    })();

    const languageSwitchEnabled =
        appSettings?.language_switch_enabled === undefined
            ? true
            : appSettings?.language_switch_enabled === true ||
              appSettings?.language_switch_enabled === "1";

    const navigation =
        activeLocale === "en"
            ? [
                  { name: "Home", href: route("home") },
                  { name: "Craftsmen", href: route("craftsmen.index") },
                  { name: "Products", href: route("products.index") },
                  { name: "About", href: route("about") },
                  { name: "FAQ", href: route("faq") },
              ]
            : [
                  { name: "الرئيسية", href: route("home") },
                  { name: "الحرفيون", href: route("craftsmen.index") },
                  { name: "المنتجات", href: route("products.index") },
                  {
                      name: "عن حرفة",
                      href: route("about"),
                  },
                  {
                      name: "الأسئلة الشائعة",
                      href: route("faq"),
                  },
              ];

    const changeLanguage = (locale: string) => {
        router.get(
            route("lang.switch", { locale }),
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
            {/* ✅ هنا أضفنا max-w-7xl بدل container الافتراضي */}
            <div className="mx-auto max-w-7xl px-4 md:px-6">
                <div className="flex items-center justify-between py-2 md:py-2">
                    {/* ✅ Logo */}
                    <Link
                        href={route("home")}
                        className="group flex min-w-0 items-center gap-3"
                    >
                        {logo ? (
                            <img
                                src={logo}
                                alt={siteName}
                                className="h-10 w-10 object-contain sm:h-12 sm:w-12 md:h-16 md:w-14"
                            />
                        ) : (
                            <div className="flex items-center gap-1 rounded-xl p-1">
                                <AppLogoIcon className="h-8 w-8 text-amber-500" />
                            </div>
                        )}
                        <div className="flex min-w-0 flex-col">
                            <span className="font-cairo truncate text-lg font-bold text-foreground sm:text-xl md:text-2xl">
                                {siteName}
                            </span>
                            <span className="font-cairo hidden max-w-[12rem] truncate text-[10px] text-muted-foreground sm:block sm:text-xs">
                                {siteTagline}
                            </span>
                        </div>
                    </Link>

                    {/* ✅ Desktop Navigation */}
                    <nav className="hidden items-center gap-6 md:flex">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="font-cairo group relative text-sm font-medium text-muted-foreground transition-all duration-300 hover:text-primary md:text-sm lg:text-base"
                            >
                                {item.name}
                                <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-primary transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                        ))}
                    </nav>

                    {/* ✅ Actions */}
                    <div className="flex items-center gap-1">
                        <ThemeToggle />

                        {/* 🌐 Language Menu */}
                        {languageSwitchEnabled && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="border border-border/40 hover:bg-primary/10"
                                    >
                                        <Languages className="h-5 w-5 text-primary" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-36"
                                >
                                    {languagesEnabled.map((lang: string) => (
                                        <DropdownMenuItem
                                            key={lang}
                                            onClick={() => changeLanguage(lang)}
                                            className={`flex cursor-pointer items-center justify-between ${
                                                activeLocale === lang
                                                    ? "text-primary"
                                                    : ""
                                            }`}
                                        >
                                            <span className="font-cairo flex items-center gap-2">
                                                {lang === "ar"
                                                    ? "🇸🇦 العربية"
                                                    : "🇬🇧 English"}
                                            </span>
                                            {activeLocale === lang && (
                                                <Check className="h-4 w-4" />
                                            )}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                        <Button
                            variant="outline"
                            size="icon"
                            className="border border-border/40 hover:bg-primary/10 relative"
                            asChild
                        >
                            <Link href={frontCart()}>
                                <ShoppingCart className="h-5 w-5 text-primary" />

                                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                                    {cartCount ?? 0}
                                </span>
                            </Link>
                        </Button>

                        <UserMenu />

                        {/* 📱 Mobile Menu Toggle */}
                        <Button
                            variant="ghost"
                            size="sm"
                            className="md:hidden"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? (
                                <X className="h-6 w-6" />
                            ) : (
                                <Menu className="h-6 w-6" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* ✅ Mobile Menu */}
                {isMenuOpen && (
                    <div className="border-t border-border/40 bg-background/95 backdrop-blur-xl md:hidden">
                        <nav className="flex flex-col gap-1 p-6">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="font-cairo rounded-lg p-3 text-base font-medium text-muted-foreground transition-all duration-200 hover:bg-muted/50 hover:text-primary"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
}
