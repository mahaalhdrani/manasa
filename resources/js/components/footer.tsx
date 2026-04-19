"use client";

import {
    frontAbout,
    frontCart,
    frontCraftsmenIndex,
    frontFaq,
    frontPrivacy,
    frontProductsIndex,
    frontTerms,
    home,
    login,
    register,
} from "@/routes";
import { edit as passwordEdit } from "@/routes/password";
import { edit as profileEdit } from "@/routes/profile";
import { show as twoFactorShow } from "@/routes/two-factor";
import type { PageProps } from "@/types/app";
import { Link, usePage } from "@inertiajs/react";
import {
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Twitter,
    Youtube,
} from "lucide-react";
import AppLogoIcon from "./app-logo-icon";

interface FooterSectionItem {
    id: string;
    name: string;
    href: string;
}

interface FooterSection {
    id: string;
    title: string;
    items: FooterSectionItem[];
}

export function Footer() {
    const { appSettings, currentLocale } = usePage<PageProps>().props;
    const activeLocale = currentLocale ?? "ar";

    const siteName = appSettings?.site_name || "Crafts Platform";
    const description =
        appSettings?.site_description ||
        " منصة الحرفيين هي وجهتك الشاملة للتواصل مع الحرفيين المحليين، اكتشاف خدماتهم، وقراءة تجارب العملاء. سواء كنت تبحث عن حرفي موثوق أو ترغب في مشاركة تجربتك، نحن هنا لربطك بأفضل الحرفيين في منطقتك.";
    const phone = appSettings?.phone_primary || "+966 11 234 5678";
    const email = appSettings?.email_primary || "admin@crafts.test";
    const address = appSettings?.address || "المملكة العربية السعودية";
    const footerText =
        appSettings?.footer_text ||
        `© ${new Date().getFullYear()} ${siteName}. جميع الحقوق محفوظة.`;
    const logo = appSettings?.site_logo;

    const siteTagline =
        appSettings?.site_tagline ||
        " منصة الحرفيين - ربط العملاء بالحرفيين المحليين بكل سهولة وأمان";

    // 🌍 Social Media Links
    const socialLinks = [
        { name: "twitter", url: appSettings?.twitter, icon: Twitter },
        { name: "facebook", url: appSettings?.facebook, icon: Facebook },
        { name: "instagram", url: appSettings?.instagram, icon: Instagram },
        { name: "linkedin", url: appSettings?.linkedin, icon: Linkedin },
        { name: "youtube", url: appSettings?.youtube, icon: Youtube },
        { name: "whatsapp", url: appSettings?.whatsapp, icon: MessageCircle },
    ];

    // 🌐 Footer Sections (bilingual)
    const sections: FooterSection[] =
        activeLocale === "en"
            ? [
                  {
                      id: "explore",
                      title: " Explore",
                      items: [
                          { id: "home", name: "Home", href: home() },
                          {
                              id: "craftsmen",
                              name: "Craftsmen",
                              href: frontCraftsmenIndex(),
                          },
                          {
                              id: "products",
                              name: "Products",
                              href: frontProductsIndex(),
                          },
                          { id: "about", name: "About", href: frontAbout() },
                          { id: "faq", name: "FAQ", href: frontFaq() },
                          { id: "cart", name: "Cart", href: frontCart() },
                      ],
                  },
                  {
                      id: "account",
                      title: "Account",
                      items: [
                          { id: "login", name: "Login", href: login() },
                          {
                              id: "register",
                              name: "Register",
                              href: register(),
                          },
                          {
                              id: "profile",
                              name: "Profile",
                              href: profileEdit(),
                          },
                          {
                              id: "password",
                              name: "Password",
                              href: passwordEdit(),
                          },
                          {
                              id: "two-factor",
                              name: "Two-Factor",
                              href: twoFactorShow(),
                          },
                      ],
                  },
                  {
                      id: "management",
                      title: "Company",
                      items: [
                          {
                              id: "contact",
                              name: "Contact",
                              href: "mailto:admin@crafts.test",
                          },
                          {
                              id: "privacy",
                              name: "Privacy",
                              href: frontPrivacy(),
                          },
                          { id: "terms", name: "Terms", href: frontTerms() },
                          { id: "faq", name: "FAQ", href: frontFaq() },
                      ],
                  },
              ]
            : [
                  {
                      id: "explore",
                      title: "استكشف",
                      items: [
                          {
                              id: "home",
                              name: "الرئيسية",
                              href: home(),
                          },
                          {
                              id: "craftsmen",
                              name: "الحرفيون",
                              href: frontCraftsmenIndex(),
                          },
                          {
                              id: "products",
                              name: "المنتجات",
                              href: frontProductsIndex(),
                          },
                          {
                              id: "about",
                              name: "عن حرفة",
                              href: frontAbout(),
                          },
                          {
                              id: "faq",
                              name: "الأسئلة الشائعة",
                              href: frontFaq(),
                          },
                          {
                              id: "cart",
                              name: "سلة المشتريات",
                              href: frontCart(),
                          },
                      ],
                  },
                  {
                      id: "account",
                      title: "الحساب",
                      items: [
                          { id: "login", name: "تسجيل الدخول", href: login() },
                          {
                              id: "register",
                              name: "إنشاء حساب",
                              href: register(),
                          },
                          {
                              id: "profile",
                              name: "الملف الشخصي",
                              href: profileEdit(),
                          },
                          {
                              id: "password",
                              name: "كلمة المرور",
                              href: passwordEdit(),
                          },
                          {
                              id: "two-factor",
                              name: "التحقق الثنائي",
                              href: twoFactorShow(),
                          },
                      ],
                  },
                  {
                      id: "company",
                      title: "الشركة",
                      items: [
                          {
                              id: "contact",
                              name: "اتصل بنا",
                              href: "mailto:admin@crafts.test",
                          },
                          {
                              id: "privacy",
                              name: "سياسة الخصوصية",
                              href: frontPrivacy(),
                          },
                          {
                              id: "terms",
                              name: "الشروط والأحكام",
                              href: frontTerms(),
                          },
                          {
                              id: "faq",
                              name: " الاسئلة الشائعة",
                              href: frontFaq(),
                          },
                      ],
                  },
              ];

    return (
        <footer className="border-t border-border/30 bg-muted/40 text-foreground">
            {/* ✅ توحيد العرض مع الهيدر */}
            <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
                    {/* ✅ Brand */}
                    <div className="space-y-4 text-center ltr:md:text-left rtl:md:text-right">
                        <Link
                            href={home()}
                            className="group flex items-center gap-3"
                        >
                            {logo ? (
                                <img
                                    src={logo}
                                    alt={siteName}
                                    className="h-16 w-16 object-contain"
                                />
                            ) : (
                                <div className="flex items-center gap-1 rounded-xl p-1">
                                    <AppLogoIcon className="h-8 w-8 text-amber-500" />
                                </div>
                            )}
                            <div className="flex flex-col">
                                <span className="font-cairo text-2xl font-bold text-foreground">
                                    {siteName}
                                </span>
                                <span className="font-cairo text-xs text-muted-foreground">
                                    {siteTagline}
                                </span>
                            </div>
                        </Link>

                        <p className="font-cairo mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground md:mx-0">
                            {description}
                        </p>

                        {/* ✅ Contact Info */}
                        <div className="font-cairo flex flex-col gap-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-primary" />
                                <span>{phone}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-primary" />
                                <span>{email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-primary" />
                                <span>{address}</span>
                            </div>
                        </div>

                        {/* ✅ Social Links */}
                        <div className="mt-5 flex justify-center gap-4 md:gap-5 ltr:md:justify-start rtl:md:justify-end">
                            {socialLinks
                                .filter((s) => s.url)
                                .map(({ name, url, icon: Icon }) => (
                                    <a
                                        key={name}
                                        href={url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full border border-border/40 bg-background p-2 text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:text-primary hover:shadow-md"
                                        title={
                                            name.charAt(0).toUpperCase() +
                                            name.slice(1)
                                        }
                                    >
                                        <Icon className="h-4 w-4" />
                                    </a>
                                ))}
                        </div>
                    </div>

                    {/* ✅ Footer Sections */}
                    {sections.map((section) => (
                        <div
                            key={section.id}
                            className="space-y-4 text-center ltr:md:text-left rtl:md:text-right"
                        >
                            <h3 className="font-cairo font-semibold text-foreground">
                                {section.title}
                            </h3>
                            <ul className="space-y-2">
                                {section.items.map((item) => (
                                    <li key={item.id}>
                                        <Link
                                            href={item.href}
                                            className="font-cairo text-sm text-muted-foreground transition-colors hover:text-primary"
                                        >
                                            {item.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* ✅ Footer Bottom */}
                <div className="font-cairo mt-10 border-t pt-6 text-center text-sm text-muted-foreground">
                    <p>{footerText}</p>
                </div>
            </div>
        </footer>
    );
}

// export function Footer() {
//     return (
//         <footer className="border-t bg-background">
//             <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 text-sm text-muted-foreground">
//                 <p>Crafts Platform</p>
//                 <p>Built for local makers and trusted customers.</p>
//             </div>
//         </footer>
//     );
// }
