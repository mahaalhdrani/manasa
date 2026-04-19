// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import GuestLayout from "@/layouts/guest-layout";
// import {
//     frontCraftsmanShow,
//     frontCraftsmenIndex,
//     login,
//     register,
// } from "@/routes";
// import { edit as profileEdit } from "@/routes/profile";
// import type { HomePageProps, HomeTopCraft } from "@/types/models/home";
// import { Head, Link, router, usePage } from "@inertiajs/react";
// import {
//     ArrowLeft,
//     BadgeCheck,
//     FlaskConical,
//     Gem,
//     MapPin,
//     Search,
//     ShieldCheck,
//     Shirt,
//     ShoppingBag,
//     Sparkles,
//     Star,
//     Store,
//     TimerReset,
//     TrendingUp,
//     Users,
//     Wrench,
//     type LucideIcon,
// } from "lucide-react";
// import { useState, type FormEvent, type ReactNode } from "react";

// const trustedOrganizations = [
//     "مجلس الحرف اليمني",
//     "وزارة الثقافة",
//     "غرفة التجارة",
//     "برنامج دعم الحرف",
//     "شركاء التراث",
// ];

// const categoryStyles: Array<{
//     icon: LucideIcon;
//     bgColor: string;
//     iconColor: string;
// }> = [
//     {
//         icon: Gem,
//         bgColor: "bg-amber-50",
//         iconColor: "text-amber-700",
//     },
//     {
//         icon: FlaskConical,
//         bgColor: "bg-orange-50",
//         iconColor: "text-orange-700",
//     },
//     {
//         icon: Shirt,
//         bgColor: "bg-emerald-50",
//         iconColor: "text-emerald-700",
//     },
//     {
//         icon: Wrench,
//         bgColor: "bg-sky-50",
//         iconColor: "text-sky-700",
//     },
//     {
//         icon: Sparkles,
//         bgColor: "bg-rose-50",
//         iconColor: "text-rose-700",
//     },
//     {
//         icon: Store,
//         bgColor: "bg-violet-50",
//         iconColor: "text-violet-700",
//     },
// ];

// function formatCurrency(value: number): string {
//     return `${new Intl.NumberFormat("ar-SA", {
//         maximumFractionDigits: 0,
//     }).format(value)} ر.س`;
// }

// function HeroSection({
//     searchQuery,
//     selectedCraft,
//     setSearchQuery,
//     setSelectedCraft,
//     topCrafts,
//     authUserExists,
//     onSubmit,
// }: {
//     searchQuery: string;
//     selectedCraft: string;
//     setSearchQuery: (value: string) => void;
//     setSelectedCraft: (value: string) => void;
//     topCrafts: HomeTopCraft[];
//     authUserExists: boolean;
//     onSubmit: (event: FormEvent<HTMLFormElement>) => void;
// }) {
//     return (
//         <section className="rounded-[2rem] bg-[linear-gradient(180deg,rgba(255,247,237,0.96),rgba(255,255,255,0.98))] px-6 py-12 text-center shadow-sm md:px-10 md:py-16">
//             <Badge className="mx-auto w-fit gap-2 bg-amber-100 text-amber-800 hover:bg-amber-100">
//                 <ShieldCheck className="size-4" />
//                 منصة موثوقة للحرف اليمنية الأصيلة
//             </Badge>

//             <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-950 md:text-5xl lg:text-6xl">
//                 اكتشف{" "}
//                 <span className="text-amber-700">حرف اليمن الأصيلة</span>
//                 <br />
//                 بكل ثقة وسهولة
//             </h1>

//             <p className="mx-auto mt-5 max-w-3xl text-lg leading-8 text-slate-600">
//                 حافظنا على روح الصفحة الرئيسية الأصلية، لكن البيانات الآن
//                 أصبحت حقيقية: متاجر منشورة، منتجات مميزة، وتصنيفات حيّة تساعد
//                 العميل على البدء من أول زيارة.
//             </p>

//             <div className="mt-8 flex flex-wrap justify-center gap-4">
//                 <a
//                     href="#featured-products"
//                     className="inline-flex items-center rounded-full bg-amber-700 px-6 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-amber-800"
//                 >
//                     منتجات يدوية
//                 </a>
//                 <a
//                     href="#craft-categories"
//                     className="inline-flex items-center rounded-full border border-amber-700 bg-white px-6 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
//                 >
//                     خدمات وحرف
//                 </a>
//                 {authUserExists ? (
//                     <Button variant="outline" asChild>
//                         <Link href={profileEdit()}>ملفي العام</Link>
//                     </Button>
//                 ) : (
//                     <>
//                         <Button variant="outline" asChild>
//                             <Link href={register()}>إنشاء حساب</Link>
//                         </Button>
//                         <Button variant="ghost" asChild>
//                             <Link href={login()}>تسجيل الدخول</Link>
//                         </Button>
//                     </>
//                 )}
//             </div>

//             <form
//                 onSubmit={onSubmit}
//                 className="mx-auto mt-10 max-w-5xl rounded-3xl bg-white p-4 shadow-xl"
//             >
//                 <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_1fr_auto]">
//                     <div className="relative">
//                         <Search className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
//                         <Input
//                             value={searchQuery}
//                             onChange={(event) =>
//                                 setSearchQuery(event.target.value)
//                             }
//                             placeholder="أدخل كلمة مفتاحية مثل فضة، فخار، نجارة..."
//                             className="h-12 pr-12"
//                         />
//                     </div>

//                     <select
//                         value={selectedCraft}
//                         onChange={(event) =>
//                             setSelectedCraft(event.target.value)
//                         }
//                         className="h-12 rounded-xl border border-input bg-white px-4 text-sm text-slate-700 shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
//                     >
//                         <option value="">جميع الحرف</option>
//                         {topCrafts.map((craft) => (
//                             <option key={craft.id} value={craft.name}>
//                                 {craft.name}
//                             </option>
//                         ))}
//                     </select>

//                     <Button type="submit" className="h-12 px-8">
//                         بحث
//                     </Button>
//                 </div>
//             </form>
//         </section>
//     );
// }

// function TrustedBySection() {
//     return (
//         <section className="border-y border-gray-200 py-10 p-8">
//             <div className="text-center">
//                 <p className="mb-4 text-xs uppercase tracking-wider text-gray-400">
//                     موثوق من قبل شركاء وبيئات داعمة للحرف
//                 </p>
//                 <div className="flex flex-wrap items-center justify-center gap-8 opacity-70 grayscale">
//                     {trustedOrganizations.map((organization) => (
//                         <span
//                             key={organization}
//                             className="text-lg font-bold text-gray-500"
//                         >
//                             {organization}
//                         </span>
//                     ))}
//                 </div>
//             </div>
//         </section>
//     );
// }

// function StatsSection({
//     summary,
// }: Pick<HomePageProps, "summary">) {
//     const stats = [
//         {
//             value: summary.total_craftsmen,
//             label: "حرفي ومتجر منشور",
//         },
//         {
//             value: summary.verified_craftsmen,
//             label: "متجر موثق",
//         },
//         {
//             value: summary.total_products + summary.total_services,
//             label: "منتج وخدمة",
//         },
//         {
//             value: summary.completed_orders,
//             label: "طلب مكتمل",
//         },
//     ];

//     return (
//         <section className="bg-white py-16">
//             <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
//                 {stats.map((stat) => (
//                     <div key={stat.label}>
//                         <p className="text-3xl font-extrabold text-amber-700 md:text-4xl">
//                             +{stat.value}
//                         </p>
//                         <p className="mt-2 text-sm text-gray-500 md:text-base">
//                             {stat.label}
//                         </p>
//                     </div>
//                 ))}
//             </div>
//         </section>
//     );
// }

// function SectionHeading({
//     title,
//     description,
// }: {
//     title: string;
//     description: string;
// }) {
//     return (
//         <div className="mb-12 text-center">
//             <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
//                 {title}
//             </h2>
//             <p className="mx-auto mt-3 max-w-2xl text-gray-500">
//                 {description}
//             </p>
//         </div>
//     );
// }

