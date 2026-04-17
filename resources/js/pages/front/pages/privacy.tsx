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
import { LockKeyhole, ShieldCheck, UserRoundCheck } from "lucide-react";
import type { ReactNode } from "react";

const privacySections = [
    {
        title: "البيانات التي نظهرها",
        icon: UserRoundCheck,
        paragraphs: [
            "تعرض المنصة في الواجهة العامة فقط البيانات اللازمة للتعريف بالمتجر الحرفي وخدماته أو منتجاته، مثل الاسم، الوصف، التخصص، التقييمات، وبعض وسائل التواصل أو سياسات الشحن عندما يقرر الحرفي نشرها.",
            "لا يفترض أن تُعرض أي بيانات تشغيلية أو داخلية لا تخدم تجربة العميل العامة.",
        ],
    },
    {
        title: "حماية المعلومات",
        icon: ShieldCheck,
        paragraphs: [
            "نعمل على تقليل البيانات الظاهرة للعامة إلى الحد المفيد فقط، مع الفصل بين ما يخص لوحة إدارة الحرفي وما يخص الصفحات العامة.",
            "استمرار تطوير الواجهة العامة يشمل تحسين طريقة عرض البيانات، وضبط ما ينبغي أن يكون عامًا وما ينبغي أن يبقى داخل المسارات التشغيلية.",
        ],
    },
    {
        title: "التحديثات المستقبلية",
        icon: LockKeyhole,
        paragraphs: [
            "هذه الصفحة تمثل سياسة خصوصية تمهيدية لمرحلة التطوير الحالية، وسيتم توسيعها كلما اكتملت وحدات الطلب، السلة، والدفع من جهة العميل.",
            "أي تحديثات جوهرية على تدفق البيانات أو صلاحيات العرض ستنعكس هنا بصياغة أوضح وأكثر تفصيلاً.",
        ],
    },
];

function PrivacyPage() {
    return (
        <>
            <Head title="سياسة الخصوصية" />

            <PublicPageShell
                title="سياسة الخصوصية"
                description="نعرض هنا المبادئ العامة المرتبطة ببيانات المتاجر الحرفية في الواجهة العامة، مع مراعاة أن المنصة ما زالت تتوسع تدريجيًا في وحداتها الأمامية."
                badgeLabel="بيانات الاستخدام العام"
                badgeIcon={LockKeyhole}
                breadcrumbs={[{ title: "سياسة الخصوصية" }]}
            >
                <section className="grid gap-5">
                    {privacySections.map((section) => (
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
                                            إطار عام قابل للتفصيل لاحقًا.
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

PrivacyPage.layout = (page: ReactNode) => <GuestLayout>{page}</GuestLayout>;

export default PrivacyPage;
