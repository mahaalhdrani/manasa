// import GuestLayout from '@/layouts/guest-layout';
// import { Head, Link } from '@inertiajs/react';
// import { ArrowLeft, Clock3, MapPin, Star } from 'lucide-react';
// import type { ReactNode } from 'react';

// function FrontCraftsmenShowPage() {
//     const craftsman = {
//         id: 1,
//         name: 'أحمد النجّار',
//         craft: 'أعمال خشب',
//         location: 'الرياض',
//         rating: 4.9,
//         bio: 'متخصص في تصنيع الأثاث الخشبي حسب الطلب بخبرة تتجاوز 12 سنة.',
//     };

//     return (
//         <>
//             <Head title="Craftsman Profile" />

//             <section className="px-4">
//                 <Link
//                     href="/craftsmen"
//                     className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
//                 >
//                     <ArrowLeft className="size-4" />
//                     رجوع للحرفيين
//                 </Link>

//                 <div className="rounded-2xl border bg-card p-6">
//                     <h1 className="text-2xl font-semibold">{craftsman.name}</h1>
//                     <p className="mt-1 text-sm text-muted-foreground">
//                         {craftsman.craft}
//                     </p>

//                     <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
//                         <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1">
//                             <MapPin className="size-4" />
//                             {craftsman.location}
//                         </span>
//                         <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1">
//                             <Star className="size-4 text-amber-500" />
//                             {craftsman.rating}
//                         </span>
//                         <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1">
//                             <Clock3 className="size-4" />
//                             يرد عادة خلال 24 ساعة
//                         </span>
//                     </div>

//                     <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
//                         {craftsman.bio}
//                     </p>

//                     <div className="mt-6">
//                         <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700">
//                             طلب خدمة
//                         </button>
//                     </div>
//                 </div>
//             </section>
//         </>
//     );
// }

// FrontCraftsmenShowPage.layout = (page: ReactNode) => (
//     <GuestLayout>{page}</GuestLayout>
// );

// export default FrontCraftsmenShowPage;





// حرفة - صفحة عرض المتجر (Store Profile) v1.0

import { Head, Link, usePage } from "@inertiajs/react";
import { motion } from "framer-motion";
import {
    MapPin, Star, Phone, Mail, Globe, Users, Briefcase, ShoppingBag,
    ChevronRight, Calendar, Clock, CheckCircle, ShieldCheck, Share2,
    Heart, MessageCircle, AlertCircle, Facebook, Twitter, Instagram,
    Truck, Gem, FlaskConical, Shirt, Hammer
} from "lucide-react";
import { useState } from "react";
import GuestLayout from "@/layouts/guest-layout";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// ------------------------
// الأنواع
// ------------------------
interface Product {
    id: number;
    title: string;
    price: number;
    image: string;
    category: string;
    rating: number;
    reviews: number;
    isAvailable: boolean;
}

interface Service {
    id: number;
    title: string;
    description: string;
    price: number;
    priceType: 'fixed' | 'hourly' | 'negotiable';
    duration: string;
}

interface Review {
    id: number;
    user: string;
    avatar?: string;
    rating: number;
    comment: string;
    date: string;
    reply?: string;
}

interface CraftsmanStore {
    id: number;
    name: string;
    storeName: string;
    logo: string;
    coverImage: string;
    location: string;
    description: string;
    foundedYear: number;
    phone?: string;
    email?: string;
    website?: string;
    social: { facebook?: string; instagram?: string; twitter?: string };
    isVerified: boolean;
    rating: number;
    reviewsCount: number;
    productsCount: number;
    servicesCount: number;
    totalSales: number;
    specialties: string[];
    products: Product[];
    services: Service[];
    reviews: Review[];
}