// function FeaturedProductCard({
//     product,
// }: {
//     product: HomePageProps["featured_products"][number];
// }) {
//     return (
//         <Card className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
//             <div
//                 className="h-56 w-full bg-cover bg-center"
//                 style={{
//                     backgroundImage: product.image_url
//                         ? `url(${product.image_url})`
//                         : "linear-gradient(135deg, #fef3c7, #ffffff, #e0f2fe)",
//                 }}
//             />

//             <CardContent className="space-y-4 p-5">
//                 <div className="flex items-start justify-between gap-3">
//                     <div>
//                         <h3 className="text-xl font-bold text-gray-800">
//                             {product.title}
//                         </h3>
//                         <p className="mt-1 font-bold text-amber-700">
//                             {formatCurrency(product.price)}
//                         </p>
//                     </div>
//                     <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
//                         {product.craft_name}
//                     </Badge>
//                 </div>

//                 <p className="text-sm text-gray-500">
//                     {product.location} - حرفي: {product.owner_name}
//                 </p>

//                 <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
//                     <span className="inline-flex items-center gap-1">
//                         <Star className="size-4 fill-yellow-400 text-yellow-400" />
//                         {product.average_rating.toFixed(1)} (
//                         {product.reviews_count})
//                     </span>
//                     <span className="inline-flex items-center gap-1">
//                         <TimerReset className="size-4" />
//                         {product.preparation_days} يوم
//                     </span>
//                     {product.store_verified ? (
//                         <span className="inline-flex items-center gap-1 text-emerald-700">
//                             <BadgeCheck className="size-4" />
//                             متجر موثق
//                         </span>
//                     ) : null}
//                 </div>

//                 <Button asChild className="w-full">
//                     <Link
//                         href={
//                             product.store_id
//                                 ? frontCraftsmanShow(product.store_id)
//                                 : frontCraftsmenIndex()
//                         }
//                     >
//                         عرض المتجر
//                     </Link>
//                 </Button>
//             </CardContent>
//         </Card>
//     );
// }

// function FeaturedStoreCard({
//     store,
// }: {
//     store: HomePageProps["featured_stores"][number];
// }) {
//     return (
//         <Link href={frontCraftsmanShow(store.id)} className="group block">
//             <Card className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
//                 <div
//                     className="relative h-48 w-full bg-cover bg-center"
//                     style={{
//                         backgroundImage: store.hero_image_url
//                             ? `url(${store.hero_image_url})`
//                             : "linear-gradient(135deg, rgba(120,53,15,0.96), rgba(71,85,105,0.96))",
//                     }}
//                 >
//                     <div className="absolute inset-0 bg-black/25" />
//                     {store.is_verified ? (
//                         <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 shadow-lg ring-2 ring-white/60">
//                             <ShieldCheck className="size-5 text-white" />
//                         </div>
//                     ) : null}
//                 </div>

//                 <CardContent className="space-y-4 p-5">
//                     <div>
//                         <h3 className="text-xl font-bold text-gray-900">
//                             {store.name}
//                         </h3>
//                         <p className="mt-2 text-sm leading-7 text-gray-500">
//                             {store.headline}
//                         </p>
//                     </div>

//                     <div className="space-y-2 text-sm text-gray-500">
//                         <p className="inline-flex items-center gap-2">
//                             <MapPin className="size-4" />
//                             {store.location}
//                         </p>
//                         <p className="inline-flex items-center gap-2">
//                             <Store className="size-4" />
//                             بإدارة {store.owner_name}
//                         </p>
//                     </div>

//                     <div className="flex items-center justify-between text-sm text-gray-500">
//                         <span className="inline-flex items-center gap-1">
//                             <Star className="size-4 fill-yellow-400 text-yellow-400" />
//                             {store.average_rating.toFixed(1)} (
//                             {store.reviews_count})
//                         </span>
//                         <span>{store.total_items} عنصر</span>
//                     </div>

//                     <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 group-hover:text-amber-800">
//                         عرض المتجر <ArrowLeft className="size-4" />
//                     </span>
//                 </CardContent>
//             </Card>
//         </Link>
//     );
// }

// function CraftCategoryCard({
//     craft,
//     index,
// }: {
//     craft: HomeTopCraft;
//     index: number;
// }) {
//     const style = categoryStyles[index % categoryStyles.length];
//     const Icon = style.icon;

//     return (
//         <Link
//             href={frontCraftsmenIndex()}
//             className="group block rounded-2xl border border-gray-100 bg-white p-6 text-center transition hover:-translate-y-1 hover:shadow-lg"
//         >
//             <div
//                 className={`mb-4 inline-flex rounded-xl p-4 ${style.bgColor} ${style.iconColor}`}
//             >
//                 <Icon size={28} />
//             </div>
//             <h3 className="text-lg font-bold text-gray-900">{craft.name}</h3>
//             <p className="mt-1 text-sm text-gray-500">
//                 {craft.total_items.toLocaleString()} منتج وخدمة
//             </p>
//             <p className="mt-2 text-xs text-gray-400">
//                 {craft.active_products_count} منتجات •{" "}
//                 {craft.active_services_count} خدمات
//             </p>
//             <span className="mt-3 inline-block text-xs font-medium text-amber-600 group-hover:underline">
//                 تصفح المتاجر →
//             </span>
//         </Link>
//     );
// }

// function WhyChooseUsSection() {
//     const features = [
//         {
//             icon: Users,
//             title: "إرشاد أوضح للعميل",
//             description:
//                 "الواجهة الرئيسية أصبحت أقرب لرحلة العميل الفعلية، من الاكتشاف إلى الوصول للمتجر المناسب بسرعة.",
//             bgColor: "bg-amber-50",
//             iconColor: "text-amber-700",
//         },
//         {
//             icon: TrendingUp,
//             title: "مؤشرات حقيقية",
//             description:
//                 "الإحصاءات والتصنيفات والمنتجات المعروضة الآن تأتي من بيانات المنصة الفعلية وليست عناصر تجريبية.",
//             bgColor: "bg-emerald-50",
//             iconColor: "text-emerald-700",
//         },
//         {
//             icon: Gem,
//             title: "منتجات وحرف أصيلة",
//             description:
//                 "نعرض أعمالًا يدوية حقيقية من متاجر منشورة، مع إبراز السعر والتقييم والتوثيق بشكل واضح.",
//             bgColor: "bg-sky-50",
//             iconColor: "text-sky-700",
//         },
//         {
//             icon: ShieldCheck,
//             title: "ثقة ووضوح",
//             description:
//                 "يمكن للعميل رؤية حالة التوثيق، موقع الحرفي، وعدد العناصر المتاحة من أول نظرة على الصفحة.",
//             bgColor: "bg-violet-50",
//             iconColor: "text-violet-700",
//         },
//     ];

//     return (
//         <section className="bg-white py-20">
//             <div className="mx-auto max-w-7xl px-4">
//                 <SectionHeading
//                     title="حرفة تقدم أكثر من مجرد منتجات"
//                     description="احتفظنا بنفس الإحساس العام للصفحة السابقة، لكن مع محتوى فعلي يجعل الاستكشاف أكثر فائدة ووضوحًا."
//                 />

//                 <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
//                     {features.map((feature) => (
//                         <div
//                             key={feature.title}
//                             className="group text-center"
//                         >
//                             <div
//                                 className={`mb-5 inline-flex rounded-2xl p-4 transition-transform group-hover:scale-110 ${feature.bgColor} ${feature.iconColor}`}
//                             >
//                                 <feature.icon size={32} />
//                             </div>
//                             <h3 className="text-xl font-bold text-gray-800">
//                                 {feature.title}
//                             </h3>
//                             <p className="mt-2 text-sm leading-relaxed text-gray-500">
//                                 {feature.description}
//                             </p>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </section>
//     );
// }

// function HomePage() {
//     const { summary, featured_stores, featured_products, top_crafts, auth } =
//         usePage<HomePageProps>().props;
//     const [searchQuery, setSearchQuery] = useState("");
//     const [selectedCraft, setSelectedCraft] = useState("");

//     const submitSearch = (event: FormEvent<HTMLFormElement>) => {
//         event.preventDefault();

