import { PublicPageShell } from "@/components/front/public-page-shell";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import GuestLayout from "@/layouts/guest-layout";
import { Head } from "@inertiajs/react";
import { FileText, ShieldCheck, Store, Truck } from "lucide-react";
import type { ReactNode } from "react";

const sections = [
    {
        title: "استخدام المنصة",
        icon: FileText,
        paragraphs: [
            "المنصة مخصصة لعرض المتاجر الحرفية ومنتجاتها وخدماتها وتنظيم العلاقة التشغيلية بين الحرفي والعميل.",
            "أي استخدام يسيء إلى الثقة العامة أو يقدّم معلومات مضللة عن المنتجات أو الخدمات أو حالة التوثيق يعد مخالفاً لسياسة الاستخدام.",
        ],
    },
    {
        title: "مسؤولية المتجر",
        icon: Store,
        paragraphs: [
            "كل متجر مسؤول عن دقة المعلومات المنشورة لديه، بما في ذلك وصف المنتجات والخدمات، الأسعار، صور العناصر، وأي سياسات متعلقة بالطلب أو التخصيص.",
            "وجود المتجر في المنصة لا يعني تلقائياً اعتماده النهائي ما لم تظهر شارة التوثيق بوضوح في الواجهة العامة.",
        ],
    },
    {
        title: "الشحن والاستلام",
        icon: Truck,
        paragraphs: [
            "سياسات الشحن والاستلام قد تختلف من متجر إلى آخر، ويُفترض بالعميل مراجعة الملاحظات والسياسات المعروضة داخل صفحة المتجر قبل اتخاذ القرار.",
            "تطوّر المنصة تدريجياً يعني أن بعض أجزاء تجربة الطلب أو الشراء قد تكون في مراحل لاحقة من التنفيذ.",
        ],
    },
    {
        title: "الثقة والبيانات",
        icon: ShieldCheck,
        paragraphs: [
            "نعمل على تقديم تجربة أوضح وأكثر شفافية، لكن يبقى على المستخدم مراجعة بيانات المتجر والتواصل معه عند الحاجة إلى تفاصيل إضافية.",
            "يجوز تحديث شروط الاستخدام كلما تطورت وحدات المنصة أو أضيفت قدرات تشغيلية جديدة.",
        ],
    },
];

function TermsPage() {
    return (
        <>
            <Head title="الشروط والأحكام" />

            <PublicPageShell
                title="الشروط والأحكام"
                description="هذه صفحة تمهيدية توضّح الإطار العام لاستخدام المنصة في مرحلتها الحالية، وتتمدد لاحقاً كلما اكتمل مزيد من وحدات التشغيل والشراء."
                badgeLabel="وثيقة عامة"
                badgeIcon={FileText}
                breadcrumbs={[{ title: "الشروط والأحكام" }]}
            >
                <section className="grid gap-5">
                    {sections.map((section) => (
                        <Card
                            key={section.title}
                            className="rounded-3xl border-border/70"
                        >
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                                        <section.icon className="size-5" />
                                    </div>
                                    <div className="space-y-1">
                                        <CardTitle className="text-2xl">
                                            {section.title}
                                        </CardTitle>
                                        <CardDescription>
                                            بنود مختصرة قابلة للتطوير لاحقاً.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm leading-8 text-muted-foreground">
                                {section.paragraphs.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                            </CardContent>
                        </Card>
                    ))}
                </section>
            </PublicPageShell>
        </>
    );
}

TermsPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default TermsPage;
