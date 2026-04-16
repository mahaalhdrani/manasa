import { Head, Link } from "@inertiajs/react";
import {
    Search,
    User,
    Handshake,
    Gem,
    FlaskConical,
    Shirt,
    Star,
    Truck,
    Sparkles,
    MapPin,
    Briefcase,
    Facebook,
    Instagram,
    Twitter,
    Phone,
    ArrowLeft,
    Layers,
    Users,
    ShoppingBag,
    Award,
    Hammer,
    TrendingUp,
    ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import GuestLayout from "@/layouts/guest-layout";
import type { ReactNode } from "react";

// ------------------------
// الأنواع (Types)
// ------------------------
interface FeaturedProduct {
    id: number;
    title: string;
    price: number;
    category: string;
    location: string;
    craftsman: string;
    rating: number;
    reviews: number;
    badge1: string;
    badge2: string;
    image: string;
    details: { icon: ReactNode; text: string }[];
}

// ------------------------
// البيانات التجريبية (Mock) - يمكن استبدالها لاحقاً من Props
// ------------------------
const statsData = {
    governorates: 25,
    happyCustomers: 5000,
    verifiedCraftsmen: 800,
    productsServices: 12000,
};

const trustedLogos = [
    "مجلس الحرف اليمني",
    "وزارة الثقافة",
    "غرفة تجارة صنعاء",
    "UNESCO Yemen",
    "برنامج الأمم المتحدة الإنمائي",
];

const featuredProducts: FeaturedProduct[] = [
    {
        id: 1,
        title: "جنبية فضية مطعمة بالعقيق",
        price: 225000,
        category: "فضة وصياغة",
        location: "صنعاء القديمة",
        craftsman: "أبو علي الصائغ",
        rating: 4.9,
        reviews: 158,
        badge1: "فضة 925",
        badge2: "شحن متاح",
        image: "https://placehold.co/600x400/e8d5b5/5a4a2e?text=فضة+يمنية",
        details: [
            { icon: <Gem size={14} />, text: "فضة 925" },
            {
                icon: (
                    <Star
                        size={14}
                        className="text-yellow-400 fill-yellow-400"
                    />
                ),
                text: "4.9 (158)",
            },
            { icon: <Truck size={14} />, text: "شحن متاح" },
        ],
    },
    {
        id: 2,
        title: "طقم فخار تقليدي (6 قطع)",
        price: 45000,
        category: "فخار",
        location: "حضرموت",
        craftsman: "أم سلمى",
        rating: 4.8,
        reviews: 210,
        badge1: "طبيعي",
        badge2: "يدوي 100%",
        image: "https://placehold.co/600x400/c4b5a0/4a3b2a?text=فخار+يدوي",
        details: [
            { icon: <FlaskConical size={14} />, text: "طبيعي" },
            {
                icon: (
                    <Star
                        size={14}
                        className="text-yellow-400 fill-yellow-400"
                    />
                ),
                text: "4.8 (210)",
            },
            { icon: <Handshake size={14} />, text: "يدوي 100%" },
        ],
    },
    {
        id: 3,
        title: "معوز تقليدي (قطن وصوف)",
        price: 32000,
        category: "نسيج",
        location: "تعز",
        craftsman: "أم يحيى",
        rating: 4.9,
        reviews: 97,
        badge1: "قطن عضوي",
        badge2: "ألوان طبيعية",
        image: "https://placehold.co/600x400/d9c8a9/6b5a3e?text=معوز+يمني",
        details: [
            { icon: <Shirt size={14} />, text: "قطن عضوي" },
            {
                icon: (
                    <Star
                        size={14}
                        className="text-yellow-400 fill-yellow-400"
                    />
                ),
                text: "4.9 (97)",
            },
            { icon: <Sparkles size={14} />, text: "ألوان طبيعية" },
        ],
    },
];

// فئات الحرف الرئيسية (يمكن استبدالها لاحقاً من الخادم)
interface Category {
    id: number;
    name: string;
    slug: string;
    count: number;
    icon: ReactNode;
    bgColor: string;
    iconColor: string;
}

const craftCategories: Category[] = [
    {
        id: 1,
        name: "الفضة والنحاس",
        slug: "silver-copper",
        count: 420,
        icon: <Gem size={28} />,
        bgColor: "bg-amber-50",
        iconColor: "text-amber-700",
    },
    {
        id: 2,
        name: "الفخار",
        slug: "pottery",
        count: 850,
        icon: <FlaskConical size={28} />,
        bgColor: "bg-orange-50",
        iconColor: "text-orange-700",
    },
    {
        id: 3,
        name: "النسيج (المعاوز)",
        slug: "textiles",
        count: 4500,
        icon: <Shirt size={28} />,
        bgColor: "bg-emerald-50",
        iconColor: "text-emerald-700",
    },
    {
        id: 4,
        name: "النجارة التقليدية",
        slug: "woodwork",
        count: 1200,
        icon: <Hammer size={28} />,
        bgColor: "bg-sky-50",
        iconColor: "text-sky-700",
    },
];

// ------------------------
// المكونات الفرعية
// ------------------------
const TrustedBy = ({ logos }: { logos: string[] }) => (
    <section className="py-10 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-4">
                موثوق من قبل قادة الصناعة
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-70 grayscale">
                {logos.map((logo, idx) => (
                    <span key={idx} className="text-xl font-bold text-gray-500">
                        {logo}
                    </span>
                ))}
            </div>
        </div>
    </section>
);

const StatsSection = () => (
    <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                    <div className="stat-number">+{statsData.governorates}</div>
                    <div className="text-gray-500">محافظة نغطيها</div>
                </div>
                <div>
                    <div className="stat-number">
                        +{statsData.happyCustomers.toLocaleString()}
                    </div>
                    <div className="text-gray-500">عميل سعيد</div>
                </div>
                <div>
                    <div className="stat-number">
                        +{statsData.verifiedCraftsmen}
                    </div>
                    <div className="text-gray-500">حرفي موثوق</div>
                </div>
                <div>
                    <div className="stat-number">
                        +{statsData.productsServices.toLocaleString()}
                    </div>
                    <div className="text-gray-500">منتج وخدمة</div>
                </div>
            </div>
        </div>
    </section>
);

const FeaturedCard = ({ product }: { product: FeaturedProduct }) => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md card-hover">
        <img
            src={product.image}
            alt={product.title}
            className="w-full h-56 object-cover"
        />
        <div className="p-5">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">
                        {product.title}
                    </h3>
                    <p className="text-amber-700 font-bold mt-1">
                        {product.price.toLocaleString()} ريال
                    </p>
                </div>
                <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full">
                    {product.category}
                </span>
            </div>
            <p className="text-gray-500 text-sm mt-2">
                {product.location} - حرفي: {product.craftsman}
            </p>
            <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                {product.details.map((detail, idx) => (
                    <span key={idx} className="flex items-center gap-1">
                        {detail.icon} {detail.text}
                    </span>
                ))}
            </div>
            <button className="mt-4 w-full border border-amber-700 text-amber-700 py-2 rounded-xl font-semibold hover:bg-amber-700 hover:text-white transition">
                تفاصيل المنتج
            </button>
        </div>
    </div>
);

