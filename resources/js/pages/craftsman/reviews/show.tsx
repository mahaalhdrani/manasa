import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import {
    craftsmanOrdersShow,
    craftsmanProductsShow,
    craftsmanReviewsIndex,
    craftsmanReviewsReply,
    craftsmanServicesShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    ReviewReplyFormValues,
    ReviewShowPageProps,
} from "@/types/models/review";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarDays,
    MessageCircleMore,
    Package,
    ReceiptText,
    SendHorizontal,
    ShoppingCart,
    Star,
    UserRound,
    Wrench,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "تقييمات الحرفي", href: craftsmanReviewsIndex() },
    { title: "تفاصيل التقييم", href: "/craftsman/reviews/show" },
];

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
});

function formatCurrency(value?: number | null): string {
    if (value === null || value === undefined) {
        return "غير متوفر";
    }

    return `${currencyFormatter.format(value)} ر.س`;
}

function formatDate(value?: string | null): string {
    if (!value) {
        return "غير متوفر";
    }

    return dateFormatter.format(new Date(value));
}

function RatingStars({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
                <Star
                    key={`review-star-${rating}-${index}`}
                    className={`size-5 ${
                        index < rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                    }`}
                />
            ))}
        </div>
    );
}

function reviewedItemLink(
    review: ReviewShowPageProps["review"],
): string | null {
    if (
        review.reviewed_item.id === null ||
        review.reviewed_item.id === undefined
    ) {
        return null;
    }

    if (review.reviewed_item.type === "product") {
        return craftsmanProductsShow(review.reviewed_item.id);
    }

    if (review.reviewed_item.type === "service") {
        return craftsmanServicesShow(review.reviewed_item.id);
    }

    return null;
}

