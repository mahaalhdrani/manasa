// import GuestLayout from '@/layouts/guest-layout';
// import { Head, Link } from '@inertiajs/react';
// import { MapPin, Star } from 'lucide-react';
// import type { ReactNode } from 'react';

// interface CraftsmanCard {
//     id: number;
//     name: string;
//     craft: string;
//     location: string;
//     rating: number;
// }

// const craftsmen: CraftsmanCard[] = [
//     {
//         id: 1,
//         name: 'أحمد النجّار',
//         craft: 'أعمال خشب',
//         location: 'الرياض',
//         rating: 4.9,
//     },
//     {
//         id: 2,
//         name: 'سارة الخزافة',
//         craft: 'خزف وفخار',
//         location: 'جدة',
//         rating: 4.7,
//     },
//     {
//         id: 3,
//         name: 'محمود الحدّاد',
//         craft: 'أعمال معادن',
//         location: 'الدمام',
//         rating: 4.8,
//     },
// ];

// function FrontCraftsmenIndexPage() {
//     return (
//         <>
//             <Head title="Craftsmen" />

//             <section className="px-4">
//                 <div className="mb-6 flex items-end justify-between gap-3">
//                     <div>
//                         <h1 className="text-2xl font-semibold md:text-3xl">
//                             تصفح الحرفيين
//                         </h1>
//                         <p className="mt-1 text-sm text-muted-foreground">
//                             اختر الحرفي المناسب حسب التخصص والموقع والتقييم.
//                         </p>
//                     </div>
//                 </div>

//                 <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
//                     {craftsmen.map((craftsman) => (
//                         <article
//                             key={craftsman.id}
//                             className="rounded-2xl border bg-card p-5"
//                         >
//                             <h2 className="text-lg font-semibold">{craftsman.name}</h2>
//                             <p className="mt-1 text-sm text-muted-foreground">
//                                 {craftsman.craft}
//                             </p>
//                             <div className="mt-4 space-y-2 text-sm text-muted-foreground">
//                                 <p className="inline-flex items-center gap-2">
//                                     <MapPin className="size-4" />
//                                     {craftsman.location}
//                                 </p>
//                                 <p className="inline-flex items-center gap-2">
//                                     <Star className="size-4 text-amber-500" />
//                                     {craftsman.rating}
//                                 </p>
//                             </div>
//                             <Link
//                                 href={`/craftsmen/${craftsman.id}`}
//                                 className="mt-5 inline-flex rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-700"
//                             >
//                                 عرض الملف
//                             </Link>
//                         </article>
//                     ))}
//                 </div>
//             </section>
//         </>
//     );
// }

// FrontCraftsmenIndexPage.layout = (page: ReactNode) => (
//     <GuestLayout>{page}</GuestLayout>
// );

// export default FrontCraftsmenIndexPage;

import type React from "react";
import { Head, Link } from "@inertiajs/react";
import { motion, AnimatePresence } from "framer-motion";
import {
    MapPin, Star, Award, Search, Bot, Building, Users, ChevronRight,
    SlidersHorizontal, ShieldCheck, X, LayoutGrid, List, CheckCircle,
    BarChart3, TrendingUp, Home, Hammer, Gem, FlaskConical, Shirt
} from "lucide-react";
import { useState, useMemo } from "react";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// --- Utilities ---
function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

// --- Layouts & UI Components (من مشروعك) ---
import AppUserLayout from '@/layouts/app-user-layout';
import { type BreadcrumbItem } from '@/types';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from "@/components/ui/pagination";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import GuestLayout from "@/layouts/guest-layout";

// --- Types ---
interface Craftsman {
    id: number;
    name: string;
    logoUrl: string;
    heroImageUrl: string;
    rating: number;
    reviewCount: number;
    location: string;
    craftCount: number;      // عدد الحرفيين (أو المنتجات المميزة)
    listingsCount: number;   // إجمالي المنتجات والخدمات
    specialties: string[];   // التخصصات (مثل "فضة", "فخار", "عقيق")
    isVerified: boolean;
    isFeatured: boolean;
}

