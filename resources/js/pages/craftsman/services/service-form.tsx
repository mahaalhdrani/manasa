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
import { Switch } from "@/components/ui/switch";
import { craftsmanServicesIndex } from "@/routes";
import type {
    CraftsmanService,
    ServiceCraftOption,
    ServiceFormValues,
    ServicePriceType,
    ServicePriceTypeOption,
} from "@/types/models/service";
import { Link } from "@inertiajs/react";
import { Clock3, HandCoins, Store } from "lucide-react";
import type { FormEvent } from "react";

interface ServiceFormProps {
    title: string;
    description: string;
    submitLabel: string;
    crafts: ServiceCraftOption[];
    priceTypeOptions: ServicePriceTypeOption[];
    storeName?: string;
    data: ServiceFormValues;
    errors: Partial<Record<string, string>>;
    processing: boolean;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    setData: <K extends keyof ServiceFormValues>(
        key: K,
        value: ServiceFormValues[K],
    ) => void;
}

const priceTypeDescriptions: Record<ServicePriceType, string> = {
    fixed: "اعرض سعراً ثابتاً للخدمة كاملة مهما كانت مدة التنفيذ.",
    hourly: "استخدم هذا الخيار عندما تعتمد التكلفة على عدد الساعات المنفذة.",
    negotiable: "اعرض سعراً ابتدائياً يفتح باب التفاوض مع العميل قبل التنفيذ.",
};

export function buildServiceFormValues(
    service?: CraftsmanService,
): ServiceFormValues {
    return {
        title: service?.title ?? "",
        description: service?.description ?? "",
        craft_id: service?.craft.id ? String(service.craft.id) : "",
        price_type: service?.price_type ?? "fixed",
        base_price: service ? String(service.base_price) : "",
        duration_minutes: service ? String(service.duration_minutes) : "60",
        is_active: service?.is_active ?? true,
    };
}

export default function ServiceForm({
    title,
    description,
    submitLabel,
    crafts,
    priceTypeOptions,
    storeName,
    data,
    errors,
    processing,
    onSubmit,
    setData,
}: ServiceFormProps) {
    return (
        <Card className="rounded-3xl border-border/70">
            <CardHeader className="space-y-2">
                <CardTitle className="text-2xl">{title}</CardTitle>
                <CardDescription className="text-sm leading-6">
                    {description}
                </CardDescription>
                {storeName ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        سيتم ربط الخدمة بمتجر{" "}
                        <span className="font-semibold">{storeName}</span>.
                    </div>
                ) : null}
            </CardHeader>

            <CardContent>
                <form onSubmit={onSubmit} className="grid gap-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="space-y-2 md:col-span-2">
                            <span className="text-sm font-medium">
                                اسم الخدمة
                            </span>
                            <Input
                                value={data.title}
                                onChange={(event) =>
                                    setData("title", event.target.value)
                                }
                                placeholder="مثال: تصميم وتنفيذ رف خشبي مخصص"
                            />
                            {errors.title ? (
                                <span className="text-xs text-destructive">
                                    {errors.title}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2 md:col-span-2">
                            <span className="text-sm font-medium">الوصف</span>
                            <textarea
                                className="min-h-32 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                value={data.description}
                                onChange={(event) =>
                                    setData("description", event.target.value)
                                }
                                placeholder="اشرح ما الذي تتضمنه الخدمة، وما الذي سيحصل عليه العميل، وأي تفاصيل مهمة قبل الطلب."
                            />
                            {errors.description ? (
                                <span className="text-xs text-destructive">
                                    {errors.description}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">الحرفة</span>
                            <Select
                                value={data.craft_id}
                                onValueChange={(value) =>
                                    setData("craft_id", value)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="اختر تصنيف الخدمة" />
                                </SelectTrigger>
                                <SelectContent>
                                    {crafts.map((craft) => (
                                        <SelectItem
                                            key={craft.id}
                                            value={String(craft.id)}
                                        >
                                            {craft.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.craft_id ? (
                                <span className="text-xs text-destructive">
                                    {errors.craft_id}
                                </span>
                            ) : null}
                            {crafts.length === 0 ? (
                                <span className="text-xs text-amber-700">
                                    لا توجد تصنيفات متاحة حالياً.
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                نوع التسعير
                            </span>
                            <Select
                                value={data.price_type}
                                onValueChange={(value) =>
                                    setData(
                                        "price_type",
                                        value as ServicePriceType,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {priceTypeOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-xs text-muted-foreground">
                                {priceTypeDescriptions[data.price_type]}
                            </span>
                            {errors.price_type ? (
                                <span className="text-xs text-destructive">
                                    {errors.price_type}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                السعر الأساسي
                            </span>
                            <div className="relative">
                                <HandCoins className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.base_price}
                                    onChange={(event) =>
                                        setData(
                                            "base_price",
                                            event.target.value,
                                        )
                                    }
                                    placeholder="0.00"
                                    className="pr-10"
                                />
                            </div>
                            {errors.base_price ? (
                                <span className="text-xs text-destructive">
                                    {errors.base_price}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                مدة التنفيذ بالدقائق
                            </span>
                            <div className="relative">
                                <Clock3 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="number"
                                    min="15"
                                    step="15"
                                    value={data.duration_minutes}
                                    onChange={(event) =>
                                        setData(
                                            "duration_minutes",
                                            event.target.value,
                                        )
                                    }
                                    placeholder="60"
                                    className="pr-10"
                                />
                            </div>
                            <span className="text-xs text-muted-foreground">
                                مثال: 60 دقيقة للاستشارة، أو 1440 دقيقة ليوم
                                كامل.
                            </span>
                            {errors.duration_minutes ? (
                                <span className="text-xs text-destructive">
                                    {errors.duration_minutes}
                                </span>
                            ) : null}
                        </label>
                    </div>

                    <section className="grid gap-4 rounded-2xl border border-dashed border-border/80 bg-muted/20 p-4 md:grid-cols-2">
                        <div className="rounded-2xl border bg-background px-4 py-4">
                            <p className="inline-flex items-center gap-2 text-sm font-medium">
                                <Store className="size-4 text-amber-700" />
                                ملاحظة العرض
                            </p>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                يمكنك تعديل السعر أو نوع التسعير أو حالة الإتاحة
                                في أي وقت لاحقاً من صفحة تفاصيل الخدمة.
                            </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 rounded-2xl border bg-background px-4 py-4">
                            <div className="space-y-1">
                                <h3 className="font-semibold">حالة الخدمة</h3>
                                <p className="text-sm text-muted-foreground">
                                    عند الإيقاف ستبقى محفوظة لكنها لن تكون متاحة
                                    للعملاء.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium">
                                    {data.is_active ? "مفعلة" : "متوقفة"}
                                </span>
                                <Switch
                                    checked={data.is_active}
                                    onCheckedChange={(checked) =>
                                        setData("is_active", checked)
                                    }
                                />
                            </div>
                        </div>
                    </section>

                    {errors.is_active ? (
                        <span className="text-xs text-destructive">
                            {errors.is_active}
                        </span>
                    ) : null}

                    <div className="flex flex-wrap gap-3">
                        <Button
                            type="submit"
                            size="lg"
                            disabled={processing || crafts.length === 0}
                        >
                            {submitLabel}
                        </Button>
                        <Button variant="outline" size="lg" asChild>
                            <Link href={craftsmanServicesIndex()}>إلغاء</Link>
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