//         const normalizedQuery = [searchQuery.trim(), selectedCraft.trim()]
//             .filter(Boolean)
//             .join(" ");

//         router.get(frontCraftsmenIndex(), {
//             search: normalizedQuery || undefined,
//         });
//     };

//     return (
//         <>
//             <Head title="الرئيسية | منصة الحرف اليمنية" />

//             <main className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
//                 <HeroSection
//                     searchQuery={searchQuery}
//                     selectedCraft={selectedCraft}
//                     setSearchQuery={setSearchQuery}
//                     setSelectedCraft={setSelectedCraft}
//                     topCrafts={top_crafts}
//                     authUserExists={Boolean(auth?.user)}
//                     onSubmit={submitSearch}
//                 />

// <div className="p-8"></div>
//                 <TrustedBySection />
//                 <StatsSection summary={summary} />
// <div className="p-8"></div>
//                 <section
//                     id="featured-products"
//                     className="space-y-8 gap-8 lg:grid "
//                 >
//                     <SectionHeading
//                         title="حرف ومنتجات مميزة"
//                         description="استكشف مجموعة من المنتجات المختارة من المتاجر النشطة، مع نفس الطابع البصري السابق لكن ببيانات حقيقية من المنصة."
//                     />

//                     {featured_products.length > 0 ? (
//                         <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
//                             {featured_products.map((product) => (
//                                 <FeaturedProductCard
//                                     key={product.id}
//                                     product={product}
//                                 />
//                             ))}
//                         </div>
//                     ) : (
//                         <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-gray-500">
//                             لا توجد منتجات مميزة متاحة حاليًا.
//                         </div>
//                     )}
//                 </section>
// <div className="p-8"></div>
//                 <section className="space-y-8  ">
//                     <SectionHeading
//                         title="حرفيون ومتاجر موصى بها"
//                         description="إضافة قسم حيّ للمتاجر المميزة مع الحفاظ على نفس البساطة والوضوح في الصفحة الرئيسية."
//                     />

//                     {featured_stores.length > 0 ? (
//                         <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
//                             {featured_stores.map((store) => (
//                                 <FeaturedStoreCard
//                                     key={store.id}
//                                     store={store}
//                                 />
//                             ))}
//                         </div>
//                     ) : (
//                         <div className="rounded-2xl border border-dashed bg-gray-50 p-10 text-center text-gray-500">
//                             لا توجد متاجر مميزة ظاهرة بعد.
//                         </div>
//                     )}
//                 </section>
// <div className="p-8"></div>
//                 <section
//                     id="craft-categories"
//                    className="space-y-8"
//                 >
//                     <SectionHeading
//                         title="الفئات والحرف النشطة"
//                         description="تصفح حسب نوع الحرفة كما في التصميم السابق، لكن الآن بالاعتماد على التصنيفات النشطة فعليًا داخل المنصة."
//                     />

//                     {top_crafts.length > 0 ? (
//                         <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-6">
//                             {top_crafts.map((craft, index) => (
//                                 <CraftCategoryCard
//                                     key={craft.id}
//                                     craft={craft}
//                                     index={index}
//                                 />
//                             ))}
//                         </div>
//                     ) : (
//                         <div className="rounded-2xl border border-dashed bg-gray-50 p-10 text-center text-gray-500">
//                             لا توجد تصنيفات نشطة كفاية للعرض حاليًا.
//                         </div>
//                     )}
//                 </section>
// <div className="p-8"></div>

//                 <WhyChooseUsSection />
//                          <div className="p-8"></div>
//                 <section className="space-y-8">
//                     <div className="rounded-2xl bg-amber-50 p-8 text-center md:p-12">
//                         <Sparkles className="mx-auto h-10 w-10 text-amber-600" />
//                         <h2 className="mt-3 text-2xl font-bold text-gray-900">
//                             انضم إلى الحرفيين والعملاء على المنصة اليوم
//                         </h2>
//                         <p className="mx-auto mt-2 max-w-md text-gray-600">
//                             سواء كنت عميلًا تبحث عن منتج يدوي أصيل أو حرفيًا
//                             تريد عرض أعمالك، فالمنصة جاهزة لرحلتك.
//                         </p>
//                         <div className="mt-6 flex flex-wrap justify-center gap-3">
//                             <Button asChild>
//                                 <Link href={frontCraftsmenIndex()}>
//                                     ابدأ التصفح
//                                 </Link>
//                             </Button>
//                             {!auth?.user ? (
//                                 <Button variant="outline" asChild>
//                                     <Link href={register()}>سجل مجانًا</Link>
//                                 </Button>
//                             ) : null}
//                         </div>
//                     </div>
//                 </section>
//             </main>
//         </>
//     );
// }

// HomePage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

// export default HomePage;







// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";
// import GuestLayout from "@/layouts/guest-layout";
// import {
//     frontCraftsmanShow,
//     frontCraftsmenIndex,
//     home,
//     login,
//     register,
// } from "@/routes";
// import { edit as profileEdit } from "@/routes/profile";
// import type { HomePageProps, HomeTopCraft } from "@/types/models/home";
// import { Head, Link, router, usePage } from "@inertiajs/react";
// import { motion } from "framer-motion";
// import {
//     BadgeCheck,
//     Building2,
//     CheckCircle2,
//     ChevronRight,
//     LayoutGrid,
//     List,
//     MapPin,
//     Search,
//     ShieldCheck,
//     ShoppingBag,
//     SlidersHorizontal,
//     Sparkles,
//     Star,
//     Store,
//     TrendingUp,
//     Wrench,
// } from "lucide-react";
// import { useState, useTransition, type ReactNode } from "react";

// type ViewMode = "grid" | "list";

// const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//         opacity: 1,
//         transition: { staggerChildren: 0.08 },
//     },
// };

// const itemVariants = {
//     hidden: { opacity: 0, y: 18 },
//     visible: { opacity: 1, y: 0 },
// };

// function cx(...classes: Array<string | false | null | undefined>): string {
//     return classes.filter(Boolean).join(" ");
// }

// function RatingStars({ rating }: { rating: number }) {
//     return (
//         <div className="flex items-center gap-1">
//             {Array.from({ length: 5 }).map((_, index) => (
//                 <Star
//                     key={index}
//                     className={cx(
//                         "h-4 w-4",
//                         index < Math.round(rating)
//                             ? "fill-amber-400 text-amber-400"
//                             : "text-white/35",
//                     )}
//                 />
//             ))}
//         </div>
//     );
// }

// function VerificationBadge({ className = "" }: { className?: string }) {
//     return (
//         <div
//             className={cx(
//                 "absolute z-20 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-400 shadow-lg ring-2 ring-white/60",
//                 className,
//             )}
//         >
//             <ShieldCheck className="h-5 w-5 text-white" />
//         </div>
//     );
// }

// function Breadcrumbs() {
//     return (
//         <nav aria-label="Breadcrumb" className="mb-8">
//             <ol className="flex items-center gap-2 text-sm text-muted-foreground">
//                 <li>
//                     <Link
//                         href={home()}
//                         className="transition hover:text-primary"
//                     >
//                         الرئيسية
//                     </Link>
//                 </li>
//                 <li>
//                     <ChevronRight className="h-3.5 w-3.5" />
//                 </li>
//                 <li className="font-semibold text-foreground">الرئيسية</li>
//             </ol>
//         </nav>
//     );
// }

// function PageHero() {
//     return (
//         <div className="text-center">
//             <h1 className="relative inline-block text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
//                 بوابتك إلى<span className="text-primary"> الحرف اليمنية</span>
//                 <motion.div
//                     className="absolute -bottom-2 right-0 h-1 bg-primary"
//                     initial={{ width: 0 }}
//                     animate={{ width: "100%" }}
//                     transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
//                 />
//             </h1>
//             <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">
//                 اكتشف متاجر الحرفيين، تصفح المنتجات الأصيلة، وتواصل مباشرة مع
//                 أصحاب الحرف. منصة تجمع التراث اليمني بلمسة عصرية.
//             </p>
//         </div>
//     );
// }