// --- البيانات الوهمية (لنخبة الحرفيين اليمنيين) ---
const allCraftsmenData: Craftsman[] = [
    {
        id: 1,
        name: 'روائع العقيق',
        logoUrl: 'https://img.logoipsum.com/243.svg',
        heroImageUrl: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=800&auto=format&fit=crop',
        rating: 4.9,
        reviewCount: 158,
        location: "صنعاء",
        craftCount: 45,
        listingsCount: 250,
        specialties: ["فضة", "عقيق", "هدايا تراثية"],
        isVerified: true,
        isFeatured: true
    },
    {
        id: 2,
        name: 'فخاريات حضرموت',
        logoUrl: 'https://img.logoipsum.com/294.svg',
        heroImageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=800&auto=format&fit=crop',
        rating: 4.8,
        reviewCount: 122,
        location: "حضرموت",
        craftCount: 38,
        listingsCount: 310,
        specialties: ["فخار", "أواني منزلية", "ديكور"],
        isVerified: true,
        isFeatured: false
    },
    {
        id: 3,
        name: 'أصالة تهامة',
        logoUrl: 'https://img.logoipsum.com/298.svg',
        heroImageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop',
        rating: 4.7,
        reviewCount: 95,
        location: "الحديدة",
        craftCount: 30,
        listingsCount: 180,
        specialties: ["سعف النخيل", "خوص", "سلال يدوية"],
        isVerified: false,
        isFeatured: false
    },
    {
        id: 4,
        name: 'فضة صنعاء القديمة',
        logoUrl: 'https://img.logoipsum.com/225.svg',
        heroImageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=800&auto=format&fit=crop',
        rating: 4.9,
        reviewCount: 88,
        location: "صنعاء",
        craftCount: 25,
        listingsCount: 150,
        specialties: ["فضة", "نحاس", "جنابي"],
        isVerified: true,
        isFeatured: false
    },
    {
        id: 5,
        name: 'نسيج المعاوز التعزية',
        logoUrl: 'https://img.logoipsum.com/212.svg',
        heroImageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop',
        rating: 4.8,
        reviewCount: 67,
        location: "تعز",
        craftCount: 22,
        listingsCount: 120,
        specialties: ["معوز", "قطن", "صوف"],
        isVerified: true,
        isFeatured: false
    }
];

// --- Animation Variants (نفس الأصل) ---
const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
};

// --- Breadcrumbs مخصصة ---
const StyledBreadcrumbs = ({ items }: { items: BreadcrumbItem[] }) => (
    <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {items.map((item, index) => (
                <li key={index} className="flex items-center gap-1.5">
                    {index > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                    {index === 0 && <Home className="h-4 w-4" />}
                    <Link href={item.href || '#'} className={cn("hover:text-primary", { 'font-semibold text-foreground': index === items.length - 1, 'pointer-events-none': index === items.length - 1 })}>
                        {item.title}
                    </Link>
                </li>
            ))}
        </ol>
    </nav>
);

// --- Hero Section ---
const PageHero = () => (
    <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-foreground relative inline-block">
            بوابتك إلى نخبة الحرفيين
            <motion.div
                className="absolute -bottom-2 left-0 h-1 bg-primary"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 1, ease: "circOut", delay: 0.5 }}
            />
        </h1>
        <p className="mt-8 text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            اكتشف وتواصل مع أشهر وأنجح الحرفيين اليمنيين في مختلف المجالات، من الفضة والفخار إلى المنسوجات اليدوية.
        </p>
    </div>
);

