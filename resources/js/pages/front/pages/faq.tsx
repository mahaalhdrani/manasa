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
import { frontCraftsmenIndex } from "@/routes";
import { Head, Link } from "@inertiajs/react";
import {
    HelpCircle,
    ShieldCheck,
    ShoppingBag,
    Store,
    Truck,
} from "lucide-react";
import type { ReactNode } from "react";

const faqItems = [
    {
        question: "هل المتاجر الظاهرة في المنصة كلها موثقة؟",
        answer: "ليس بالضرورة. بعض المتاجر تكون موثقة، وبعضها لا يزال في طور استكمال بياناته أو التحقق. حالة التوثيق تظهر بوضوح داخل بطاقة المتجر وصفحته العامة.",
        icon: ShieldCheck,
    },
    {
        question: "كيف أختار المتجر المناسب؟",
        answer: "يمكنك الاعتماد على التخصصات، عدد المنتجات أو الخدمات المتاحة، التقييمات، وعدد الطلبات المكتملة كإشارات أولية قبل التواصل أو الطلب.",
        icon: Store,
    },
    {
        question: "هل الشحن والاستلام موحدان لكل المتاجر؟",
        answer: "لا. كل متجر قد يملك إعدادات مختلفة للشحن والاستلام وسياسات خاصة به، ولذلك نعرض ملاحظات الشحن وسياسات الطلب في صفحة المتجر متى توفرت.",
        icon: Truck,
    },
    {
        question: "هل الشراء الكامل مفعل حالياً من جهة العميل؟",
        answer: "يجري تنفيذ وحدات الـ Front بشكل تدريجي. عرض المتاجر والمنتجات والخدمات متاح، بينما تدفق السلة والشراء الكامل يكتمل على مراحل تالية.",
        icon: ShoppingBag,
    },
];

function FaqPage() {
    return (
        <>
            <Head title="الأسئلة الشائعة" />

            <PublicPageShell
                title="الأسئلة الشائعة"
                description="إجابات مختصرة على أكثر الأسئلة تكرارًا حول المتاجر الحرفية، التوثيق، الشحن، وطريقة تطور المنصة."
                badgeLabel="مركز المساعدة"
                badgeIcon={HelpCircle}
                breadcrumbs={[{ title: "الأسئلة الشائعة" }]}
                actions={
                    <Button asChild>
                        <Link href={frontCraftsmenIndex()}>
                            ابدأ من دليل الحرفيين
                        </Link>
                    </Button>
                }
            >
                <section className="grid gap-5">
                    {faqItems.map((item, index) => (
                        <Card
                            key={item.question}
                            className="rounded-3xl border-border/70"
                        >
                            <CardContent className="grid gap-5 p-6 md:grid-cols-[auto_1fr]">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                                        <item.icon className="size-6" />
                                    </div>
                                    <span className="text-sm font-semibold text-amber-700">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-xl font-semibold">
                                        {item.question}
                                    </h2>
                                    <p className="text-sm leading-8 text-muted-foreground">
                                        {item.answer}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <Card className="rounded-3xl border-border/70">
                    <CardHeader>
                        <CardTitle className="text-2xl">
                            هل لديك سؤال آخر؟
                        </CardTitle>
                        <CardDescription className="text-sm leading-7">
                            يمكنك العودة لاحقًا مع تطور الوحدات الأمامية، فهذه
                            الصفحة ستتوسع كلما اكتملت أجزاء أكثر من تجربة
                            العميل.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </PublicPageShell>
        </>
    );
}

FaqPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default FaqPage;