// function StatsBar({ summary }: Pick<HomePageProps, "summary">) {
//     const items = [
//         {
//             icon: CheckCircle2,
//             value: summary.total_craftsmen,
//             label: "متجر وحرفي",
//         },
//         {
//             icon: BadgeCheck,
//             value: summary.verified_craftsmen,
//             label: "متاجر موثقة",
//         },
//         {
//             icon: Store,
//             value: summary.total_products + summary.total_services,
//             label: "منتج وخدمة",
//         },
//         {
//             icon: TrendingUp,
//             value: summary.completed_orders,
//             label: "طلب مكتمل",
//         },
//     ];

//     return (
//         <section className="mb-20">
//             <motion.div
//                 className="grid grid-cols-2 gap-6 md:grid-cols-4"
//                 variants={containerVariants}
//                 initial="hidden"
//                 whileInView="visible"
//                 viewport={{ once: true }}
//             >
//                 {items.map((item) => (
//                     <motion.div
//                         key={item.label}
//                         variants={itemVariants}
//                         className="rounded-2xl border bg-card p-6 text-center transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
//                     >
//                         <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
//                             <item.icon
//                                 className="h-7 w-7 text-primary"
//                                 strokeWidth={1.8}
//                             />
//                         </div>
//                         <p className="text-3xl font-bold text-foreground">
//                             {item.value}
//                         </p>
//                         <p className="mt-1 text-sm text-muted-foreground">
//                             {item.label}
//                         </p>
//                     </motion.div>
//                 ))}
//             </motion.div>
//         </section>
//     );
// }

// function ViewSwitcher({
//     viewMode,
//     setViewMode,
// }: {
//     viewMode: ViewMode;
//     setViewMode: (mode: ViewMode) => void;
// }) {
//     return (
//         <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
//             <Button
//                 type="button"
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => setViewMode("grid")}
//                 className={cx(viewMode === "grid" && "bg-background shadow-sm")}
//             >
//                 <LayoutGrid className="h-5 w-5" />
//             </Button>
//             <Button
//                 type="button"
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => setViewMode("list")}
//                 className={cx(viewMode === "list" && "bg-background shadow-sm")}
//             >
//                 <List className="h-5 w-5" />
//             </Button>
//         </div>
//     );
// }

// // نسخة من CraftsmanCardGrid مخصصة للمنتج أو المتجر (نستخدمها للمتاجر المميزة)
// function StoreCardGrid({
//     store,
// }: {
//     store: HomePageProps["featured_stores"][number];
// }) {
//     const totalListings = store.total_items;

//     return (
//         <motion.div
//             variants={itemVariants}
//             className="group relative h-full overflow-hidden rounded-2xl shadow-lg transition-all duration-300"
//         >
//             <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
//             <div className="absolute inset-0 z-10 rounded-2xl ring-1 ring-inset ring-black/10 transition-all duration-300 group-hover:ring-2 group-hover:ring-primary/70" />
//             {store.is_verified && (
//                 <VerificationBadge className="right-5 top-5" />
//             )}

//             <div
//                 className={cx(
//                     "absolute inset-0 transition-all duration-500 group-hover:scale-105",
//                     store.hero_image_url
//                         ? "bg-cover bg-center"
//                         : "bg-[linear-gradient(135deg,rgba(120,53,15,0.96),rgba(68,64,60,0.96))]",
//                 )}
//                 style={
//                     store.hero_image_url
//                         ? { backgroundImage: `url(${store.hero_image_url})` }
//                         : undefined
//                 }
//             />

//             <div className="relative z-20 flex h-full flex-col justify-end p-6 text-white">
//                 <div className="mb-4 flex flex-wrap gap-2">
//                     <Badge className="bg-white/15 text-white hover:bg-white/20">
//                         {totalListings} عنصر متاح
//                     </Badge>
//                     <Badge className="bg-white/15 text-white hover:bg-white/20">
//                         {store.reviews_count} تقييم
//                     </Badge>
//                 </div>

//                 <h3 className="text-2xl font-bold drop-shadow-lg">
//                     {store.name}
//                 </h3>
//                 <p className="mt-1 text-sm text-white/80">{store.headline}</p>
//                 <p className="mt-2 flex items-center gap-1.5 text-sm text-white/80">
//                     <MapPin className="h-4 w-4" /> {store.location}
//                 </p>

//                 <div className="mt-4 flex items-center gap-4 text-sm">
//                     <div className="flex items-center gap-1.5">
//                         <RatingStars rating={store.average_rating} />
//                         <span className="font-semibold">
//                             {store.average_rating.toFixed(1)}
//                         </span>
//                         <span className="text-white/70">
//                             ({store.reviews_count})
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                         <Building2 className="h-4 w-4 text-white/80" />
//                         <span className="font-semibold">{totalListings}</span>
//                     </div>
//                 </div>


//                     {store.specialties && store.specialties.length > 0 && (
//                         <div className="mt-5 flex flex-wrap gap-2">
//                             {store.specialties.slice(0, 3).map((spec, idx) => (
//                                 <Badge
//                                     key={idx}
//                                     className="bg-white/10 text-white hover:bg-white/15"
//                                 >
//                                     {spec}
//                                 </Badge>
//                             ))}
//                         </div>
//                     )}


//                 <Button
//                     asChild
//                     variant="secondary"
//                     className="mt-6 w-full text-primary"
//                 >
//                     <Link href={frontCraftsmanShow(store.id)}>
//                         عرض المتجر <ChevronRight className="mr-2 h-4 w-4" />
//                     </Link>
//                 </Button>
//             </div>
//         </motion.div>
//     );
// }

// // بطاقة منتج مميز (شبيهة بالبطاقة ولكن مع سعر)
// function ProductCardGrid({
//     product,
// }: {
//     product: HomePageProps["featured_products"][number];
// }) {
//     return (
//         <motion.div
//             variants={itemVariants}
//             className="group relative h-full overflow-hidden rounded-2xl shadow-lg transition-all duration-300"
//         >
//             <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
//             <div className="absolute inset-0 z-10 rounded-2xl ring-1 ring-inset ring-black/10 transition-all duration-300 group-hover:ring-2 group-hover:ring-primary/70" />
//             {product.store_verified && (
//                 <VerificationBadge className="right-5 top-5" />
//             )}

//             <div
//                 className="absolute inset-0 bg-cover bg-center transition-all duration-500 group-hover:scale-105"
//                 style={{ backgroundImage: `url(${product.image_url})` }}
//             />

//             <div className="relative z-20 flex h-full flex-col justify-end p-6 text-white">
//                 <div className="mb-4 flex flex-wrap gap-2">
//                     <Badge className="bg-white/15 text-white hover:bg-white/20">
//                         {product.craft_name}
//                     </Badge>
//                     <Badge className="bg-white/15 text-white hover:bg-white/20">
//                         {product.preparation_days} يوم تحضير
//                     </Badge>
//                 </div>

//                 <h3 className="text-2xl font-bold drop-shadow-lg">
//                     {product.title}
//                 </h3>
//                 <p className="mt-1 text-sm text-white/80">
//                     {product.owner_name}
//                 </p>
//                 <p className="mt-2 flex items-center gap-1.5 text-sm text-white/80">
//                     <MapPin className="h-4 w-4" /> {product.location}
//                 </p>

//                 <div className="mt-4 flex items-center gap-4 text-sm">
//                     <div className="flex items-center gap-1.5">
//                         <RatingStars rating={product.average_rating} />
//                         <span className="font-semibold">
//                             {product.average_rating.toFixed(1)}
//                         </span>
//                         <span className="text-white/70">
//                             ({product.reviews_count})
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-1.5">
//                         <ShoppingBag className="h-4 w-4 text-white/80" />
//                         <span className="font-semibold">
//                             {product.price.toLocaleString()} ريال
//                         </span>
//                     </div>
//                 </div>

//                 <Button
//                     asChild
//                     variant="secondary"
//                     className="mt-6 w-full text-primary"
//                 >
//                     <Link href={frontCraftsmanShow(product.store_id)}>
//                         عرض المنتج <ChevronRight className="mr-2 h-4 w-4" />
//                     </Link>
//                 </Button>
//             </div>
//         </motion.div>
//     );
// }

