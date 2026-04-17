import PaginationArabic from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCraftsmanShow,
    frontCraftsmenIndex,
    home,
    register,
} from "@/routes";
import type { FrontCraftsmenIndexPageProps } from "@/types/models/front-craftsman";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { motion } from "framer-motion";
import {
    BadgeCheck,
    Building2,
    CheckCircle2,
    ChevronRight,
    LayoutGrid,
    List,
    MapPin,
    Search,
    ShieldCheck,
    ShoppingBag,
    SlidersHorizontal,
    Sparkles,
    Star,
    Store,
    TrendingUp,
    Wrench,
} from "lucide-react";
import {
    useEffect,
    useMemo,
    useState,
    useTransition,
    type ReactNode,
} from "react";

type ViewMode = "grid" | "list";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
};

function cx(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(" ");
}

function RatingStars({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
                <Star
                    key={`index-rating-${rating}-${index}`}
                    className={cx(
                        "h-4 w-4",
                        index < Math.round(rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-white/35",
                    )}
                />
            ))}
        </div>
    );
}

function VerificationBadge({ className = "" }: { className?: string }) {
    return (
        <div
            className={cx(
                "absolute z-20 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-400 shadow-lg ring-2 ring-white/60",
                className,
            )}
        >
            <ShieldCheck className="h-5 w-5 text-white" />
        </div>
    );
}

function Breadcrumbs() {
    return (
        <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-sm text-muted-foreground">
                <li>
                    <Link
                        href={home()}
                        className="transition hover:text-primary"
                    >
                        الرئيسية
                    </Link>
                </li>
                <li>
                    <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li className="font-semibold text-foreground">الحرفيون</li>
            </ol>
        </nav>
    );
}

function PageHero() {
    return (
        <div className="text-center">
            <h1 className="relative inline-block text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
                بوابتك إلى نخبة الحرفيين
                <motion.div
                    className="absolute -bottom-2 right-0 h-1 bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
                />
            </h1>
            <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">
                استكشف المتاجر الحرفية المنشورة على المنصة، وتعرّف بسرعة على
                جودة الأعمال، حالة التوثيق، ونشاط المتجر قبل أن تتخذ قرارك.
            </p>
        </div>
    );
}

function StatsBar({
    summary,
}: {
    summary: FrontCraftsmenIndexPageProps["summary"];
}) {
    const items = [
        {
            icon: CheckCircle2,
            value: summary.total_craftsmen,
            label: "متجر وحرفي",
        },
        {
            icon: BadgeCheck,
            value: summary.verified_craftsmen,
            label: "متاجر موثقة",
        },
        {
            icon: Store,
            value: summary.total_products,
            label: "منتجات معروضة",
        },
        {
            icon: TrendingUp,
            value: summary.total_services,
            label: "خدمات متاحة",
        },
    ];

    return (
        <section className="mb-20">
            <motion.div
                className="grid grid-cols-2 gap-6 md:grid-cols-4"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
            >
                {items.map((item) => (
                    <motion.div
                        key={item.label}
                        variants={itemVariants}
                        className="rounded-2xl border bg-card p-6 text-center transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                    >
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                            <item.icon
                                className="h-7 w-7 text-primary"
                                strokeWidth={1.8}
                            />
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                            {item.value}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {item.label}
                        </p>
                    </motion.div>
                ))}
            </motion.div>
        </section>
    );
}

function ViewSwitcher({
    viewMode,
    setViewMode,
}: {
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;
}) {
    return (
        <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("grid")}
                className={cx(viewMode === "grid" && "bg-background shadow-sm")}
            >
                <LayoutGrid className="h-5 w-5" />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("list")}
                className={cx(viewMode === "list" && "bg-background shadow-sm")}
            >
                <List className="h-5 w-5" />
            </Button>
        </div>
    );
}