// --- Stats Bar (إحصائيات مناسبة) ---
const StatsBar = () => (
    <section className="mb-24">
        <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-6" variants={containerVariants} initial="hidden" animate="visible" whileInView="visible" viewport={{ once: true }}>
            {[
                { icon: CheckCircle, value: "150+", label: "حرفي موثوق" },
                { icon: Building, value: "12,000+", label: "منتج وخدمة" },
                { icon: Users, value: "1,200+", label: "عميل سعيد" },
                { icon: TrendingUp, value: "20M+ ريال", label: "قيمة المبيعات" }
            ].map((stat) => (
                <motion.div key={stat.label} variants={itemVariants} className="bg-card p-6 rounded-2xl text-center border transition-all hover:border-primary/50 hover:shadow-lg hover:-translate-y-1">
                    <div className="mx-auto h-14 w-14 flex items-center justify-center rounded-full bg-muted mb-4"><stat.icon className="h-8 w-8 text-primary" strokeWidth={1.5}/></div>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
            ))}
        </motion.div>
    </section>
);

// --- القسم المميز (حرفي مميز + بطاقات AI / Insights) ---
const FeaturedSection = ({ featuredCraftsman }: { featuredCraftsman?: Craftsman }) => (
    <section className="mb-24">
        <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">الحرفي المميز وخدمات ذكية</h2>
            <p className="text-muted-foreground mt-2">استكشف أبرز الحرفيين والأدوات المساعدة بالذكاء الاصطناعي.</p>
        </div>
        <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-auto lg:h-[550px]" variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            {featuredCraftsman && (
                <div className="h-[500px] lg:h-full">
                    <CraftsmanCardGrid craftsman={featuredCraftsman} />
                </div>
            )}
            <div className="grid grid-rows-2 gap-8 h-auto">
                <FeatureCard
                    title="مساعد الذكاء الاصطناعي للحرف"
                    description="دع الذكاء الاصطناعي يرشح لك أفضل الحرفيين حسب احتياجاتك في ثوانٍ."
                    icon={Bot}
                    buttonText="احصل على توصيتك"
                    gradient="bg-gradient-to-br from-primary to-blue-600"
                />
                <FeatureCard
                    title="رؤى السوق الحية"
                    description="مؤشرات حية عن الطلب على الحرف اليمنية وأسعار السوق لمساعدتك في اتخاذ القرار."
                    icon={BarChart3}
                    buttonText="استكشف بيانات السوق"
                    gradient="bg-gradient-to-br from-slate-800 to-slate-900"
                />
            </div>
        </motion.div>
    </section>
);

// --- شارة التوثيق (Verified Badge) ---
const VerificationBadge = ({ className }: { className?: string }) => (
    <TooltipProvider delayDuration={100}>
        <Tooltip>
            <TooltipTrigger asChild>
                <div className={cn("absolute z-10 flex items-center justify-center h-10 w-10 bg-gradient-to-br from-emerald-500 to-teal-400 rounded-full shadow-lg ring-2 ring-white/50", className)}>
                    <ShieldCheck className="h-5 w-5 text-white" />
                </div>
            </TooltipTrigger>
            <TooltipContent>
                <p>حرفي موثق من منصة حرفة</p>
            </TooltipContent>
        </Tooltip>
    </TooltipProvider>
);