// ------------------------
// بيانات وهمية (يمكن استبدالها من Props)
// ------------------------
const mockStore: CraftsmanStore = {
    id: 1,
    name: "أبو علي الصائغ",
    storeName: "روائع العقيق",
    logo: "https://img.logoipsum.com/243.svg",
    coverImage: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=1200&auto=format&fit=crop",
    location: "صنعاء القديمة، اليمن",
    description: "متخصص في صناعة الفضة اليمنية والعقيق منذ أكثر من 25 عاماً. نقدم تصاميم فريدة تجمع بين الأصالة والحداثة. جميع منتجاتنا مصنوعة يدوياً بخامات عالية الجودة. نفخر بخدمة عملائنا داخل اليمن وخارجها.",
    foundedYear: 1998,
    phone: "+967 777 123 456",
    email: "info@roaael.com",
    website: "https://roaael.com",
    social: {
        facebook: "https://facebook.com/roaael",
        instagram: "https://instagram.com/roaael",
        twitter: "https://twitter.com/roaael"
    },
    isVerified: true,
    rating: 4.9,
    reviewsCount: 158,
    productsCount: 42,
    servicesCount: 8,
    totalSales: 1250,
    specialties: ["فضة", "عقيق", "هدايا تراثية", "نقش يدوي"],
    products: [
        { id: 1, title: "جنبية فضية مطعمة بالعقيق", price: 225000, image: "https://placehold.co/400x300/e8d5b5/5a4a2e?text=جنبية", category: "فضة", rating: 4.9, reviews: 45, isAvailable: true },
        { id: 2, title: "قلادة فضية بعقيق أحمر", price: 85000, image: "https://placehold.co/400x300/e8d5b5/5a4a2e?text=قلادة", category: "فضة", rating: 4.8, reviews: 32, isAvailable: true },
        { id: 3, title: "خاتم عقيق أصفر", price: 35000, image: "https://placehold.co/400x300/e8d5b5/5a4a2e?text=خاتم", category: "عقيق", rating: 4.9, reviews: 28, isAvailable: true },
    ],
    services: [
        { id: 1, title: "تصميم قطعة مخصصة", description: "نصمم لك قطعة فريدة حسب رغبتك", price: 50000, priceType: "fixed", duration: "7-10 أيام" },
        { id: 2, title: "صيانة وتلميع", description: "تنظيف وتلميع الفضة والمجوهرات", price: 15000, priceType: "fixed", duration: "2-3 أيام" },
        { id: 3, title: "استشارة تصاميم", description: "جلسة استشارية لاختيار التصميم المناسب", price: 25000, priceType: "hourly", duration: "ساعة" },
    ],
    reviews: [
        { id: 1, user: "أحمد الحميري", avatar: "", rating: 5, comment: "جنبية رائعة الجودة، التصميم دقيق والتسليم كان قبل الموعد. شكراً", date: "2024-03-15", reply: "شكراً لك على ثقتك، نتمنى أن نكون عند حسن ظنك" },
        { id: 2, user: "فاطمة العنسي", avatar: "", rating: 4, comment: "القلادة جميلة لكن سعر التوصيل كان مرتفعاً بعض الشيء", date: "2024-02-20", reply: "نعتذر عن ارتفاع تكلفة الشحن، نعمل على تحسين الخدمة" },
        { id: 3, user: "يوسف المخلافي", avatar: "", rating: 5, comment: "أفضل صائغ في صنعاء، تعامل راقي وجودة لا تضاهى", date: "2024-01-10", reply: "" }
    ]
};

// ------------------------
// المكونات الفرعية
// ------------------------
const VerificationBadge = () => (
    <TooltipProvider delayDuration={100}>
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-xs">
                    <ShieldCheck size={14} /> موثق
                </div>
            </TooltipTrigger>
            <TooltipContent><p>حرفي موثق من منصة حرفة</p></TooltipContent>
        </Tooltip>
    </TooltipProvider>
);

const StatsCard = ({ icon, value, label }: { icon: ReactNode, value: string | number, label: string }) => (
    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="p-2 bg-white rounded-full shadow-sm">{icon}</div>
        <div>
            <div className="text-xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
        </div>
    </div>
);

const ProductCard = ({ product }: { product: Product }) => (
    <Link href={`/product/${product.id}`} className="block group">
        <Card className="overflow-hidden transition-all hover:shadow-md hover:-translate-y-1">
            <div className="aspect-square overflow-hidden bg-gray-100">
                <img src={product.image} alt={product.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
            </div>
            <div className="p-4">
                <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-gray-800 line-clamp-1">{product.title}</h3>
                    <Badge variant="secondary" className="text-xs">{product.category}</Badge>
                </div>
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-amber-700 font-bold">{product.price.toLocaleString()} ريال</span>
                    <div className="flex items-center gap-1 text-sm">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                        <span>{product.rating}</span>
                        <span className="text-gray-400 text-xs">({product.reviews})</span>
                    </div>
                </div>
                <Button variant="outline" size="sm" className="w-full mt-3">تفاصيل المنتج</Button>
            </div>
        </Card>
    </Link>
);

const ServiceCard = ({ service }: { service: Service }) => (
    <Card className="p-4 transition-all hover:shadow-md">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-semibold text-gray-800">{service.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{service.description}</p>
                <div className="flex gap-3 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Clock size={12} /> {service.duration}</span>
                    <span className="flex items-center gap-1">
                        {service.priceType === 'fixed' ? 'سعر ثابت' : service.priceType === 'hourly' ? 'ساعة' : 'تفاوض'}
                    </span>
                </div>
            </div>
            <div className="text-left">
                <span className="text-amber-700 font-bold">{service.price.toLocaleString()} ريال</span>
                {service.priceType === 'hourly' && <span className="text-xs text-gray-400">/ساعة</span>}
            </div>
        </div>
        <Button variant="outline" size="sm" className="w-full mt-3">طلب الخدمة</Button>
    </Card>
);

const ReviewCard = ({ review }: { review: Review }) => (
    <div className="border-b border-gray-100 pb-4 mb-4 last:border-0">
        <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                    <AvatarFallback>{review.user.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <span className="font-medium text-gray-800">{review.user}</span>
                    <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} size={12} className={i < review.rating ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
                        ))}
                    </div>
                </div>
            </div>
            <span className="text-xs text-gray-400">{new Date(review.date).toLocaleDateString('ar')}</span>
        </div>
        <p className="text-sm text-gray-600 mt-2">{review.comment}</p>
        {review.reply && (
            <div className="mt-2 mr-6 p-3 bg-gray-50 rounded-lg">
                <span className="text-xs font-medium text-gray-500">رد الحرفي:</span>
                <p className="text-sm text-gray-600 mt-1">{review.reply}</p>
            </div>
        )}
    </div>
);

