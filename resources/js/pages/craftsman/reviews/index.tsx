import PaginationArabic from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import AppLayout from "@/layouts/app-layout";
import {
    craftsmanOrdersIndex,
    craftsmanReviewsIndex,
    craftsmanReviewsShow,
} from "@/routes";
import type { BreadcrumbItem } from "@/types";
import type {
    CraftsmanReviewSummary,
    ReviewsIndexPageProps,
} from "@/types/models/review";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    CheckCircle2,
    Clock3,
    Eye,
    MessageCircleMore,
    Search,
    ShoppingCart,
    Star,
    Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";

const breadcrumbs: BreadcrumbItem[] = [
    { title: "لوحة التحكم", href: "/dashboard" },
    { title: "تقييمات الحرفي", href: craftsmanReviewsIndex() },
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
                    key={`star-${rating}-${index}`}
                    className={`size-4 ${
                        index < rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                    }`}
                />
            ))}
        </div>
    );
}

function ReviewCard({ review }: { review: CraftsmanReviewSummary }) {
    return (
        <Card className="h-full rounded-3xl border-border/70 transition hover:-translate-y-1 hover:shadow-lg">
            <CardHeader className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">
                                {review.reviewed_item.type_label}
                            </Badge>
                            <Badge
                                variant={
                                    review.has_reply ? "default" : "secondary"
                                }
                            >
                                {review.has_reply ? "تم الرد" : "بانتظار الرد"}
                            </Badge>
                        </div>

                        <CardTitle className="text-lg leading-7">
                            {review.reviewed_item.title}
                        </CardTitle>
                        <CardDescription className="text-sm">
                            بواسطة {review.reviewer.name}
                        </CardDescription>
                    </div>

                    <div className="space-y-2 rounded-2xl bg-amber-50 px-3 py-2 text-right">
                        <p className="text-xs text-amber-700">التقييم</p>
                        <div className="flex items-center justify-end gap-2">
                            <span className="font-semibold text-amber-900">
                                {review.rating}/5
                            </span>
                            <RatingStars rating={review.rating} />
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="rounded-2xl border bg-muted/20 px-4 py-4 text-sm leading-7 text-muted-foreground">
                    {review.comment_excerpt || review.comment}
                </div>

                <div className="grid gap-3 rounded-2xl border bg-muted/20 p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <ShoppingCart className="size-4" />
                            الطلب
                        </span>
                        <span className="font-medium">
                            #{review.order.id ?? "غير متوفر"}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Clock3 className="size-4" />
                            تاريخ التقييم
                        </span>
                        <span className="font-medium">
                            {formatDate(review.created_at)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <Wrench className="size-4" />
                            قيمة الطلب
                        </span>
                        <span className="font-medium">
                            {formatCurrency(review.order.total_amount)}
                        </span>
                    </div>
                </div>

                {review.has_reply && review.reply_excerpt ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm leading-7 text-emerald-800">
                        <p className="mb-1 font-medium">ردك على التقييم</p>
                        <p>{review.reply_excerpt}</p>
                    </div>
                ) : null}

                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={craftsmanReviewsShow(review.id)}>
                            <Eye className="size-4" />
                            عرض التفاصيل
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function CraftsmanReviewsIndexPage() {
    const {
        reviews,
        filters: initialFilters,
        summary,
        rating_options,
        rating_breakdown,
        flash,
    } = usePage<ReviewsIndexPageProps>().props;
    const [filters, setFilters] = useState(initialFilters);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        setFilters(initialFilters);
    }, [initialFilters]);

    const applyFilters = () => {
        startTransition(() => {
            router.get(
                craftsmanReviewsIndex(),
                {
                    search: filters.search || undefined,
                    rating:
                        filters.rating === "all" ? undefined : filters.rating,
                    reply_status:
                        filters.reply_status === "all"
                            ? undefined
                            : filters.reply_status,
                    target_type:
                        filters.target_type === "all"
                            ? undefined
                            : filters.target_type,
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
        const clearedFilters = {
            search: "",
            rating: "all" as const,
            reply_status: "all" as const,
            target_type: "all" as const,
        };

        setFilters(clearedFilters);
        startTransition(() => {
            router.get(
                craftsmanReviewsIndex(),
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    replace: true,
                },
            );
        });
    };

    const hasReviews = reviews.data.length > 0;
    const summaryCards = [
        {
            label: "إجمالي التقييمات",
            value: summary.total_reviews,
            icon: MessageCircleMore,
        },
        {
            label: "متوسط التقييم",
            value: summary.average_rating.toFixed(1),
            icon: Star,
        },
        {
            label: "بانتظار الرد",
            value: summary.pending_replies,
            icon: Clock3,
        },
        {
            label: "تم الرد عليها",
            value: summary.replied_reviews,
            icon: CheckCircle2,
        },
        {
            label: "خمس نجوم",
            value: summary.five_star_reviews,
            icon: Star,
        },
    ];

    const maxBreakdownCount = Math.max(
        ...rating_breakdown.map((entry) => entry.count),
        1,
    );

    return (
        <>
            <Head title="تقييمات الحرفي" />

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
                    <div className="space-y-2">
                        <h1 className="text-3xl font-semibold">التقييمات</h1>
                        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                            راجع آراء العملاء حول منتجاتك وخدماتك، وتابع
                            التقييمات التي تحتاج إلى رد منك لتحافظ على تجربة
                            احترافية داخل متجرك.
                        </p>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {summaryCards.map((item) => (
                            <Card
                                key={item.label}
                                className="rounded-2xl border-border/70"
                            >
                                <CardContent className="flex items-center gap-4 p-5">
                                    <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                                        <item.icon className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-semibold">
                                            {item.value}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.label}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
                    <div className="rounded-3xl border bg-card p-6">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                applyFilters();
                            }}
                            className="grid gap-4 xl:grid-cols-[1fr_160px_180px_180px_auto_auto]"
                        >
                            <label className="space-y-2">
                                <span className="text-sm font-medium">
                                    بحث سريع
                                </span>
                                <div className="relative">
                                    <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={filters.search}
                                        onChange={(event) =>
                                            setFilters((currentFilters) => ({
                                                ...currentFilters,
                                                search: event.target.value,
                                            }))
                                        }
                                        placeholder="ابحث باسم العميل أو التقييم أو رقم الطلب"
                                        className="pr-10"
                                    />
                                </div>
                            </label>

                            <label className="space-y-2">
                                <span className="text-sm font-medium">
                                    التقييم
                                </span>
                                <Select
                                    value={filters.rating}
                                    onValueChange={(value) =>
                                        setFilters((currentFilters) => ({
                                            ...currentFilters,
                                            rating: value as ReviewsIndexPageProps["filters"]["rating"],
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            الكل
                                        </SelectItem>
                                        {rating_options.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </label>

                            <label className="space-y-2">
                                <span className="text-sm font-medium">
                                    حالة الرد
                                </span>
                                <Select
                                    value={filters.reply_status}
                                    onValueChange={(value) =>
                                        setFilters((currentFilters) => ({
                                            ...currentFilters,
                                            reply_status:
                                                value as ReviewsIndexPageProps["filters"]["reply_status"],
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            الكل
                                        </SelectItem>
                                        <SelectItem value="pending">
                                            بانتظار الرد
                                        </SelectItem>
                                        <SelectItem value="replied">
                                            تم الرد
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </label>

                            <label className="space-y-2">
                                <span className="text-sm font-medium">
                                    النوع
                                </span>
                                <Select
                                    value={filters.target_type}
                                    onValueChange={(value) =>
                                        setFilters((currentFilters) => ({
                                            ...currentFilters,
                                            target_type:
                                                value as ReviewsIndexPageProps["filters"]["target_type"],
                                        }))
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            الكل
                                        </SelectItem>
                                        <SelectItem value="product">
                                            منتجات
                                        </SelectItem>
                                        <SelectItem value="service">
                                            خدمات
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </label>

                            <div className="flex items-end">
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={isPending}
                                >
                                    تطبيق
                                </Button>
                            </div>

                            <div className="flex items-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    disabled={isPending}
                                    onClick={resetFilters}
                                >
                                    إعادة ضبط
                                </Button>
                            </div>
                        </form>
                    </div>

                    <Card className="rounded-3xl border-border/70">
                        <CardHeader>
                            <CardTitle>توزيع النجوم</CardTitle>
                            <CardDescription>
                                نظرة سريعة على توزيع تقييمات العملاء.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {rating_breakdown.map((entry) => (
                                <div key={`breakdown-${entry.rating}`}>
                                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                        <span className="inline-flex items-center gap-2 font-medium">
                                            <Star className="size-4 fill-amber-400 text-amber-400" />
                                            {entry.rating} نجوم
                                        </span>
                                        <span className="text-muted-foreground">
                                            {entry.count}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-amber-400 transition-all"
                                            style={{
                                                width: `${(entry.count / maxBreakdownCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                {hasReviews ? (
                    <>
                        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {reviews.data.map((review) => (
                                <ReviewCard key={review.id} review={review} />
                            ))}
                        </section>

                        <section className="rounded-3xl border bg-card p-5">
                            <PaginationArabic meta={reviews} />
                        </section>
                    </>
                ) : (
                    <section className="rounded-3xl border border-dashed bg-card px-6 py-12 text-center">
                        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
                            <div className="rounded-full bg-amber-100 p-4 text-amber-700">
                                <MessageCircleMore className="size-7" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                لا توجد تقييمات مطابقة حالياً
                            </h2>
                            <p className="text-sm leading-6 text-muted-foreground">
                                لم تصل تقييمات توافق عوامل التصفية الحالية.
                                يمكنك مراجعة طلباتك المكتملة أو مسح البحث لعرض
                                جميع النتائج.
                            </p>
                            <div className="flex flex-wrap justify-center gap-3">
                                <Button variant="outline" asChild>
                                    <Link href={craftsmanOrdersIndex()}>
                                        <ShoppingCart className="size-4" />
                                        عرض الطلبات
                                    </Link>
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilters}
                                >
                                    مسح التصفية
                                </Button>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

CraftsmanReviewsIndexPage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default CraftsmanReviewsIndexPage;