// --- بطاقة الحرفي (نمط الشبكة) ---
const CraftsmanCardGrid = ({ craftsman }: { craftsman: Craftsman }) => (
    <motion.div layoutId={`card-container-${craftsman.id}`} variants={itemVariants} className="group relative rounded-2xl overflow-hidden h-full shadow-lg transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 z-10"></div>
        <div className="absolute inset-0 ring-1 ring-inset ring-black/10 group-hover:ring-primary/80 rounded-2xl transition-all duration-300 z-10 motion-safe:group-hover:ring-2"></div>
        <motion.div className="absolute -inset-2 bg-gradient-to-br from-primary via-amber-400 to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"></motion.div>
        {craftsman.isVerified && <VerificationBadge className="top-5 right-5" />}
        <motion.div className="absolute inset-0 transition-all duration-500 group-hover:scale-105">
            <img src={craftsman.heroImageUrl} alt={craftsman.name} className="w-full h-full object-cover" />
        </motion.div>
        <div className="relative h-full flex flex-col justify-end p-6 text-white z-20">
            <div className="h-14 w-14 bg-white/90 rounded-lg flex items-center justify-center p-1 shrink-0 shadow-md backdrop-blur-sm mb-4">
                <img src={craftsman.logoUrl} alt={`${craftsman.name} Logo`} className="max-h-full max-w-full object-contain" />
            </div>
            <h3 className="font-bold text-2xl text-white drop-shadow-lg">{craftsman.name}</h3>
            <p className="text-sm text-white/80 flex items-center gap-1.5 drop-shadow-sm">
                <MapPin className="h-4 w-4" /> {craftsman.location}
            </p>
            <Separator className="my-4 bg-white/20" />
            <div className="flex items-center gap-x-5 gap-y-2 flex-wrap text-sm">
                <div className="flex items-center gap-1.5" title="التقييم">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" /> <span className="font-semibold">{craftsman.rating.toFixed(1)}</span> ({craftsman.reviewCount})
                </div>
                <div className="flex items-center gap-1.5" title="عدد الحرفيين/المنتجات">
                    <Hammer className="h-4 w-4 text-white/80" /> <span className="font-semibold">{craftsman.craftCount}</span>
                </div>
                <div className="flex items-center gap-1.5" title="الإعلانات">
                    <Building className="h-4 w-4 text-white/80" /> <span className="font-semibold">{craftsman.listingsCount}+</span>
                </div>
            </div>
            <Button asChild variant="secondary" className="w-full mt-6">
                <Link href={`/craftsman/${craftsman.id}`}>
                    عرض المتجر <ChevronRight className="h-4 w-4 mr-2" />
                </Link>
            </Button>
        </div>
    </motion.div>
);