function CraftsmanCardGrid({
    craftsman,
}: {
    craftsman: FrontCraftsmenIndexPageProps["craftsmen"]["data"][number];
}) {
    const totalListings =
        craftsman.active_products_count + craftsman.active_services_count;

    return (
        <motion.div
            variants={itemVariants}
            className="group relative h-full overflow-hidden rounded-2xl shadow-lg transition-all duration-300"
        >
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
            <div className="absolute inset-0 z-10 rounded-2xl ring-1 ring-inset ring-black/10 transition-all duration-300 group-hover:ring-2 group-hover:ring-primary/70" />
            {craftsman.is_verified ? (
                <VerificationBadge className="right-5 top-5" />
            ) : null}

            <div
                className={cx(
                    "absolute inset-0 transition-all duration-500 group-hover:scale-105",
                    craftsman.hero_image_url
                        ? "bg-cover bg-center"
                        : "bg-[linear-gradient(135deg,rgba(120,53,15,0.96),rgba(68,64,60,0.96))]",
                )}
                style={
                    craftsman.hero_image_url
                        ? {
                              backgroundImage: `url(${craftsman.hero_image_url})`,
                          }
                        : undefined
                }
            />

            <div className="relative z-20 flex h-full flex-col justify-end p-6 text-white">
                <div className="mb-4 flex flex-wrap gap-2">
                    <Badge className="bg-white/15 text-white hover:bg-white/20">
                        {totalListings} عنصر متاح
                    </Badge>
                    <Badge className="bg-white/15 text-white hover:bg-white/20">
                        {craftsman.completed_orders_count} طلب مكتمل
                    </Badge>
                </div>

                <h3 className="text-2xl font-bold drop-shadow-lg">
                    {craftsman.name}
                </h3>
                <p className="mt-1 text-sm text-white/80">
                    {craftsman.headline}
                </p>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-white/80">
                    <MapPin className="h-4 w-4" />
                    {craftsman.location}
                </p>

                <div className="mt-4 flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                        <RatingStars rating={craftsman.average_rating} />
                        <span className="font-semibold">
                            {craftsman.average_rating.toFixed(1)}
                        </span>
                        <span className="text-white/70">
                            ({craftsman.reviews_count})
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Building2 className="h-4 w-4 text-white/80" />
                        <span className="font-semibold">{totalListings}</span>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                    {craftsman.specialties.slice(0, 3).map((specialty) => (
                        <Badge
                            key={`${craftsman.id}-${specialty}`}
                            className="bg-white/10 text-white hover:bg-white/15"
                        >
                            {specialty}
                        </Badge>
                    ))}
                </div>

                <Button
                    asChild
                    variant="secondary"
                    className="mt-6 w-full text-primary"
                >
                    <Link href={frontCraftsmanShow(craftsman.id)}>
                        عرض المتجر
                        <ChevronRight className="mr-2 h-4 w-4" />
                    </Link>
                </Button>
            </div>
        </motion.div>
    );
}

function CraftsmanCardList({
    craftsman,
}: {
    craftsman: FrontCraftsmenIndexPageProps["craftsmen"]["data"][number];
}) {
    const totalListings =
        craftsman.active_products_count + craftsman.active_services_count;

    return (
        <motion.div variants={itemVariants}>
            <Link href={frontCraftsmanShow(craftsman.id)} className="block">
                <Card className="group overflow-hidden bg-card transition-all duration-300 hover:border-primary/40 hover:shadow-xl">
                    <div className="flex flex-col md:flex-row">
                        <div className="relative h-56 md:w-1/3 lg:w-2/5">
                            {craftsman.is_verified ? (
                                <VerificationBadge className="left-4 top-4" />
                            ) : null}
                            <div
                                className={cx(
                                    "h-full w-full transition-transform duration-500 group-hover:scale-105",
                                    craftsman.hero_image_url
                                        ? "bg-cover bg-center"
                                        : "bg-[linear-gradient(135deg,rgba(120,53,15,0.96),rgba(68,64,60,0.96))]",
                                )}
                                style={
                                    craftsman.hero_image_url
                                        ? {
                                              backgroundImage: `url(${craftsman.hero_image_url})`,
                                          }
                                        : undefined
                                }
                            />
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                            <div>
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-bold text-foreground">
                                            {craftsman.name}
                                        </h3>
                                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                            <MapPin className="h-4 w-4" />
                                            {craftsman.location}
                                        </p>
                                        <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
                                            {craftsman.description}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="rounded-full px-3 py-1"
                                    >
                                        بإدارة {craftsman.owner_name}
                                    </Badge>
                                </div>

                                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1.5">
                                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                        <span className="font-semibold text-foreground">
                                            {craftsman.average_rating.toFixed(
                                                1,
                                            )}
                                        </span>
                                        <span>
                                            ({craftsman.reviews_count} تقييم)
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <ShoppingBag className="h-4 w-4" />
                                        <span className="font-semibold text-foreground">
                                            {craftsman.completed_orders_count}
                                        </span>
                                        <span>طلب مكتمل</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Wrench className="h-4 w-4" />
                                        <span className="font-semibold text-foreground">
                                            {totalListings}
                                        </span>
                                        <span>عنصر متاح</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex flex-wrap gap-2">
                                    {craftsman.specialties
                                        .slice(0, 4)
                                        .map((specialty) => (
                                            <Badge
                                                key={`${craftsman.id}-list-${specialty}`}
                                                variant="secondary"
                                            >
                                                {specialty}
                                            </Badge>
                                        ))}
                                </div>

                                <span className="inline-flex items-center rounded-xl border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted">
                                    استعراض المتجر
                                    <ChevronRight className="mr-2 h-4 w-4" />
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>
            </Link>
        </motion.div>
    );
}

