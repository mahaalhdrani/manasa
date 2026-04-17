import { PublicPageShell } from "@/components/front/public-page-shell";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import GuestLayout from "@/layouts/guest-layout";
import { frontCraftsmenIndex, register } from "@/routes";
import { Head, Link } from "@inertiajs/react";
import {
    BadgeCheck,
    Handshake,
    ScrollText,
    ShieldCheck,
    Sparkles,
    Store,
    Users,
} from "lucide-react";
import type { ReactNode } from "react";

const pillars = [
    {
        title: "الثقة والشفافية",
        description:
            "نبني واجهة تسمح للعميل برؤية المتاجر الموثقة، التقييمات الحقيقية، ومؤشرات النشاط قبل اتخاذ القرار.",
        icon: ShieldCheck,
    },
    {
        title: "تمكين الحرفي",
        description:
            "نوفر للحرفي لوحة تشغيل متكاملة لإدارة المنتجات والخدمات والطلبات والتقييمات والاشتراك من مكان واحد.",
        icon: Store,
    },
    {
        title: "تجربة شراء واضحة",
        description:
            "نهدف إلى ربط العميل بالحرفي المناسب بسرعة، مع عرض منظم للمتجر، سياسات الشحن، ووسائل التواصل.",
        icon: Handshake,
    },
];

function AboutPage() {
    return (
        <>
            <Head title="عن حرفة" />

            <PublicPageShell
                title="حرفة منصة تربط جودة العمل بثقة العميل"
                description="نعمل على بناء مساحة رقمية واضحة ومنظمة للحرفيين، بحيث يستطيع كل متجر عرض خبرته ومنتجاته وخدماته بصورة محترمة، ويستطيع العميل الوصول إلى الخيار المناسب بثقة أعلى وقرار أسرع."
                badgeLabel="عن المنصة"
                badgeIcon={Sparkles}
                breadcrumbs={[{ title: "عن حرفة" }]}
                actions={
                    <>
                        <Button asChild>
                            <Link href={frontCraftsmenIndex()}>
                                استعرض المتاجر
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={register()}>إنشاء حساب</Link>
                        </Button>
                    </>
                }
            >
                <section className="grid gap-5 xl:grid-cols-3">
                    {pillars.map((pillar) => (
                        <Card
                            key={pillar.title}
                            className="rounded-[2rem] border-border/70"
                        >
                            <CardContent className="space-y-4 p-6">
                                <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                                    <pillar.icon className="size-6" />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-xl font-semibold">
                                        {pillar.title}
                                    </h2>
                                    <p className="text-sm leading-7 text-muted-foreground">
                                        {pillar.description}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                لماذا حرفة؟
                            </CardTitle>
                            <CardDescription className="text-sm leading-7">
                                لأن السوق الحرفي يحتاج واجهة تحترم التفاصيل
                                التشغيلية للحرفي، وفي الوقت نفسه لا تربك العميل.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
                            <p>
                                نركّز على بناء تدفق كامل يبدأ من الظهور العام
                                للمتجر، ثم عرض المنتجات والخدمات، ثم إدارة الطلب
                                والمتابعة والرد على التقييمات. هذا يجعل المنصة
                                مفيدة فعلاً للحرفي، لا مجرد صفحة تعريفية.
                            </p>
                            <p>
                                كما نعتبر أن المعلومات الواضحة جزء من الجودة:
                                التخصص، الحالة التشغيلية، التقييمات، الشحن،
                                وسائل التواصل، وسياسات الطلبات. كل ذلك يجب أن
                                يظهر بصورة منظمة ومفهومة.
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                ما الذي نبنيه الآن؟
                            </CardTitle>
                            <CardDescription className="text-sm leading-7">
                                المشروع يتطور كوحدة واحدة تجمع الواجهة العامة مع
                                لوحة إدارة الحرفي.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4 text-sm leading-7">
                                <div className="mb-2 inline-flex items-center gap-2 font-semibold">
                                    <BadgeCheck className="size-4 text-emerald-600" />
                                    الواجهة العامة
                                </div>
                                صفحات استعراض المتاجر، المحتوى التعريفي، وصفحات
                                ثابتة تشرح المنصة.
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4 text-sm leading-7">
                                <div className="mb-2 inline-flex items-center gap-2 font-semibold">
                                    <Users className="size-4 text-sky-600" />
                                    لوحة الحرفي
                                </div>
                                إدارة المنتجات والخدمات والطلبات والتقييمات
                                والاشتراك والإعدادات.
                            </div>
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4 text-sm leading-7">
                                <div className="mb-2 inline-flex items-center gap-2 font-semibold">
                                    <ScrollText className="size-4 text-amber-700" />
                                    التدفق القادم
                                </div>
                                إكمال سلة الشراء، الطلب من جهة العميل، وربط رحلة
                                الشراء العامة بالنظام التشغيلي للحرفي.
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <section className="rounded-3xl border bg-card px-6 py-8 text-center">
                    <h2 className="text-2xl font-semibold">
                        ابدأ باستكشاف المتاجر أو افتح متجرك الخاص
                    </h2>
                    <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                        يمكنك الآن استعراض المتاجر العامة المنشورة على المنصة،
                        أو إنشاء حساب والانطلاق في بناء متجرك الحرفي.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <Button className="rounded-2xl" asChild>
                            <Link href={frontCraftsmenIndex()}>
                                استعرض المتاجر
                            </Link>
                        </Button>
                        <Button
                            variant="outline"
                            className="rounded-2xl"
                            asChild
                        >
                            <Link href={register()}>إنشاء حساب</Link>
                        </Button>
                    </div>
                </section>
            </PublicPageShell>
        </>
    );
}

AboutPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default AboutPage;