// --- بطاقة الحرفي (نمط القائمة) ---
const CraftsmanCardList = ({ craftsman }: { craftsman: Craftsman }) => (
    <motion.div layoutId={`card-container-${craftsman.id}`} variants={itemVariants}>
        <Link href={`/craftsman/${craftsman.id}`} className="block">
            <Card className="flex flex-col md:flex-row overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-primary/40 group bg-card">
                <div className="relative md:w-1/3 lg:w-2/5 h-48 md:h-auto">
                    {craftsman.isVerified && <VerificationBadge className="top-4 left-4" />}
                    <img src={craftsman.heroImageUrl} alt={craftsman.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex-1 p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="font-bold text-xl text-foreground">{craftsman.name}</h3>
                                <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                                    <MapPin className="h-4 w-4" /> {craftsman.location}
                                </p>
                            </div>
                            <div className="h-12 w-12 bg-muted rounded-lg flex items-center justify-center p-1 shrink-0 border">
                                <img src={craftsman.logoUrl} alt={`${craftsman.name} Logo`} className="max-h-full max-w-full object-contain" />
                            </div>
                        </div>
                        <Separator className="my-4" />
                        <div className="flex items-center gap-x-6 gap-y-2 flex-wrap text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5" title="التقييم">
                                <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" /> <span className="font-semibold text-foreground">{craftsman.rating.toFixed(1)}</span> ({craftsman.reviewCount} تقييم)
                            </div>
                            <div className="flex items-center gap-1.5" title="الحرفي/المنتجات">
                                <Hammer className="h-4 w-4" /> <span className="font-semibold text-foreground">{craftsman.craftCount}</span> حرفة
                            </div>
                            <div className="flex items-center gap-1.5" title="الإعلانات">
                                <Building className="h-4 w-4" /> <span className="font-semibold text-foreground">{craftsman.listingsCount}+</span> منتج وخدمة
                            </div>
                        </div>
                    </div>
                    <div className="mt-6">
                        <div className="flex flex-wrap gap-2">
                            {craftsman.specialties.slice(0, 3).map(spec => (
                                <Badge key={spec} variant="secondary">{spec}</Badge>
                            ))}
                        </div>
                    </div>
                </div>
            </Card>
        </Link>
    </motion.div>
);

// --- بطاقة الميزات (AI, Market Insights) ---
const FeatureCard = ({ title, description, icon: Icon, buttonText, gradient }: { title: string, description: string, icon: React.ElementType, buttonText: string, gradient: string }) => (
    <motion.div layout variants={itemVariants} className={cn("relative rounded-2xl overflow-hidden h-full flex flex-col justify-between p-8 text-white", gradient)}>
        <div className="relative z-10">
            <div>
                <div className="p-3 bg-white/20 rounded-lg inline-block mb-4"><Icon className="h-8 w-8" /></div>
                <h3 className="text-2xl font-bold">{title}</h3>
                <p className="text-white/80 mt-2">{description}</p>
            </div>
            <Button variant="secondary" className="w-full mt-6 text-primary hover:bg-white/90">{buttonText}</Button>
        </div>
    </motion.div>
);

// --- أدوات الفلترة والبحث (نفس الأصل) ---
const FilterControls = ({ onSearch, onFilter, onSort, locations, specialties, currentFilters }: {
    onSearch: (term: string) => void;
    onFilter: (type: 'location' | 'specialty', value: string) => void;
    onSort: (value: string) => void;
    locations: string[];
    specialties: string[];
    currentFilters: { location: string; specialty: string; sortBy: string; };
}) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
            defaultValue={""}
            placeholder="ابحث بالاسم..."
            className="pl-4 h-12 text-base sm:col-span-2 lg:col-span-1"
            onChange={e => onSearch(e.target.value)}
        />
        <Select onValueChange={value => onFilter('location', value)} value={currentFilters.location}>
            <SelectTrigger className="h-12 text-base">
                <div className="flex items-center gap-2"><MapPin className="h-5 w-5" /><span>المحافظة</span></div>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">جميع المحافظات</SelectItem>
                {locations.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
            </SelectContent>
        </Select>
        <Select onValueChange={value => onFilter('specialty', value)} value={currentFilters.specialty}>
            <SelectTrigger className="h-12 text-base">
                <div className="flex items-center gap-2"><Award className="h-5 w-5" /><span>التخصص</span></div>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">جميع التخصصات</SelectItem>
                {specialties.map(spec => <SelectItem key={spec} value={spec}>{spec}</SelectItem>)}
            </SelectContent>
        </Select>
        <Select onValueChange={onSort} value={currentFilters.sortBy}>
            <SelectTrigger className="h-12 text-base">
                <div className="flex items-center gap-2"><SlidersHorizontal className="h-5 w-5" /><span>ترتيب حسب</span></div>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="rating">الأعلى تقييماً</SelectItem>
                <SelectItem value="listings">الأكثر إعلانات</SelectItem>
                <SelectItem value="crafts">الأكثر حرفاً</SelectItem>
            </SelectContent>
        </Select>
    </div>
);

// --- عرض الفلاتر النشطة (Active Filters) ---
const ActiveFilters = ({ filters, onClearFilter }: { filters: { location: string; specialty: string; }; onClearFilter: (type: 'location' | 'specialty') => void; }) => (
    <AnimatePresence>
        {(filters.location !== 'all' || filters.specialty !== 'all') && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center justify-center gap-2 flex-wrap mt-4">
                {filters.location !== 'all' && (
                    <Badge variant="secondary" className="pl-3 text-sm">
                        {filters.location}
                        <button onClick={() => onClearFilter('location')} className="ml-1.5 p-0.5 rounded-full hover:bg-muted-foreground/20"><X className="h-3 w-3" /></button>
                    </Badge>
                )}
                {filters.specialty !== 'all' && (
                    <Badge variant="secondary" className="pl-3 text-sm">
                        {filters.specialty}
                        <button onClick={() => onClearFilter('specialty')} className="ml-1.5 p-0.5 rounded-full hover:bg-muted-foreground/20"><X className="h-3 w-3" /></button>
                    </Badge>
                )}
            </motion.div>
        )}
    </AnimatePresence>
);