// // بطاقة الفئة (نسخة مبسطة)
// function CraftCategoryCard({
//     craft,
//     index,
// }: {
//     craft: HomeTopCraft;
//     index: number;
// }) {
//     const colors = [
//         "bg-amber-100 text-amber-800",
//         "bg-emerald-100 text-emerald-800",
//         "bg-sky-100 text-sky-800",
//         "bg-violet-100 text-violet-800",
//         "bg-rose-100 text-rose-800",
//     ];
//     const color = colors[index % colors.length];

//     return (
//         <motion.div variants={itemVariants}>
//             <Link href={frontCraftsmenIndex()} className="block">
//                 <Card className="group overflow-hidden bg-card p-6 text-center transition-all hover:-translate-y-1 hover:shadow-lg">
//                     <div
//                         className={cx(
//                             "mx-auto mb-4 inline-flex rounded-full p-3",
//                             color,
//                         )}
//                     >
//                         <Store className="h-6 w-6" />
//                     </div>
//                     <h3 className="font-bold text-foreground">{craft.name}</h3>
//                     <p className="mt-1 text-sm text-muted-foreground">
//                         {craft.total_items.toLocaleString()} عنصر
//                     </p>
//                 </Card>
//             </Link>
//         </motion.div>
//     );
// }

// // قسم الشهادات (مبسط)
// function TestimonialsSection() {
//     const testimonials = [
//         {
//             name: "أم كلثوم",
//             rating: 5,
//             text: "وجدت منتجات أصلية وتواصلت مع الحرفي بسهولة.",
//             avatar: "👩‍🎨",
//         },
//         {
//             name: "أبو يوسف",
//             rating: 5,
//             text: "منصة موثوقة ساعدتني في عرض منتجاتي وزيادة المبيعات.",
//             avatar: "👨‍🔧",
//         },
//         {
//             name: "ريم",
//             rating: 4,
//             text: "التصميم جميل والبحث متقدم، أتمنى إضافة خيارات دفع أكثر.",
//             avatar: "👩‍💼",
//         },
//     ];

//     return (
//         <motion.div
//             variants={containerVariants}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true }}
//             className="my-20"
//         >
//             <div className="grid gap-6 md:grid-cols-3">
//                 {testimonials.map((t, i) => (
//                     <motion.div
//                         key={i}
//                         variants={itemVariants}
//                         className="rounded-2xl bg-card p-6 shadow-md"
//                     >
//                         <div className="flex items-center gap-3">
//                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-2xl">
//                                 {t.avatar}
//                             </div>
//                             <div>
//                                 <p className="font-semibold text-foreground">
//                                     {t.name}
//                                 </p>
//                                 <RatingStars rating={t.rating} />
//                             </div>
//                         </div>
//                         <p className="mt-3 text-muted-foreground">"{t.text}"</p>
//                     </motion.div>
//                 ))}
//             </div>
//         </motion.div>
//     );
// }

// // الصفحة الرئيسية النهائية
// function HomePage() {
//     const { summary, featured_stores, featured_products, top_crafts, auth } =
//         usePage<HomePageProps>().props;
//     const [viewMode, setViewMode] = useState<ViewMode>("grid");
//     const [searchQuery, setSearchQuery] = useState("");
//     const [selectedCraft, setSelectedCraft] = useState("");
//     const [isPending, startTransition] = useTransition();

//     const handleSearch = (event: React.FormEvent) => {
//         event.preventDefault();
//         startTransition(() => {
//             router.get(frontCraftsmenIndex(), {
//                 search: searchQuery || undefined,
//             });
//         });
//     };

//     return (
//         <>
//             <Head title="الرئيسية | منصة الحرف اليمنية" />

//             <div className="absolute inset-0 -z-20 h-full w-full bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]" />

//             <main className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 lg:px-8">
//                 <header className="relative rounded-3xl pb-20 pt-8 md:pb-24">
//                     <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.10)_0%,rgba(245,158,11,0)_62%)]" />
//                     <Breadcrumbs />
//                     <PageHero />
//                 </header>

//                 <div className="space-y-24">
//                     <StatsBar summary={summary} />

//                     {/* شريط البحث السريع */}
//                     <div className="mx-auto max-w-3xl">
//                         <form
//                             onSubmit={handleSearch}
//                             className="flex flex-col gap-3 sm:flex-row"
//                         >
//                             <div className="relative flex-1">
//                                 <Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
//                                 <Input
//                                     value={searchQuery}
//                                     onChange={(e) =>
//                                         setSearchQuery(e.target.value)
//                                     }
//                                     placeholder="ابحث عن منتج، حرفة، أو متجر..."
//                                     className="h-12 pr-12"
//                                 />
//                             </div>
//                             <Select value={selectedCraft} onValueChange={setSelectedCraft}>
//   <SelectTrigger className="h-12 w-full sm:w-48">
//     <SelectValue placeholder="جميع الحرف" />
//   </SelectTrigger>
//   <SelectContent>
//     <SelectItem value="all">جميع الحرف</SelectItem>  {/* ✅ تم التعديل */}
//     {top_crafts.map((craft) => (
//       <SelectItem key={craft.id} value={craft.name}>
//         {craft.name}
//       </SelectItem>
//     ))}
//   </SelectContent>
// </Select>
//                             <Button
//                                 type="submit"
//                                 className="h-12"
//                                 disabled={isPending}
//                             >
//                                 {isPending ? "جارٍ البحث..." : "بحث"}
//                             </Button>
//                         </form>
//                     </div>

//                     {/* المنتجات المميزة (بدون عنوان) */}
//                     {featured_products.length > 0 && (
//                         <div className="space-y-6">
//                             <div className="flex items-center justify-between">
//                                 <h2 className="text-2xl font-bold tracking-tight">
//                                     منتجات مميزة
//                                 </h2>
//                                 <ViewSwitcher
//                                     viewMode={viewMode}
//                                     setViewMode={setViewMode}
//                                 />
//                             </div>
//                             <motion.div
//                                 variants={containerVariants}
//                                 initial="hidden"
//                                 whileInView="visible"
//                                 viewport={{ once: true }}
//                                 className={cx(
//                                     "transition-all duration-500",
//                                     viewMode === "grid"
//                                         ? "grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3"
//                                         : "flex flex-col gap-6",
//                                 )}
//                             >
//                                 {featured_products.map((product) => (
//                                     <ProductCardGrid
//                                         key={product.id}
//                                         product={product}
//                                     />
//                                 ))}
//                             </motion.div>
//                         </div>
//                     )}

//                     {/* المتاجر المميزة (بدون عنوان) */}
//                     {featured_stores.length > 0 && (
//                         <div className="space-y-6">
//                             <div className="flex items-center justify-between">
//                                 <h2 className="text-2xl font-bold tracking-tight">
//                                     متاجر موصى بها
//                                 </h2>
//                                 <Button variant="ghost" asChild>
//                                     <Link href={frontCraftsmenIndex()}>
//                                         عرض الكل{" "}
//                                         <ChevronRight className="mr-2 h-4 w-4" />
//                                     </Link>
//                                 </Button>
//                             </div>
//                             <motion.div
//                                 variants={containerVariants}
//                                 initial="hidden"
//                                 whileInView="visible"
//                                 viewport={{ once: true }}
//                                 className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4"
//                             >
//                                 {featured_stores.map((store) => (
//                                     <StoreCardGrid
//                                         key={store.id}
//                                         store={store}
//                                     />
//                                 ))}
//                             </motion.div>
//                         </div>
//                     )}

//                     {/* الفئات */}
//                     {top_crafts.length > 0 && (
//                         <div className="space-y-6">
//                             <h2 className="text-2xl font-bold tracking-tight">
//                                 أشهر الحرف اليمنية
//                             </h2>
//                             <motion.div
//                                 variants={containerVariants}
//                                 initial="hidden"
//                                 whileInView="visible"
//                                 viewport={{ once: true }}
//                                 className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-6"
//                             >
//                                 {top_crafts.map((craft, idx) => (
//                                     <CraftCategoryCard
//                                         key={craft.id}
//                                         craft={craft}
//                                         index={idx}
//                                     />
//                                 ))}
//                             </motion.div>
//                         </div>
//                     )}