function FeaturedSection({
    featuredCraftsman,
}: {
    featuredCraftsman?:
        | FrontCraftsmenIndexPageProps["craftsmen"]["data"][number]
        | undefined;
}) {
    if (!featuredCraftsman) {
        return null;
    }

    return (
        <section className="mb-20">
            <div className="mb-12 text-center">
                <h2 className="text-3xl font-bold tracking-tight">
                    الحرفي المميز وتجربة اكتشاف أوضح
                </h2>
                <p className="mt-2 text-muted-foreground">
                    نفس أسلوب العرض البصري السابق، لكن ببيانات حقيقية من المتاجر
                    المنشورة.
                </p>
            </div>

            <motion.div
                className="grid h-auto grid-cols-1 gap-8 lg:h-[520px] lg:grid-cols-2"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
            >
                <div className="h-[480px] lg:h-full">
                    <CraftsmanCardGrid craftsman={featuredCraftsman} />
                </div>

                <div className="grid grid-rows-2 gap-8">
                    <motion.div
                        variants={itemVariants}
                        className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-primary to-blue-600 p-8 text-white"
                    >
                        <div>
                            <div className="mb-4 inline-flex rounded-lg bg-white/20 p-3">
                                <Sparkles className="h-8 w-8" />
                            </div>
                            <h3 className="text-2xl font-bold">
                                متاجر موثقة ومؤشرات واضحة
                            </h3>
                            <p className="mt-2 text-white/80">
                                استعرض حالة التوثيق، التقييمات، وعدد المنتجات أو
                                الخدمات بدون الاعتماد على بيانات تجريبية.
                            </p>
                        </div>
                        <Button
                            asChild
                            variant="secondary"
                            className="mt-6 w-full text-primary hover:bg-white/90"
                        >
                            <Link
                                href={frontCraftsmanShow(featuredCraftsman.id)}
                            >
                                افتح المتجر المميز
                            </Link>
                        </Button>
                    </motion.div>

                    <motion.div
                        variants={itemVariants}
                        className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 p-8 text-white"
                    >
                        <div>
                            <div className="mb-4 inline-flex rounded-lg bg-white/10 p-3">
                                <SlidersHorizontal className="h-8 w-8" />
                            </div>
                            <h3 className="text-2xl font-bold">
                                فلترة وفرز بنفس اللغة البصرية
                            </h3>
                            <p className="mt-2 text-white/75">
                                ابحث بالاسم، فرّز حسب التقييم أو النشاط، وبدّل
                                بين عرض الشبكة والقائمة ضمن نفس الأسلوب السابق.
                            </p>
                        </div>
                        <Button
                            asChild
                            variant="secondary"
                            className="mt-6 w-full text-slate-900 hover:bg-white/90"
                        >
                            <Link href={register()}>
                                أنشئ حسابك وانضم إلى المنصة
                            </Link>
                        </Button>
                    </motion.div>
                </div>
            </motion.div>
        </section>
    );
}