// --- مغير عرض البطاقات (Grid/List) ---
const ViewSwitcher = ({ viewMode, setViewMode }: { viewMode: 'grid' | 'list', setViewMode: (mode: 'grid' | 'list') => void }) => (
    <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
        <Button variant="ghost" size="icon" onClick={() => setViewMode('grid')} className={cn(viewMode === 'grid' && 'bg-background shadow-sm')}>
            <LayoutGrid className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setViewMode('list')} className={cn(viewMode === 'list' && 'bg-background shadow-sm')}>
            <List className="h-5 w-5" />
        </Button>
    </div>
);

// --- الصفحة الرئيسية لدليل الحرفيين ---
export default function CraftsmenDirectoryPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [locationFilter, setLocationFilter] = useState('all');
    const [specialtyFilter, setSpecialtyFilter] = useState('all');
    const [sortBy, setSortBy] = useState('rating');
    const [currentPage, setCurrentPage] = useState(1);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const craftsmenPerPage = viewMode === 'grid' ? 6 : 5;

    const uniqueLocations = useMemo(() => [...new Set(allCraftsmenData.map(c => c.location))], []);
    const uniqueSpecialties = useMemo(() => [...new Set(allCraftsmenData.flatMap(c => c.specialties))], []);

    const sortedCraftsmen = useMemo(() => {
        return allCraftsmenData
            .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .filter(c => locationFilter === 'all' || c.location === locationFilter)
            .filter(c => specialtyFilter === 'all' || c.specialties.includes(specialtyFilter))
            .sort((a, b) => {
                switch (sortBy) {
                    case 'listings': return b.listingsCount - a.listingsCount;
                    case 'crafts': return b.craftCount - a.craftCount;
                    default: return b.rating - a.rating;
                }
            });
    }, [searchTerm, locationFilter, specialtyFilter, sortBy]);

    const totalPages = Math.ceil(sortedCraftsmen.length / craftsmenPerPage);
    const currentCraftsmen = sortedCraftsmen.slice((currentPage - 1) * craftsmenPerPage, currentPage * craftsmenPerPage);
    const featuredCraftsman = useMemo(() => allCraftsmenData.find(c => c.isFeatured), []);

    const handleFilterChange = (type: 'location' | 'specialty', value: string) => {
        if (type === 'location') setLocationFilter(value);
        if (type === 'specialty') setSpecialtyFilter(value);
        setCurrentPage(1);
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'الرئيسية', href: '/' },
        { title: 'الحرفيون' }
    ];

    return (
        <GuestLayout>
            <Head title="نخبة الحرفيين اليمنيين | حرفة" />
            {/* خلفية شبكية أنيقة */}
            <div className="absolute inset-0 -z-20 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem] dark:bg-[linear-gradient(to_right,#1e1e1e_1px,transparent_1px),linear-gradient(to_bottom,#1e1e1e_1px,transparent_1px)]"></div>

            <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <header className="relative pt-8 pb-20 md:pb-24 rounded-3xl">
                    <div className="absolute inset-0 bg-radial-gradient(ellipse_at_center,rgba(67,56,202,0.08)_0%,rgba(67,56,202,0)_60%)"></div>
                    <StyledBreadcrumbs items={breadcrumbs} />
                    <PageHero />
                </header>

                <div className="space-y-24">
                    <StatsBar />
                    {/* <FeaturedSection featuredCraftsman={featuredCraftsman} /> */}

                    <section id="craftsman-results" className="space-y-8">
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                                <div className="text-center md:text-left">
                                    <h2 className="text-3xl font-bold tracking-tight">مركز اكتشاف الحرفيين</h2>
                                    <p className="text-muted-foreground mt-1">عرض {currentCraftsmen.length} من {sortedCraftsmen.length} حرفي</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <ViewSwitcher viewMode={viewMode} setViewMode={setViewMode} />
                                    <div className="lg:hidden">
                                        <Sheet>
                                            <SheetTrigger asChild>
                                                <Button variant="outline" className="gap-2"><SlidersHorizontal className="h-5 w-5" /> فلاتر</Button>
                                            </SheetTrigger>
                                            <SheetContent side="bottom" className="rounded-t-2xl">
                                                <SheetHeader><SheetTitle>تصفية الحرفيين</SheetTitle></SheetHeader>
                                                <div className="py-6">
                                                    <FilterControls
                                                        onSearch={setSearchTerm}
                                                        onFilter={handleFilterChange}
                                                        onSort={setSortBy}
                                                        locations={uniqueLocations}
                                                        specialties={uniqueSpecialties}
                                                        currentFilters={{ location: locationFilter, specialty: specialtyFilter, sortBy: sortBy }}
                                                    />
                                                </div>
                                                <SheetFooter>
                                                    <SheetClose asChild><Button size="lg" className="w-full">عرض النتائج</Button></SheetClose>
                                                </SheetFooter>
                                            </SheetContent>
                                        </Sheet>
                                    </div>
                                </div>
                            </div>
                            <div className="hidden lg:block">
                                <Card className="p-4 rounded-xl shadow-lg border bg-card/80 backdrop-blur-sm">
                                    <FilterControls
                                        onSearch={setSearchTerm}
                                        onFilter={handleFilterChange}
                                        onSort={setSortBy}
                                        locations={uniqueLocations}
                                        specialties={uniqueSpecialties}
                                        currentFilters={{ location: locationFilter, specialty: specialtyFilter, sortBy: sortBy }}
                                    />
                                </Card>
                            </div>
                            <ActiveFilters filters={{ location: locationFilter, specialty: specialtyFilter }} onClearFilter={handleFilterChange} />
                        </div>

                        <motion.div
                            layout
                            className={cn('transition-all duration-500', viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8' : 'flex flex-col gap-6')}
                            key={viewMode}
                        >
                            {currentCraftsmen.length > 0 ? (
                                currentCraftsmen.map(craftsman => viewMode === 'grid' ?
                                    <div className="h-[500px]" key={craftsman.id}><CraftsmanCardGrid craftsman={craftsman} /></div> :
                                    <CraftsmanCardList key={craftsman.id} craftsman={craftsman} />
                                )
                            ) : (
                                <div className="col-span-full text-center py-20 bg-muted/50 rounded-2xl">
                                    <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                    <h3 className="text-xl font-medium">لا يوجد حرفيون مطابقون</h3>
                                    <p className="text-muted-foreground mt-1">حاول تعديل كلمات البحث أو الفلاتر.</p>
                                </div>
                            )}
                        </motion.div>

                        {totalPages > 1 && (
                            <div className="pt-8 flex justify-center">
                                <Pagination>
                                    <PaginationContent>
                                        <PaginationItem>
                                            <PaginationPrevious href="#craftsman-results" onClick={() => { currentPage > 1 && setCurrentPage(p => p - 1); }} />
                                        </PaginationItem>
                                        {[...Array(totalPages)].map((_, i) => (
                                            <PaginationItem key={i}>
                                                <PaginationLink href="#craftsman-results" isActive={currentPage === i + 1} onClick={() => { setCurrentPage(i + 1); }}>
                                                    {i + 1}
                                                </PaginationLink>
                                            </PaginationItem>
                                        ))}
                                        <PaginationItem>
                                            <PaginationNext href="#craftsman-results" onClick={() => { currentPage < totalPages && setCurrentPage(p => p + 1); }} />
                                        </PaginationItem>
                                    </PaginationContent>
                                </Pagination>
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </GuestLayout>
    );
}
