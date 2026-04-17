import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCraftsmanShow,
    frontCraftsmenIndex,
    login,
    register,
} from "@/routes";
import { edit as profileEdit } from "@/routes/profile";
import type { HomePageProps } from "@/types/models/home";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    BadgeCheck,
    CheckCircle2,
    Compass,
    MapPin,
    Search,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Star,
    Store,
    TimerReset,
    TrendingUp,
    Wrench,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

function cx(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(" ");
}

function formatCurrency(value: number): string {
    return `${new Intl.NumberFormat("ar-SA", {
        maximumFractionDigits: 0,
    }).format(value)} ر.س`;
}

function SectionHeading({
    badge,
    title,
    description,
}: {
    badge: string;
    title: string;
    description: string;
}) {
    return (
        <div className="max-w-3xl space-y-3">
            <Badge className="w-fit gap-2 bg-amber-100 text-amber-800 hover:bg-amber-100">
                <Sparkles className="size-4" />
                {badge}
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                {title}
            </h2>
            <p className="text-base leading-8 text-muted-foreground">
                {description}
            </p>
        </div>
    );
}

function HomePage() {
    const { summary, featured_stores, featured_products, top_crafts, auth } =
        usePage<HomePageProps>().props;
    const [searchQuery, setSearchQuery] = useState("");

    const stats = [
        {
            icon: Store,
            label: "متجر وحرفي",
            value: summary.total_craftsmen,
        },
        {
            icon: BadgeCheck,
            label: "متاجر موثقة",
            value: summary.verified_craftsmen,
        },
        {
            icon: ShoppingBag,
            label: "منتجات منشورة",
            value: summary.total_products,
        },
        {
            icon: Wrench,
            label: "خدمات متاحة",
            value: summary.total_services,
        },
        {
            icon: TrendingUp,
            label: "طلبات مكتملة",
            value: summary.completed_orders,
        },
    ];

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        router.get(frontCraftsmenIndex(), {
            search: searchQuery.trim() || undefined,
        });
    };

    return (
        <>
            <Head title="الرئيسية | منصة الحرف اليمنية" />

            <div className="absolute inset-0 -z-20 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]" />

            <main className="mx-auto max-w-screen-xl space-y-24 px-4 py-8 sm:px-6 lg:px-8">
                <section className="relative overflow-hidden rounded-[2rem] border border-amber-200/80 bg-[linear-gradient(135deg,rgba(255,251,235,0.98),rgba(255,255,255,0.96),rgba(239,246,255,0.98))] px-6 py-10 shadow-sm md:px-10 md:py-14">
                    <div className="absolute inset-y-0 left-0 w-1/2 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.16),transparent_58%)]" />
                    <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_52%)]" />

                    <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                        <div className="space-y-6">
                            <Badge className="w-fit gap-2 bg-white/90 text-amber-800 shadow-sm hover:bg-white">
                                <ShieldCheck className="size-4" />
                                منصة موثوقة للحرف اليدوية الأصيلة
                            </Badge>

                            <div className="space-y-4">
                                <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 md:text-6xl">
                                    اكتشف الحرفيين
                                    <span className="block text-amber-700">
                                        والمنتجات اليمنية بثقة أوضح
                                    </span>
                                </h1>
                                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                                    الصفحة الرئيسية أصبحت الآن تعرض بيانات
                                    حقيقية من المنصة: متاجر منشورة، منتجات
                                    مميزة، وحرف نشطة تساعد العميل على البدء من
                                    أول زيارة بدون الاعتماد على محتوى تجريبي.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button asChild size="lg" className="gap-2">
                                    <Link href={frontCraftsmenIndex()}>
                                        <Compass className="size-4" />
                                        تصفح الحرفيين
                                    </Link>
                                </Button>

                                {auth?.user ? (
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        asChild
                                    >
                                        <Link href={profileEdit()}>
                                            <ArrowLeft className="size-4" />
                                            الانتقال إلى ملفي العام
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            variant="outline"
                                            size="lg"
                                            asChild
                                        >
                                            <Link href={register()}>
                                                إنشاء حساب
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="lg"
                                            asChild
                                        >
                                            <Link href={login()}>
                                                تسجيل الدخول
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4 rounded-[1.75rem] border border-white/70 bg-white/80 p-5 shadow-xl backdrop-blur">
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-amber-700">
                                    ابدأ من هنا
                                </p>
                                <h2 className="text-2xl font-bold text-slate-950">
                                    ابحث عن متجر أو حرفي أو وصف قريب من حاجتك
                                </h2>
                                <p className="text-sm leading-7 text-slate-600">
                                    البحث ينقلك مباشرة إلى صفحة الحرفيين العامة
                                    مع نفس اللغة البصرية التي اعتمدناها في بقية
                                    صفحات الواجهة.
                                </p>
                            </div>

                            <form
                                onSubmit={submitSearch}
                                className="space-y-3 rounded-2xl border bg-background/90 p-4"
                            >
                                <label className="space-y-2">
                                    <span className="text-sm font-medium text-slate-700">
                                        كلمة البحث
                                    </span>
                                    <div className="relative">
                                        <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            value={searchQuery}
                                            onChange={(event) =>
                                                setSearchQuery(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="مثال: فضة، نجارة، صنعاء القديمة..."
                                            className="h-12 pr-11"
                                        />
                                    </div>
                                </label>

                                <Button type="submit" className="h-12 w-full">
                                    ابدأ التصفح
                                </Button>
                            </form>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="rounded-2xl border bg-amber-50 p-4">
                                    <p className="text-sm text-amber-700">
                                        المتاجر الموثقة
                                    </p>
                                    <p className="mt-2 text-2xl font-bold text-amber-950">
                                        {summary.verified_craftsmen}
                                    </p>
                                </div>
                                <div className="rounded-2xl border bg-sky-50 p-4">
                                    <p className="text-sm text-sky-700">
                                        العناصر المنشورة
                                    </p>
                                    <p className="mt-2 text-2xl font-bold text-sky-950">
                                        {summary.total_products +
                                            summary.total_services}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
                    {stats.map((item) => (
                        <Card
                            key={item.label}
                            className="rounded-3xl border bg-card/90"
                        >
                            <CardContent className="p-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                                        <item.icon className="size-5" />
                                    </div>
                                    <CheckCircle2 className="size-4 text-emerald-500" />
                                </div>
                                <p className="mt-5 text-3xl font-bold text-slate-950">
                                    {item.value}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {item.label}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section className="space-y-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <SectionHeading
                            badge="متاجر مميزة"
                            title="متاجر حرفية تستحق الواجهة الأولى"
                            description="نعرض هنا متاجر نشطة ببيانات فعلية من المنصة، مع إبراز التوثيق والتقييم وعدد العناصر المنشورة حتى تكون المقارنة أوضح للعميل من أول نظرة."
                        />

                        <Button variant="outline" asChild>
                            <Link href={frontCraftsmenIndex()}>
                                عرض جميع الحرفيين
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
                        {featured_stores.length > 0 ? (
                            featured_stores.map((store) => (
                                <Link
                                    key={store.id}
                                    href={frontCraftsmanShow(store.id)}
                                    className="group block"
                                >
                                    <div className="relative h-full overflow-hidden rounded-[1.75rem] shadow-lg transition duration-300 hover:-translate-y-1">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/10" />
                                        <div
                                            className={cx(
                                                "absolute inset-0 transition duration-500 group-hover:scale-105",
                                                store.hero_image_url
                                                    ? "bg-cover bg-center"
                                                    : "bg-[linear-gradient(135deg,rgba(120,53,15,0.96),rgba(30,41,59,0.96))]",
                                            )}
                                            style={
                                                store.hero_image_url
                                                    ? {
                                                          backgroundImage: `url(${store.hero_image_url})`,
                                                      }
                                                    : undefined
                                            }
                                        />

                                        <div className="relative z-10 flex h-full min-h-[360px] flex-col justify-between p-5 text-white">
                                            <div className="flex items-start justify-between gap-3">
                                                <Badge className="bg-white/15 text-white hover:bg-white/20">
                                                    {store.total_items} عنصر
                                                </Badge>
                                                {store.is_verified ? (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/95 shadow-lg ring-2 ring-white/40">
                                                        <ShieldCheck className="size-5 text-white" />
                                                    </div>
                                                ) : null}
                                            </div>

                                            <div className="space-y-4">
                                                <div>
                                                    <h3 className="text-2xl font-bold">
                                                        {store.name}
                                                    </h3>
                                                    <p className="mt-2 text-sm text-white/80">
                                                        {store.headline}
                                                    </p>
                                                </div>

                                                <div className="space-y-2 text-sm text-white/80">
                                                    <p className="flex items-center gap-2">
                                                        <MapPin className="size-4" />
                                                        {store.location}
                                                    </p>
                                                    <p className="flex items-center gap-2">
                                                        <Store className="size-4" />
                                                        بإدارة {store.owner_name}
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between text-sm">
                                                    <div className="flex items-center gap-1.5">
                                                        <Star className="size-4 fill-amber-400 text-amber-400" />
                                                        <span className="font-semibold">
                                                            {store.average_rating.toFixed(
                                                                1,
                                                            )}
                                                        </span>
                                                        <span className="text-white/70">
                                                            ({store.reviews_count})
                                                        </span>
                                                    </div>
                                                    <span className="font-medium text-amber-200">
                                                        عرض المتجر
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="col-span-full rounded-[1.75rem] border border-dashed bg-card p-8 text-center text-muted-foreground">
                                لا توجد متاجر منشورة بعد لتظهر في القسم المميز.
                            </div>
                        )}
                    </div>
                </section>

                <section className="space-y-8">
                    <SectionHeading
                        badge="منتجات مختارة"
                        title="منتجات حقيقية من المتاجر النشطة"
                        description="بدل البطاقات التجريبية السابقة، الواجهة الآن تعرض منتجات فعلية مرتبطة بمتاجر منشورة وتقييمات حقيقية، مع العودة السريعة إلى صفحة المتجر نفسه."
                    />

                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {featured_products.length > 0 ? (
                            featured_products.map((product) => (
                                <Card
                                    key={product.id}
                                    className="overflow-hidden rounded-[1.75rem] border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <div
                                        className={cx(
                                            "h-56 w-full",
                                            product.image_url
                                                ? "bg-cover bg-center"
                                                : "bg-[linear-gradient(135deg,rgba(254,243,199,1),rgba(255,255,255,1),rgba(224,242,254,1))]",
                                        )}
                                        style={
                                            product.image_url
                                                ? {
                                                      backgroundImage: `url(${product.image_url})`,
                                                  }
                                                : undefined
                                        }
                                    />

                                    <CardContent className="space-y-4 p-5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="secondary">
                                                {product.craft_name}
                                            </Badge>
                                            {product.store_verified ? (
                                                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                                    متجر موثق
                                                </Badge>
                                            ) : null}
                                        </div>

                                        <div className="space-y-2">
                                            <h3 className="text-xl font-bold text-slate-950">
                                                {product.title}
                                            </h3>
                                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Store className="size-4" />
                                                {product.store_name}
                                            </p>
                                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <MapPin className="size-4" />
                                                {product.location}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <p className="text-2xl font-bold text-amber-700">
                                                {formatCurrency(product.price)}
                                            </p>
                                            <div className="text-right text-sm text-muted-foreground">
                                                <p className="flex items-center gap-1">
                                                    <TimerReset className="size-4" />
                                                    {product.preparation_days} يوم
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                                <Star className="size-4 fill-amber-400 text-amber-400" />
                                                <span className="font-semibold text-slate-900">
                                                    {product.average_rating.toFixed(
                                                        1,
                                                    )}
                                                </span>
                                                <span>
                                                    ({product.reviews_count})
                                                </span>
                                            </div>
                                            <span className="text-muted-foreground">
                                                {product.owner_name}
                                            </span>
                                        </div>

                                        <Button asChild className="w-full">
                                            <Link
                                                href={
                                                    product.store_id
                                                        ? frontCraftsmanShow(
                                                              product.store_id,
                                                          )
                                                        : frontCraftsmenIndex()
                                                }
                                            >
                                                عرض المتجر
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <div className="col-span-full rounded-[1.75rem] border border-dashed bg-card p-8 text-center text-muted-foreground">
                                لا توجد منتجات نشطة بعد لتظهر في هذا القسم.
                            </div>
                        )}
                    </div>
                </section>

                <section className="space-y-8">
                    <SectionHeading
                        badge="الحرف النشطة"
                        title="تصنيفات حيّة مبنية على المعروض الفعلي"
                        description="هذه الحرف الأعلى حضورًا حاليًا بحسب عدد المنتجات والخدمات النشطة، لتكون الواجهة الرئيسية أكثر فائدة عند اكتشاف الاتجاهات داخل المنصة."
                    />

                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {top_crafts.length > 0 ? (
                            top_crafts.map((craft) => (
                                <Card
                                    key={craft.id}
                                    className="rounded-[1.75rem] border bg-card/90"
                                >
                                    <CardContent className="space-y-4 p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm text-amber-700">
                                                    حرف نشطة
                                                </p>
                                                <h3 className="mt-1 text-2xl font-bold text-slate-950">
                                                    {craft.name}
                                                </h3>
                                            </div>
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                                                <Wrench className="size-5" />
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border bg-muted/20 p-4">
                                            <p className="text-sm text-muted-foreground">
                                                إجمالي العناصر النشطة
                                            </p>
                                            <p className="mt-2 text-3xl font-bold text-slate-950">
                                                {craft.total_items}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="rounded-2xl border bg-background p-4">
                                                <p className="text-sm text-muted-foreground">
                                                    المنتجات
                                                </p>
                                                <p className="mt-2 text-xl font-semibold text-slate-900">
                                                    {craft.active_products_count}
                                                </p>
                                            </div>
                                            <div className="rounded-2xl border bg-background p-4">
                                                <p className="text-sm text-muted-foreground">
                                                    الخدمات
                                                </p>
                                                <p className="mt-2 text-xl font-semibold text-slate-900">
                                                    {craft.active_services_count}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <div className="col-span-full rounded-[1.75rem] border border-dashed bg-card p-8 text-center text-muted-foreground">
                                لا توجد حرف نشطة كفاية لعرضها هنا بعد.
                            </div>
                        )}
                    </div>
                </section>

                <section className="rounded-[2rem] border border-amber-200 bg-[linear-gradient(135deg,rgba(120,53,15,0.96),rgba(30,41,59,0.96))] px-6 py-10 text-white md:px-10">
                    <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                        <div className="space-y-3">
                            <Badge className="w-fit gap-2 bg-white/10 text-white hover:bg-white/10">
                                <Sparkles className="size-4" />
                                رحلة أوضح للعميل
                            </Badge>
                            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                                تصفح المتاجر، راقب التقييمات، ثم ابدأ طلبك من
                                المنصة بثقة
                            </h2>
                            <p className="max-w-2xl text-base leading-8 text-white/80">
                                الصفحة الرئيسية لم تعد صفحة تعريفية فقط، بل أصبحت
                                مدخلًا عمليًا لرحلة العميل الفعلية داخل المنصة،
                                من الاكتشاف حتى الوصول إلى المتجر المناسب.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button variant="secondary" asChild>
                                <Link href={frontCraftsmenIndex()}>
                                    ابدأ التصفح
                                </Link>
                            </Button>
                            {!auth?.user ? (
                                <Button
                                    variant="outline"
                                    className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                                    asChild
                                >
                                    <Link href={register()}>
                                        إنشاء حساب جديد
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}

HomePage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default HomePage;