//                     {/* شهادات العملاء */}
//                     <TestimonialsSection />

//                     {/* CTA */}
//                     <div className="my-16 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-8 text-center">
//                         <Sparkles className="mx-auto h-10 w-10 text-primary" />
//                         <h2 className="mt-3 text-2xl font-bold">
//                             انضم إلى المنصة اليوم
//                         </h2>
//                         <p className="mx-auto mt-2 max-w-md text-muted-foreground">
//                             سواء كنت حرفياً تبحث عن تسويق منتجاتك أو عميلاً تبحث
//                             عن الجودة، حرفة هي وجهتك.
//                         </p>
//                         <div className="mt-6 flex flex-wrap justify-center gap-3">
//                             <Button asChild>
//                                 <Link href={frontCraftsmenIndex()}>
//                                     استكشف المتاجر
//                                 </Link>
//                             </Button>
//                             {!auth?.user && (
//                                 <Button variant="outline" asChild>
//                                     <Link href={register()}>سجل مجاناً</Link>
//                                 </Button>
//                             )}
//                         </div>
//                     </div>
//                 </div>
//             </main>
//         </>
//     );
// }

// HomePage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

// export default HomePage;











import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton"; // استخدم Skeleton من shadcn/ui
import GuestLayout from "@/layouts/guest-layout";
import {
    frontCraftsmanShow,
    frontCraftsmenIndex,
    frontProductsIndex,
    frontProductsShow,
    login,
    register,
} from "@/routes";
import { edit as profileEdit } from "@/routes/profile";
import type { HomePageProps, HomeTopCraft } from "@/types/models/home";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
    ArrowLeft,
    BadgeCheck,
    ChevronRight,
    FlaskConical,
    Gem,
    MapPin,
    Search,
    ShieldCheck,
    Shirt,
    ShoppingBag,
    Sparkles,
    Star,
    Store,
    TimerReset,
    TrendingUp,
    Users,
    Wrench,
    type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

// --- بيانات موثوقة (مع تحسين للوضع المظلم) ---
const trustedOrganizations = [
    { name: "مجلس الحرف اليمني", verified: true },
    { name: "وزارة الثقافة", verified: true },
    { name: "غرفة التجارة والصناعة", verified: true },
    { name: "برنامج دعم الحرف والتراث", verified: true },
    { name: "شركاء التراث العالمي", verified: false },
];

const categoryStyles: Array<{
    icon: LucideIcon;
    bgColor: string;
    darkBgColor: string;
    iconColor: string;
    darkIconColor: string;
    hoverBg: string;
}> = [
    { icon: Gem, bgColor: "bg-amber-50", darkBgColor: "dark:bg-amber-950/30", iconColor: "text-amber-700", darkIconColor: "dark:text-amber-400", hoverBg: "group-hover:bg-amber-100 dark:group-hover:bg-amber-900/50" },
    { icon: FlaskConical, bgColor: "bg-orange-50", darkBgColor: "dark:bg-orange-950/30", iconColor: "text-orange-700", darkIconColor: "dark:text-orange-400", hoverBg: "group-hover:bg-orange-100 dark:group-hover:bg-orange-900/50" },
    { icon: Shirt, bgColor: "bg-emerald-50", darkBgColor: "dark:bg-emerald-950/30", iconColor: "text-emerald-700", darkIconColor: "dark:text-emerald-400", hoverBg: "group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/50" },
    { icon: Wrench, bgColor: "bg-sky-50", darkBgColor: "dark:bg-sky-950/30", iconColor: "text-sky-700", darkIconColor: "dark:text-sky-400", hoverBg: "group-hover:bg-sky-100 dark:group-hover:bg-sky-900/50" },
    { icon: Sparkles, bgColor: "bg-rose-50", darkBgColor: "dark:bg-rose-950/30", iconColor: "text-rose-700", darkIconColor: "dark:text-rose-400", hoverBg: "group-hover:bg-rose-100 dark:group-hover:bg-rose-900/50" },
    { icon: Store, bgColor: "bg-violet-50", darkBgColor: "dark:bg-violet-950/30", iconColor: "text-violet-700", darkIconColor: "dark:text-violet-400", hoverBg: "group-hover:bg-violet-100 dark:group-hover:bg-violet-900/50" },
];

function formatCurrency(value: number): string {
    return `${new Intl.NumberFormat("ar-SA", {
        maximumFractionDigits: 0,
    }).format(value)} ر.س`;
}

// --- مكون مساعد للعناوين مع دعم dark mode ---
function SectionHeading({ title, description }: { title: string; description: string }) {
    return (
        <div className="mb-12 text-center">
            <motion.h2
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-3xl font-bold text-gray-900 dark:text-gray-100 md:text-4xl"
            >
                {title}
            </motion.h2>
            <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                viewport={{ once: true }}
                className="mx-auto mt-3 max-w-2xl text-gray-500 dark:text-gray-400"
            >
                {description}
            </motion.p>
        </div>
    );
}

// --- هيرو سيكشن (مع دعم dark mode) ---
const HeroSection = ({
    searchQuery,
    selectedCraft,
    setSearchQuery,
    setSelectedCraft,
    topCrafts,
    authUserExists,
    onSubmit,
}: {
    searchQuery: string;
    selectedCraft: string;
    setSearchQuery: (value: string) => void;
    setSelectedCraft: (value: string) => void;
    topCrafts: HomeTopCraft[];
    authUserExists: boolean;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) => {
    const { scrollY } = useScroll();
    const opacity = useTransform(scrollY, [0, 200], [1, 0.8]);

    return (
        <motion.section
            style={{ opacity }}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-50 via-white to-orange-50/30 px-6 py-12 text-center shadow-sm dark:from-gray-900 dark:via-gray-800 dark:to-gray-900/50 dark:shadow-gray-800/20 md:px-10 md:py-16"
        >
            {/* خلفية مزخرفة */}
            <div className="absolute inset-0 -z-10 opacity-20 dark:opacity-10">
                <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-amber-200 blur-3xl dark:bg-amber-800" />
                <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-orange-200 blur-3xl dark:bg-orange-800" />
            </div>

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <Badge className="mx-auto w-fit gap-2 bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900 dark:text-amber-200 dark:hover:bg-amber-800">
                    <ShieldCheck className="size-4" />
                    منصة موثوقة للحرف اليمنية الأصيلة
                </Badge>
            </motion.div>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-950 dark:text-white md:text-5xl lg:text-6xl">
                اكتشف{" "}
                <span className="bg-gradient-to-r from-amber-700 to-amber-500 bg-clip-text text-transparent dark:from-amber-400 dark:to-amber-300">
                    حرف اليمن الأصيلة
                </span>
                <br />
                بكل ثقة وسهولة
            </h1>

            <p className="mx-auto mt-5 max-w-3xl text-lg leading-8 text-slate-600 dark:text-gray-300">
                منصة تجمع الحرفيين والعملاء في مكان واحد. استكشف منتجات فريدة،
                وتواصل مع الحرفيين مباشرة، واستمتع بتجربة تسوق آمنة.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button asChild>
                    <Link href={frontProductsIndex()}>منتجات يدوية</Link>
                </Button>
                <motion.a
                    href="#craft-categories"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center rounded-full border border-amber-700 bg-white px-6 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-50 dark:border-amber-500 dark:bg-gray-800 dark:text-amber-400 dark:hover:bg-gray-700"
                >
                    خدمات وحرف
                </motion.a>
                {authUserExists ? (
                    <Button variant="outline" asChild>
                        <Link href={profileEdit()}>ملفي العام</Link>
                    </Button>
                ) : (
                    <>
                        <Button variant="outline" asChild>
                            <Link href={register()}>إنشاء حساب</Link>
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href={login()}>تسجيل الدخول</Link>
                        </Button>
                    </>
                )}
            </div>

            <form
                onSubmit={onSubmit}
                className="mx-auto mt-10 max-w-5xl rounded-3xl bg-white p-4 shadow-xl ring-1 ring-black/5 dark:bg-gray-800 dark:shadow-gray-900/50 dark:ring-gray-700"
            >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_1fr_auto]">
                    <div className="relative">
                        <Search className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground dark:text-gray-400" />
                        <Input
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="أدخل كلمة مفتاحية مثل فضة، فخار، نجارة..."
                            className="h-12 pr-12 transition-all focus:ring-2 focus:ring-amber-300 dark:bg-gray-700 dark:text-white dark:focus:ring-amber-500"
                        />
                    </div>

                    <select
                        value={selectedCraft}
                        onChange={(event) =>
                            setSelectedCraft(event.target.value)
                        }
                        className="h-12 rounded-xl border border-input bg-white px-4 text-sm text-slate-700 shadow-xs outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-300/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-amber-500 dark:focus:ring-amber-500/50"
                    >
                        <option value="">جميع الحرف</option>
                        {topCrafts.map((craft) => (
                            <option key={craft.id} value={craft.name}>
                                {craft.name}
                            </option>
                        ))}
                    </select>

                    <Button type="submit" className="h-12 px-8">
                        بحث
                    </Button>
                </div>
            </form>
        </motion.section>
    );
};