function CraftsmanReviewsShowPage() {
    const { review, flash } = usePage<ReviewShowPageProps>().props;
    const form = useForm<ReviewReplyFormValues>({
        reply: review.reply ?? "",
    });

    const itemLink = reviewedItemLink(review);

    const submitReply = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.patch(craftsmanReviewsReply(review.id), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`التقييم #${review.id}`} />

            <div className="space-y-6">
                {flash?.success ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        {flash.success}
                    </div>
                ) : null}

                {flash?.error ? (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {flash.error}
                    </div>
                ) : null}

                <section className="rounded-3xl border bg-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline">
                                    {review.reviewed_item.type_label}
                                </Badge>
                                <Badge
                                    variant={
                                        review.has_reply
                                            ? "default"
                                            : "secondary"
                                    }
                                >
                                    {review.has_reply
                                        ? "تم الرد"
                                        : "بانتظار الرد"}
                                </Badge>
                            </div>

                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold">
                                    التقييم #{review.id}
                                </h1>
                                <p className="text-sm leading-7 text-muted-foreground">
                                    كتبه العميل{" "}
                                    <span className="font-medium text-foreground">
                                        {review.reviewer.name}
                                    </span>{" "}
                                    على{" "}
                                    <span className="font-medium text-foreground">
                                        {review.reviewed_item.title}
                                    </span>
                                    .
                                </p>
                                <div className="flex flex-wrap items-center gap-3">
                                    <RatingStars rating={review.rating} />
                                    <span className="text-sm font-medium">
                                        {review.rating} من 5
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button variant="outline" asChild>
                                <Link href={craftsmanReviewsIndex()}>
                                    <ArrowLeft className="size-4" />
                                    العودة للتقييمات
                                </Link>
                            </Button>
                            {review.order.id ? (
                                <Button variant="outline" asChild>
                                    <Link
                                        href={craftsmanOrdersShow(
                                            review.order.id,
                                        )}
                                    >
                                        <ShoppingCart className="size-4" />
                                        عرض الطلب
                                    </Link>
                                </Button>
                            ) : null}
                            {itemLink ? (
                                <Button variant="outline" asChild>
                                    <Link href={itemLink}>
                                        {review.reviewed_item.type ===
                                        "product" ? (
                                            <Package className="size-4" />
                                        ) : (
                                            <Wrench className="size-4" />
                                        )}
                                        عرض العنصر
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </section>

                <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="grid gap-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>تعليق العميل</CardTitle>
                                <CardDescription>
                                    النص الأصلي الذي كتبه العميل في التقييم.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-2xl border bg-muted/20 px-5 py-5 text-sm leading-7 text-muted-foreground">
                                    {review.comment}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>
                                    {review.has_reply
                                        ? "تحديث الرد"
                                        : "الرد على التقييم"}
                                </CardTitle>
                                <CardDescription>
                                    أضف ردًا مهنيًا يوضح اهتمامك بتجربة العميل.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={submitReply}
                                    className="grid gap-4"
                                >
                                    <label className="space-y-2">
                                        <span className="text-sm font-medium">
                                            نص الرد
                                        </span>
                                        <textarea
                                            className="min-h-36 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                            value={form.data.reply}
                                            onChange={(event) =>
                                                form.setData(
                                                    "reply",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="مثال: شكرًا لك على التقييم، يسعدني سماع ذلك، وسأعمل على تحسين النقطة التي ذكرتها."
                                        />
                                        {form.errors.reply ? (
                                            <span className="text-xs text-destructive">
                                                {form.errors.reply}
                                            </span>
                                        ) : null}
                                    </label>

                                    <div className="flex flex-wrap gap-3">
                                        <Button
                                            type="submit"
                                            disabled={form.processing}
                                        >
                                            <SendHorizontal className="size-4" />
                                            {review.has_reply
                                                ? "حفظ التحديث"
                                                : "إرسال الرد"}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-5">
                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>بيانات التقييم</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <Star className="size-4" />
                                        الدرجة
                                    </span>
                                    <span className="font-medium">
                                        {review.rating} / 5
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        تاريخ التقييم
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(review.created_at)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <MessageCircleMore className="size-4" />
                                        حالة الرد
                                    </span>
                                    <span className="font-medium">
                                        {review.has_reply
                                            ? "تم الرد"
                                            : "بانتظار الرد"}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>العميل</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <UserRound className="size-4" />
                                        الاسم
                                    </span>
                                    <span className="font-medium">
                                        {review.reviewer.name}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ReceiptText className="size-4" />
                                        البريد
                                    </span>
                                    <span className="font-medium">
                                        {review.reviewer.email || "غير متوفر"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ReceiptText className="size-4" />
                                        الهاتف
                                    </span>
                                    <span className="font-medium">
                                        {review.reviewer.phone || "غير متوفر"}
                                    </span>
                                </div>
                                <div className="rounded-2xl border bg-muted/20 px-4 py-3">
                                    <p className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ReceiptText className="size-4" />
                                        العنوان
                                    </p>
                                    <p className="mt-2 font-medium leading-6">
                                        {review.reviewer.address || "غير متوفر"}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-border/70">
                            <CardHeader>
                                <CardTitle>العنصر والطلب</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        {review.reviewed_item.type ===
                                        "product" ? (
                                            <Package className="size-4" />
                                        ) : (
                                            <Wrench className="size-4" />
                                        )}
                                        العنصر
                                    </span>
                                    <span className="font-medium">
                                        {review.reviewed_item.title}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ShoppingCart className="size-4" />
                                        الطلب
                                    </span>
                                    <span className="font-medium">
                                        #{review.order.id || "غير متوفر"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ReceiptText className="size-4" />
                                        حالة الطلب
                                    </span>
                                    <span className="font-medium">
                                        {review.order.status_label ||
                                            "غير متوفرة"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <ReceiptText className="size-4" />
                                        قيمة الطلب
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(
                                            review.order.total_amount,
                                        )}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/20 px-4 py-3">
                                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                                        <CalendarDays className="size-4" />
                                        تاريخ الطلب
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(review.order.created_at)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </div>
        </>
    );
}

CraftsmanReviewsShowPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanReviewsShowPage;