function FrontCraftsmenIndexPage() {
    const {
        craftsmen,
        filters: initialFilters,
        summary,
    } = usePage<FrontCraftsmenIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const featuredCraftsman = craftsmen.data[0];

    const buildPageUrl = (page: number): string => {
        const params = new URLSearchParams();

        if (initialFilters.search) {
            params.set("search", initialFilters.search);
        }

        if (initialFilters.verified === "verified") {
            params.set("verified", "verified");
        }

        if (initialFilters.sort !== "recommended") {
            params.set("sort", initialFilters.sort);
        }

        params.set("page", String(page));

        return `${frontCraftsmenIndex()}?${params.toString()}`;
    };

    const resultLabel = useMemo(() => {
        if (craftsmen.total === 0) {
            return "لا توجد نتائج حالياً";
        }

        return `عرض ${craftsmen.data.length} من ${craftsmen.total} متجر`;
    }, [craftsmen.data.length, craftsmen.total]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                frontCraftsmenIndex(),
                {
                    search: filters.search || undefined,
                    verified:
                        filters.verified === "verified"
                            ? "verified"
                            : undefined,
                    sort:
                        filters.sort !== "recommended"
                            ? filters.sort
                            : undefined,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const resetFilters = () => {
        const clearedFilters: FrontCraftsmenIndexPageProps["filters"] = {
            search: "",
            verified: "all",
            sort: "recommended",
        };

        setFilters(clearedFilters);

        startTransition(() => {
            router.get(
                frontCraftsmenIndex(),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    return (
        <>
            <Head title="الحرفيون" />

            <div className="absolute inset-0 -z-20 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]" />

            <main className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
                <header className="relative rounded-3xl pb-20 pt-8 md:pb-24">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.10)_0%,rgba(245,158,11,0)_62%)]" />
                    <Breadcrumbs />
                    <PageHero />
                </header>

                <div className="space-y-24">
                    <StatsBar summary={summary} />
                    <FeaturedSection featuredCraftsman={featuredCraftsman} />

                    <section id="craftsman-results" className="space-y-8">
                        <div className="space-y-6">
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                <div className="text-center md:text-right">
                                    <h2 className="text-3xl font-bold tracking-tight">
                                        مركز اكتشاف الحرفيين
                                    </h2>
                                    <p className="mt-1 text-muted-foreground">
                                        {resultLabel}
                                    </p>
                                </div>

                                <ViewSwitcher
                                    viewMode={viewMode}
                                    setViewMode={setViewMode}
                                />
                            </div>

                            <Card className="rounded-xl border bg-card/80 p-4 shadow-lg backdrop-blur-sm">
                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        applyFilters();
                                    }}
                                    className="grid grid-cols-1 gap-4 lg:grid-cols-5"
                                >
                                    <div className="relative lg:col-span-2">
                                        <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            value={filters.search}
                                            onChange={(event) =>
                                                setFilters((current) => ({
                                                    ...current,
                                                    search: event.target.value,
                                                }))
                                            }
                                            placeholder="ابحث باسم المتجر أو الوصف..."
                                            className="h-12 pr-12 text-base"
                                        />
                                    </div>

                                    <Select
                                        value={filters.verified}
                                        onValueChange={(
                                            value: FrontCraftsmenIndexPageProps["filters"]["verified"],
                                        ) =>
                                            setFilters((current) => ({
                                                ...current,
                                                verified: value,
                                            }))
                                        }
                                    >
                                        <SelectTrigger className="h-12 text-base">
                                            <SelectValue placeholder="حالة التوثيق" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                كل المتاجر
                                            </SelectItem>
                                            <SelectItem value="verified">
                                                المتاجر الموثقة فقط
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={filters.sort}
                                        onValueChange={(
                                            value: FrontCraftsmenIndexPageProps["filters"]["sort"],
                                        ) =>
                                            setFilters((current) => ({
                                                ...current,
                                                sort: value,
                                            }))
                                        }
                                    >
                                        <SelectTrigger className="h-12 text-base">
                                            <SelectValue placeholder="ترتيب حسب" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="recommended">
                                                الموصى بها
                                            </SelectItem>
                                            <SelectItem value="top-rated">
                                                الأعلى تقييماً
                                            </SelectItem>
                                            <SelectItem value="most-reviewed">
                                                الأكثر تقييماً
                                            </SelectItem>
                                            <SelectItem value="newest">
                                                الأحدث
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <div className="flex gap-2">
                                        <Button
                                            type="submit"
                                            className="h-12 flex-1"
                                            disabled={isPending}
                                        >
                                            {isPending
                                                ? "جارٍ التحديث..."
                                                : "تطبيق"}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-12"
                                            onClick={resetFilters}
                                            disabled={isPending}
                                        >
                                            إعادة ضبط
                                        </Button>
                                    </div>
                                </form>
                            </Card>
                        </div>

                        <motion.div
                            layout
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className={cx(
                                "transition-all duration-500",
                                viewMode === "grid"
                                    ? "grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3"
                                    : "flex flex-col gap-6",
                            )}
                        >
                            {craftsmen.data.length > 0 ? (
                                craftsmen.data.map((craftsman) =>
                                    viewMode === "grid" ? (
                                        <div
                                            key={craftsman.id}
                                            className="h-[480px]"
                                        >
                                            <CraftsmanCardGrid
                                                craftsman={craftsman}
                                            />
                                        </div>
                                    ) : (
                                        <CraftsmanCardList
                                            key={craftsman.id}
                                            craftsman={craftsman}
                                        />
                                    ),
                                )
                            ) : (
                                <div className="col-span-full rounded-2xl bg-muted/50 py-20 text-center">
                                    <Search className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                                    <h3 className="text-xl font-medium">
                                        لا يوجد حرفيون مطابقون
                                    </h3>
                                    <p className="mt-1 text-muted-foreground">
                                        حاول تعديل كلمات البحث أو الفلاتر.
                                    </p>
                                </div>
                            )}
                        </motion.div>

                        {craftsmen.last_page > 1 ? (
                            <div className="flex justify-center pt-8">
                                <PaginationArabic
                                    meta={craftsmen}
                                    buildUrl={buildPageUrl}
                                />
                            </div>
                        ) : null}
                    </section>
                </div>
            </main>
        </>
    );
}

FrontCraftsmenIndexPage.layout = (page: ReactNode) => (
    <GuestLayout>{page}</GuestLayout>
);

export default FrontCraftsmenIndexPage;