const CategoryCard = ({ category }: { category: Category }) => (
    <Link
        href={`/category/${category.slug}`}
        className="group block bg-white rounded-2xl p-6 text-center transition-all hover:-translate-y-1 hover:shadow-lg border border-gray-100"
    >
        <div
            className={`inline-flex p-4 rounded-xl ${category.bgColor} ${category.iconColor} mb-4`}
        >
            {category.icon}
        </div>
        <h3 className="text-lg font-bold text-gray-900">{category.name}</h3>
        <p className="text-sm text-gray-500 mt-1">
            {category.count.toLocaleString()} منتج وخدمة
        </p>
        <span className="inline-block mt-3 text-xs font-medium text-amber-600 group-hover:underline">
            تصفح →
        </span>
    </Link>
);

// المكون الجديد: WhyChooseUs
const WhyChooseUs = () => {
    const features = [
        {
            icon: <Users size={32} />,
            title: "إرشاد الخبراء",
            description:
                "من التسجيل إلى أول عملية بيع، يقدم فريقنا دعماً شخصياً للحرفيين والعملاء في كل خطوة.",
            bgColor: "bg-amber-50",
            iconColor: "text-amber-700",
        },
        {
            icon: <TrendingUp size={32} />,
            title: "رؤى مدعومة بالبيانات",
            description:
                "اتخذ قرارات ذكية من خلال تحليلات السوق، اتجاهات الطلب، وأدوات تقييم المنتجات الفورية.",
            bgColor: "bg-emerald-50",
            iconColor: "text-emerald-700",
        },
        {
            icon: <Gem size={32} />,
            title: "حرف ومنتجات حصرية",
            description:
                "اكتشف مجموعة متنوعة من الحرف اليمنية الأصيلة والمنتجات اليدوية الفريدة التي لا تجدها في أي مكان آخر.",
            bgColor: "bg-sky-50",
            iconColor: "text-sky-700",
        },
        {
            icon: <ShieldCheck size={32} />,
            title: "شفافية لا مثيل لها",
            description:
                "شاهد كل التفاصيل: توثيق الحرفيين، صور عالية الدقة، تقييمات حقيقية، وسياسة واضحة للدفع عند الاستلام.",
            bgColor: "bg-purple-50",
            iconColor: "text-purple-700",
        },
    ];

    return (
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-14">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                        حرفة تقدم أكثر من مجرد منتجات
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto mt-3">
                        نعيد تعريف التميز في عالم الحرف اليدوية. ندمج أحدث
                        التقنيات مع الخبرة الحرفية لنقدم لك رحلة تسوق تتمثل
                        بالشفافية والكفاءة والتمكين.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, idx) => (
                        <div key={idx} className="text-center group">
                            <div
                                className={`inline-flex p-4 rounded-2xl ${feature.bgColor} ${feature.iconColor} mb-5 transition-transform group-hover:scale-110`}
                            >
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">
                                {feature.title}
                            </h3>
                            <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ------------------------
// المكون الرئيسي
// ------------------------
export default function HomePage() {
    const [searchKeyword, setSearchKeyword] = useState("");
    const [governorate, setGovernorate] = useState("جميع المحافظات");
    const [craftType, setCraftType] = useState("جميع الحرف");

    const handleSearch = () => {
        alert(
            `بحث عن: ${searchKeyword} في ${governorate} ضمن ${craftType} (قريباً)`,
        );
    };

    return (
        <>
            <Head title="الرئيسية | منصة الحرف اليمنية" />

            {/* Hero Section */}
            <section className="hero-pattern py-12 md:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
                        اكتشف{" "}
                        <span className="text-amber-700">
                            حرف اليمن الأصيلة
                        </span>
                        <br />
                        بكل ثقة وسهولة
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto mt-4">
                        تصفح منصة الحرف اليمنية الرائدة بجولات افتراضية
                        للمنتجات، وتواصل مباشر مع الحرفيين، وإرشاد من خبراء
                        التراث. رؤيتك هي مهمتنا.
                    </p>

                    {/* أزرار التنقل السريع */}
                    <div className="flex justify-center gap-4 mt-8">
                        <button className="px-6 py-2 rounded-full font-semibold transition bg-amber-700 text-white shadow-md">
                            منتجات يدوية
                        </button>
                        <button className="px-6 py-2 rounded-full font-semibold transition border border-amber-700 text-amber-700 bg-white hover:bg-amber-50">
                            خدمات حرفية
                        </button>
                    </div>

                    {/* شريط البحث المتقدم */}
                    <div className="bg-white rounded-2xl shadow-xl p-4 mt-10 max-w-4xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <input
                                type="text"
                                placeholder="أدخل كلمة مفتاحية (فضة، فخار، نجارة...)"
                                value={searchKeyword}
                                onChange={(e) =>
                                    setSearchKeyword(e.target.value)
                                }
                                className="p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
                            />
                            <select
                                value={governorate}
                                onChange={(e) => setGovernorate(e.target.value)}
                                className="p-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                            >
                                <option>جميع المحافظات</option>
                                <option>صنعاء</option>
                                <option>عدن</option>
                                <option>تعز</option>
                                <option>حضرموت</option>
                                <option>الحديدة</option>
                            </select>
                            <select
                                value={craftType}
                                onChange={(e) => setCraftType(e.target.value)}
                                className="p-3 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                            >
                                <option>جميع الحرف</option>
                                <option>الفضة والنحاس</option>
                                <option>الفخار</option>
                                <option>النسيج (المعاوز)</option>
                                <option>العقيق</option>
                                <option>النجارة التقليدية</option>
                                <option>سعف النخيل</option>
                            </select>
                            <button
                                onClick={handleSearch}
                                className="bg-amber-700 text-white p-3 rounded-xl font-semibold hover:bg-amber-800 transition flex items-center justify-center gap-2"
                            >
                                <Search size={18} /> بحث
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trusted By */}
            <TrustedBy logos={trustedLogos} />

            {/* الإحصائيات */}
            <StatsSection />

            {/* الحرف/المنتجات المميزة */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                            حرف ومنتجات مميزة
                        </h2>
                        <p className="text-gray-500 mt-2 max-w-2xl mx-auto">
                            استكشف مجموعة من أرقى الحرف اليمنية، مختارة بعناية
                            لجودتها الأصالة وقيمتها التراثية.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {featuredProducts.map((product) => (
                            <FeaturedCard key={product.id} product={product} />
                        ))}
                    </div>

                    <div className="text-center mt-12">
                        <Link
                            href="/products"
                            className="inline-flex items-center gap-2 text-amber-700 font-semibold border-b-2 border-amber-300 pb-1 hover:border-amber-700"
                        >
                            عرض جميع المنتجات <ArrowLeft size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* قسم الفئات */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                            الفئات
                        </h2>
                        <p className="text-gray-500 mt-2 max-w-2xl mx-auto">
                            تصفح حسب نوع الحرفة. سواء كنت تبحث عن فضة يمنية
                            فريدة أو فخار أصيل، ابدأ بحثك من هنا.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {craftCategories.map((cat) => (
                            <CategoryCard key={cat.id} category={cat} />
                        ))}
                    </div>
                </div>
            </section>

            <WhyChooseUs />

            <section className="mt-8 px-4 pb-12">
                <div className="rounded-2xl bg-amber-50 p-8 text-center md:p-12">
                    <Sparkles className="mx-auto h-10 w-10 text-amber-600" />
                    <h2 className="mt-3 text-2xl font-bold text-gray-900">
                        انضم إلى آلاف الحرفيين والعملاء اليوم
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-gray-600">
                        سواء كنت حرفياً تبحث عن تسويق منتجاتك، أو عميلاً تبحث عن
                        الجودة، حرفتي هي وجهتك.
                    </p>
                    <div className="mt-6">
                        <Link
                            href="/register"
                            className="inline-block rounded-xl bg-amber-700 px-8 py-3 text-sm font-medium text-white transition hover:bg-amber-800"
                        >
                            سجل مجاناً
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
}

// تعيين Layout الصفحة
HomePage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;






