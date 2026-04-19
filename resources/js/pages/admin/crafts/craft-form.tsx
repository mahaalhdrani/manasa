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
import {
    adminCraftsEdit,
    adminCraftsIndex,
} from "@/routes";
import type { AdminCraftFormValues } from "@/types/models/admin-craft";
import { Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { useEffect } from "react";

interface CraftFormProps {
    mode: "create" | "edit";
    submitUrl: string;
    parentOptions: Array<{
        value: string;
        label: string;
    }>;
    initialValues?: AdminCraftFormValues | null;
}

const defaultValues: AdminCraftFormValues = {
    name: "",
    slug: "",
    parent_id: "",
    path: "",
};

export default function CraftForm({
    mode,
    submitUrl,
    parentOptions,
    initialValues,
}: CraftFormProps) {
    const form = useForm<AdminCraftFormValues>(initialValues ?? defaultValues);

    useEffect(() => {
        form.setData(initialValues ?? defaultValues);
    }, [initialValues]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (mode === "create") {
            form.post(submitUrl);
            return;
        }

        form.put(submitUrl);
    };

    const cancelHref =
        mode === "edit" && initialValues?.id
            ? adminCraftsEdit(initialValues.id)
            : adminCraftsIndex();

    return (
        <Card className="rounded-3xl border-border/70">
            <CardHeader className="space-y-3">
                <CardTitle className="text-2xl">
                    {mode === "create" ? "إضافة حرفة جديدة" : "تعديل الحرفة"}
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                    {mode === "create"
                        ? "أضف حرفة رئيسية أو فرعية لتسهيل تصنيف المنتجات والخدمات داخل المنصة."
                        : "حدّث اسم الحرفة أو المسار التنظيمي الخاص بها مع الحفاظ على الربط الحالي للعناصر المرتبطة."}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                اسم الحرفة
                            </span>
                            <Input
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData("name", event.target.value)
                                }
                                placeholder="مثال: نجارة"
                            />
                            {form.errors.name ? (
                                <p className="text-xs text-destructive">
                                    {form.errors.name}
                                </p>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                الرابط المختصر `slug`
                            </span>
                            <Input
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData("slug", event.target.value)
                                }
                                dir="ltr"
                                placeholder="woodworking"
                            />
                            <p className="text-xs text-muted-foreground">
                                يمكن تركه فارغًا ليتم توليده تلقائيًا من الاسم.
                            </p>
                            {form.errors.slug ? (
                                <p className="text-xs text-destructive">
                                    {form.errors.slug}
                                </p>
                            ) : null}
                        </label>

                        <label className="space-y-2 md:col-span-2">
                            <span className="text-sm font-medium">
                                الحرفة الأب
                            </span>
                            <Select
                                value={form.data.parent_id || "none"}
                                onValueChange={(value) =>
                                    form.setData(
                                        "parent_id",
                                        value === "none" ? "" : value,
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="بدون حرفة أب" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        بدون حرفة أب
                                    </SelectItem>
                                    {parentOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.errors.parent_id ? (
                                <p className="text-xs text-destructive">
                                    {form.errors.parent_id}
                                </p>
                            ) : null}
                        </label>

                        {initialValues?.path ? (
                            <div className="rounded-2xl border bg-muted/20 px-4 py-4 md:col-span-2">
                                <p className="text-sm text-muted-foreground">
                                    المسار الحالي
                                </p>
                                <p className="mt-2 font-medium" dir="ltr">
                                    {initialValues.path}
                                </p>
                            </div>
                        ) : null}
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Button type="submit" size="lg" disabled={form.processing}>
                            {mode === "create"
                                ? "حفظ الحرفة"
                                : "تحديث الحرفة"}
                        </Button>
                        <Button variant="outline" size="lg" asChild>
                            <Link href={cancelHref}>إلغاء</Link>
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