// ------------------------
// الصفحة الرئيسية
// ------------------------
export default function CraftsmanShowPage() {
    // في الحقيقة ستأخذ البيانات من usePage().props
    const store = mockStore;
    const [activeTab, setActiveTab] = useState("products");

    return (
        <GuestLayout>
            <Head title={`${store.storeName} | حرفة`} />

            {/* Hero Section - Cover + Logo + Info */}
            <div className="relative">
                {/* Cover Image */}
                <div className="h-48 md:h-64 w-full overflow-hidden bg-gradient-to-r from-amber-500 to-orange-600">
                    <img src={store.coverImage} alt={store.storeName} className="w-full h-full object-cover" />
                </div>

                {/* Profile Info */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="relative -mt-16 sm:-mt-20 flex flex-col sm:flex-row items-center sm:items-end gap-4 pb-6">
                        <Avatar className="h-32 w-32 border-4 border-white shadow-lg bg-white">
                            <AvatarImage src={store.logo} alt={store.storeName} />
                            <AvatarFallback className="text-4xl">{store.storeName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="text-center sm:text-right flex-1">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{store.storeName}</h1>
                                {store.isVerified && <VerificationBadge />}
                            </div>
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-2 text-sm text-gray-500">
                                <span className="flex items-center gap-1"><MapPin size={14} /> {store.location}</span>
                                <span className="flex items-center gap-1"><Calendar size={14} /> منذ {store.foundedYear}</span>
                                <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> {store.rating} ({store.reviewsCount} تقييم)</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm"><Heart size={16} /> متابعة</Button>
                            <Button size="sm" className="bg-amber-700 hover:bg-amber-800"><MessageCircle size={16} /> تواصل</Button>
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                    <StatsCard icon={<ShoppingBag size={20} className="text-amber-600" />} value={store.productsCount} label="منتج" />
                    <StatsCard icon={<Briefcase size={20} className="text-amber-600" />} value={store.servicesCount} label="خدمة" />
                    <StatsCard icon={<Users size={20} className="text-amber-600" />} value={store.totalSales.toLocaleString()} label="مبيعات" />
                    <StatsCard icon={<Star size={20} className="text-amber-600" />} value={store.rating.toFixed(1)} label="التقييم" />
                </div>

                {/* Description & Contact */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    <Card className="lg:col-span-2 p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-3">نبذة عن المتجر</h2>
                        <p className="text-gray-600 leading-relaxed">{store.description}</p>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {store.specialties.map((spec, idx) => (
                                <Badge key={idx} variant="secondary">{spec}</Badge>
                            ))}
                        </div>
                    </Card>
                    <Card className="p-6">
                        <h3 className="font-semibold text-gray-900 mb-3">معلومات الاتصال</h3>
                        <div className="space-y-3 text-sm">
                            {store.phone && <div className="flex items-center gap-2"><Phone size={16} className="text-gray-400" /> <span>{store.phone}</span></div>}
                            {store.email && <div className="flex items-center gap-2"><Mail size={16} className="text-gray-400" /> <span>{store.email}</span></div>}
                            {store.website && <div className="flex items-center gap-2"><Globe size={16} className="text-gray-400" /> <a href={store.website} target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:underline">{store.website}</a></div>}
                        </div>
                        <Separator className="my-4" />
                        <div className="flex gap-3">
                            {store.social.facebook && <a href={store.social.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={20} className="text-gray-500 hover:text-amber-600" /></a>}
                            {store.social.instagram && <a href={store.social.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={20} className="text-gray-500 hover:text-amber-600" /></a>}
                            {store.social.twitter && <a href={store.social.twitter} target="_blank" rel="noopener noreferrer"><Twitter size={20} className="text-gray-500 hover:text-amber-600" /></a>}
                        </div>
                    </Card>
                </div>

                {/* Tabs (Products / Services / Reviews) */}
                <Tabs defaultValue="products" value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-8">
                        <TabsTrigger value="products">المنتجات ({store.productsCount})</TabsTrigger>
                        <TabsTrigger value="services">الخدمات ({store.servicesCount})</TabsTrigger>
                        <TabsTrigger value="reviews">التقييمات ({store.reviewsCount})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="products">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {store.products.map(product => <ProductCard key={product.id} product={product} />)}
                        </div>
                    </TabsContent>
                    <TabsContent value="services">
                        <div className="space-y-4">
                            {store.services.map(service => <ServiceCard key={service.id} service={service} />)}
                        </div>
                    </TabsContent>
                    <TabsContent value="reviews">
                        <div className="max-w-2xl">
                            {store.reviews.map(review => <ReviewCard key={review.id} review={review} />)}
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

        </GuestLayout>
    );
}

CraftsmanShowPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;