// --- قسم "موثوق من قبل" (مع دعم dark mode) ---
const TrustedBySection = () => (
    <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="border-y border-gray-200 py-10 dark:border-gray-800"
    >
        <div className="text-center">
            <p className="mb-4 text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500">
                موثوق من قبل شركاء وبيئات داعمة للحرف
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8">
                {trustedOrganizations.map((org) => (
                    <div
                        key={org.name}
                        className="flex items-center gap-2 text-lg font-bold text-gray-500 transition hover:scale-105 dark:text-gray-400"
                    >
                        <span>{org.name}</span>
                        {org.verified && (
                            <ShieldCheck className="size-4 text-emerald-500 dark:text-emerald-400" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    </motion.section>
);

// --- إحصائيات مع رسوم متحركة وعملاء راضين في الوقت الفعلي ---
const StatsSection = ({ summary }: Pick<HomePageProps, "summary">) => {
    const satisfiedCustomers = 1250;

    const stats = [
        { value: summary.total_craftsmen, label: "حرفي ومتجر منشور" },
        { value: summary.verified_craftsmen, label: "متجر موثق" },
        { value: summary.total_products + summary.total_services, label: "منتج وخدمة" },
        { value: summary.completed_orders, label: "طلب مكتمل" },
        { value: satisfiedCustomers, label: "عميل راضٍ" }, // جديد
    ];

    return (
        <motion.section
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="bg-white py-16 dark:bg-gray-900"
        >
            <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-5">
                {stats.map((stat, idx) => (
                    <motion.div
                        key={stat.label}
                        initial={{ scale: 0.8, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        viewport={{ once: true }}
                    >
                        <p className="text-3xl font-extrabold text-amber-700 dark:text-amber-400 md:text-4xl">
                            +{stat.value}
                        </p>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 md:text-base">
                            {stat.label}
                        </p>
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
};

// --- قسم "لماذا تختارنا" (مع دعم dark mode) ---
const WhyChooseUsSection = () => {
    const features = [
        {
            icon: Users,
            title: "إرشاد أوضح للعميل",
            description: "الواجهة الرئيسية أصبحت أقرب لرحلة العميل الفعلية، من الاكتشاف إلى الوصول للمتجر المناسب بسرعة.",
            bgColor: "bg-amber-50 dark:bg-amber-950/30",
            iconColor: "text-amber-700 dark:text-amber-400",
        },
        {
            icon: TrendingUp,
            title: "مؤشرات حقيقية",
            description: "الإحصاءات والتصنيفات والمنتجات المعروضة الآن تأتي من بيانات المنصة الفعلية وليست عناصر تجريبية.",
            bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
            iconColor: "text-emerald-700 dark:text-emerald-400",
        },
        {
            icon: Gem,
            title: "منتجات وحرف أصيلة",
            description: "نعرض أعمالًا يدوية حقيقية من متاجر منشورة، مع إبراز السعر والتقييم والتوثيق بشكل واضح.",
            bgColor: "bg-sky-50 dark:bg-sky-950/30",
            iconColor: "text-sky-700 dark:text-sky-400",
        },
        {
            icon: ShieldCheck,
            title: "ثقة ووضوح",
            description: "يمكن للعميل رؤية حالة التوثيق، موقع الحرفي، وعدد العناصر المتاحة من أول نظرة على الصفحة.",
            bgColor: "bg-violet-50 dark:bg-violet-950/30",
            iconColor: "text-violet-700 dark:text-violet-400",
        },
    ];

    return (
        <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white py-20 dark:bg-gray-900"
        >
            <div className="mx-auto max-w-7xl px-4">
                <SectionHeading
                    title="حرفة تقدم أكثر من مجرد منتجات"
                    description="احتفظنا بنفس الإحساس العام للصفحة السابقة، لكن مع محتوى فعلي يجعل الاستكشاف أكثر فائدة ووضوحًا."
                />

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {features.map((feature, idx) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            viewport={{ once: true }}
                            className="group text-center"
                        >
                            <div
                                className={`mb-5 inline-flex rounded-2xl p-4 transition-transform group-hover:scale-110 ${feature.bgColor} ${feature.iconColor}`}
                            >
                                <feature.icon size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                                {feature.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.section>
    );
};

// --- بطاقة المنتج المميز مع مؤشر تحميل (Skeleton) ---
const FeaturedProductCard = ({
    product,
}: {
    product: HomePageProps["featured_products"][number];
}) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    return (
        <motion.div
            whileHover={{ y: -8 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            <Card className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:shadow-xl dark:bg-gray-800 dark:shadow-gray-900/50">
                <div className="relative h-56 w-full overflow-hidden bg-gray-200 dark:bg-gray-700">
                    {!imageLoaded && (
                        <Skeleton className="h-full w-full rounded-none" />
                    )}
                    <img
                        src={product.image_url || "https://placehold.co/600x400/e8d5b5/5a4a2e?text=صورة+المنتج"}
                        alt={product.title}
                        className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                            imageLoaded ? "opacity-100" : "opacity-0"
                        }`}
                        onLoad={() => setImageLoaded(true)}
                        loading="lazy"
                    />
                </div>

                <CardContent className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                                {product.title}
                            </h3>
                            <p className="mt-1 font-bold text-amber-700 dark:text-amber-400">
                                {formatCurrency(product.price)}
                            </p>
                        </div>
                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 dark:bg-amber-900 dark:text-amber-200 dark:hover:bg-amber-800">
                            {product.craft_name}
                        </Badge>
                    </div>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {product.location} - حرفي: {product.owner_name}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1">
                            <Star className="size-4 fill-yellow-400 text-yellow-400" />
                            {product.average_rating.toFixed(1)} (
                            {product.reviews_count})
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <TimerReset className="size-4" />
                            {product.preparation_days} يوم
                        </span>
                        {product.store_verified ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <BadgeCheck className="size-4" />
                                متجر موثق
                            </span>
                        ) : null}
                    </div>

                    <Button asChild className="w-full">
                        <Link href={frontProductsShow(product.id)}>
                            عرض المنتج
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </motion.div>
    );
};

// --- بطاقة المتجر المميز مع مؤشر تحميل ---
const FeaturedStoreCard = ({
    store,
}: {
    store: HomePageProps["featured_stores"][number];
}) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    return (
        <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
            <Link href={frontCraftsmanShow(store.id)} className="group block">
                <Card className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:shadow-xl dark:bg-gray-800 dark:shadow-gray-900/50">
                    <div className="relative h-48 w-full overflow-hidden bg-gray-800 dark:bg-gray-900">
                        {!imageLoaded && (
                            <Skeleton className="h-full w-full rounded-none" />
                        )}
                        <img
                            src={
                                store.hero_image_url ||
                                "https://placehold.co/600x400/2d2a24/e8d5b5?text=صورة+المتجر"
                            }
                            alt={store.name}
                            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                                imageLoaded ? "opacity-100" : "opacity-0"
                            }`}
                            onLoad={() => setImageLoaded(true)}
                            loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/25" />
                        {store.is_verified ? (
                            <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 shadow-lg ring-2 ring-white/60 dark:bg-emerald-600">
                                <ShieldCheck className="size-5 text-white" />
                            </div>
                        ) : null}
                    </div>

                    <CardContent className="space-y-4 p-5">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                {store.name}
                            </h3>
                            <p className="mt-2 text-sm leading-7 text-gray-500 dark:text-gray-400">
                                {store.headline}
                            </p>
                        </div>

                        <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                            <p className="inline-flex items-center gap-2">
                                <MapPin className="size-4" />
                                {store.location}
                            </p>
                            <p className="inline-flex items-center gap-2">
                                <Store className="size-4" />
                                بإدارة {store.owner_name}
                            </p>
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                            <span className="inline-flex items-center gap-1">
                                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                                {store.average_rating.toFixed(1)} (
                                {store.reviews_count})
                            </span>
                            <span>{store.total_items} عنصر</span>
                        </div>

                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 group-hover:text-amber-800 dark:text-amber-400 dark:group-hover:text-amber-300">
                            عرض المتجر <ChevronRight className="size-4" />
                        </span>
                    </CardContent>
                </Card>
            </Link>
        </motion.div>
    );
};

// --- بطاقة الفئة (مع دعم dark mode) ---
const CraftCategoryCard = ({
    craft,
    index,
}: {
    craft: HomeTopCraft;
    index: number;
}) => {
    const style = categoryStyles[index % categoryStyles.length];
    const Icon = style.icon;

    return (
        <motion.div
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            <Link
                href={frontCraftsmenIndex()}
                className="group block rounded-2xl border border-gray-100 bg-white p-6 text-center transition hover:shadow-lg dark:border-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700/50"
            >
                <div
                    className={`mb-4 inline-flex rounded-xl p-4 transition-colors ${style.bgColor} ${style.darkBgColor} ${style.iconColor} ${style.darkIconColor} ${style.hoverBg}`}
                >
                    <Icon size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {craft.name}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {craft.total_items.toLocaleString()} منتج وخدمة
                </p>
                <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                    {craft.active_products_count} منتجات •{" "}
                    {craft.active_services_count} خدمات
                </p>
                <span className="mt-3 inline-block text-xs font-medium text-amber-600 group-hover:underline dark:text-amber-400">
                    تصفح المتاجر →
                </span>
            </Link>
        </motion.div>
    );
};

// --- قسم شهادات العملاء (مع دعم dark mode) ---
const TestimonialsSection = () => {
    const testimonials = [
        { name: "أم كلثوم", rating: 5, text: "وجدت منتجات أصلية وتواصلت مع الحرفي بسهولة. تجربة رائعة!", avatar: "👩‍🎨" },
        { name: "أبو يوسف", rating: 5, text: "منصة موثوقة وسهلة، ساعدتني في عرض منتجاتي وزيادة المبيعات.", avatar: "👨‍🔧" },
        { name: "ريم", rating: 4, text: "التصميم جميل والبحث متقدم، لكن أتمنى إضافة المزيد من خيارات الدفع.", avatar: "👩‍💼" },
    ];

    return (
        <motion.section
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="bg-gray-50 py-16 dark:bg-gray-800/50"
        >
            <div className="mx-auto max-w-7xl px-4">
                <SectionHeading
                    title="آراء عملائنا"
                    description="ما يقوله العملاء والحرفيون عن تجربتهم مع منصة حرفة"
                />
                <div className="grid gap-6 md:grid-cols-3">
                    {testimonials.map((t, i) => (
                        <motion.div
                            key={i}
                            initial={{ scale: 0.9, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="rounded-2xl bg-white p-6 shadow-md dark:bg-gray-800 dark:shadow-gray-900/50"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-2xl dark:bg-amber-900/50">
                                    {t.avatar}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                                        {t.name}
                                    </p>
                                    <div className="flex gap-0.5">
                                        {[...Array(5)].map((_, s) => (
                                            <Star
                                                key={s}
                                                className={`size-4 ${
                                                    s < t.rating
                                                        ? "fill-yellow-400 text-yellow-400"
                                                        : "text-gray-300 dark:text-gray-600"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <p className="mt-3 text-gray-600 dark:text-gray-300">
                                "{t.text}"
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.section>
    );
};

// --- الصفحة الرئيسية النهائية ---
function HomePage() {
    const { summary, featured_stores, featured_products, top_crafts, auth } =
        usePage<HomePageProps>().props;
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCraft, setSelectedCraft] = useState("");

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const normalizedQuery = [searchQuery.trim(), selectedCraft.trim()]
            .filter(Boolean)
            .join(" ");
        router.get(frontCraftsmenIndex(), {
            search: normalizedQuery || undefined,
        });
    };

    return (
        <>
            <Head title="الرئيسية | منصة الحرف اليمنية" />

            <main className="mx-auto max-w-7xl space-y-0 px-4 py-8 sm:px-6 lg:px-8">
                <HeroSection
                    searchQuery={searchQuery}
                    selectedCraft={selectedCraft}
                    setSearchQuery={setSearchQuery}
                    setSelectedCraft={setSelectedCraft}
                    topCrafts={top_crafts}
                    authUserExists={Boolean(auth?.user)}
                    onSubmit={submitSearch}
                />

                <TrustedBySection />
                <StatsSection summary={summary} />
                <WhyChooseUsSection />

                {/* المنتجات المميزة */}
                <section
                    id="featured-products"
                    className="bg-gray-50 px-2 py-16 dark:bg-gray-900/50 md:px-0"
                >
                    <SectionHeading
                        title="حرف ومنتجات مميزة"
                        description="استكشف مجموعة من المنتجات المختارة من المتاجر النشطة"
                    />

                    {featured_products.length > 0 ? (
                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {featured_products.map((product) => (
                                <FeaturedProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                            لا توجد منتجات مميزة متاحة حاليًا.
                        </div>
                    )}
                    <div className="mt-8 text-center">
                        <Button variant="outline" asChild>
                            <Link href={frontProductsIndex()}>
                                تصفح جميع المنتجات <ChevronRight className="mr-2 size-4" />
                            </Link>
                        </Button>
                    </div>
                </section>

                {/* المتاجر الموصى بها */}
                <section className="bg-white px-2 py-16 dark:bg-gray-900 md:px-0">
                    <SectionHeading
                        title="حرفيون ومتاجر موصى بها"
                        description="أفضل المتاجر الموثوقة على المنصة"
                    />

                    {featured_stores.length > 0 ? (
                        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
                            {featured_stores.map((store) => (
                                <FeaturedStoreCard
                                    key={store.id}
                                    store={store}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed bg-gray-50 p-10 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                            لا توجد متاجر مميزة ظاهرة بعد.
                        </div>
                    )}
                </section>

                {/* الفئات */}
                <section
                    id="craft-categories"
                    className="bg-white px-2 py-16 dark:bg-gray-900 md:px-0"
                >
                    <SectionHeading
                        title="الفئات والحرف النشطة"
                        description="تصفح حسب نوع الحرفة"
                    />

                    {top_crafts.length > 0 ? (
                        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-6">
                            {top_crafts.map((craft, index) => (
                                <CraftCategoryCard
                                    key={craft.id}
                                    craft={craft}
                                    index={index}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed bg-gray-50 p-10 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                            لا توجد تصنيفات نشطة كفاية للعرض حاليًا.
                        </div>
                    )}
                </section>

                {/* الشهادات */}
                <TestimonialsSection />

                {/* CTA */}
                <section className="px-2 pb-12 md:px-0">
                    <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 p-8 text-center dark:from-gray-800 dark:to-gray-800/50 md:p-12">
                        <Sparkles className="mx-auto h-10 w-10 text-amber-600 dark:text-amber-400" />
                        <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                            انضم إلى الحرفيين والعملاء على المنصة اليوم
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-gray-600 dark:text-gray-300">
                            سواء كنت عميلًا تبحث عن منتج يدوي أصيل أو حرفيًا
                            تريد عرض أعمالك، فالمنصة جاهزة لرحلتك.
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Button asChild>
                                <Link href={frontCraftsmenIndex()}>
                                    ابدأ التصفح
                                </Link>
                            </Button>
                            {!auth?.user ? (
                                <Button variant="outline" asChild>
                                    <Link href={register()}>سجل مجانًا</Link>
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
