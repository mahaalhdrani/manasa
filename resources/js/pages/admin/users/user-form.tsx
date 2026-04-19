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
    adminUsersIndex,
    adminUsersShow,
} from "@/routes";
import type {
    AdminRoleOption,
    AdminUserFormValues,
} from "@/types/models/admin-user";
import { Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import { useEffect } from "react";

interface AdminUserFormProps {
    mode: "create" | "edit";
    submitUrl: string;
    roleOptions: AdminRoleOption[];
    initialValues?: AdminUserFormValues;
}

const defaultValues: AdminUserFormValues = {
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "customer",
    is_active: true,
};

export default function AdminUserForm({
    mode,
    submitUrl,
    roleOptions,
    initialValues,
}: AdminUserFormProps) {
    const { data, setData, post, put, processing, errors } =
        useForm<AdminUserFormValues>(initialValues ?? defaultValues);

    useEffect(() => {
        setData(initialValues ?? defaultValues);
    }, [initialValues, setData]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (mode === "create") {
            post(submitUrl);
            return;
        }

        put(submitUrl);
    };

    const cancelHref =
        mode === "edit" && initialValues?.id
            ? adminUsersShow(initialValues.id)
            : adminUsersIndex();

    return (
        <Card className="rounded-3xl border-border/70">
            <CardHeader className="space-y-3">
                <CardTitle className="text-2xl">
                    {mode === "create"
                        ? "إضافة مستخدم جديد"
                        : "تعديل بيانات المستخدم"}
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                    {mode === "create"
                        ? "أنشئ حسابًا جديدًا وحدد نوعه وحالة التفعيل من نفس الشاشة."
                        : "حدّث بيانات المستخدم، ويمكنك تغيير الدور أو تعليق الحساب عند الحاجة."}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                الاسم الكامل
                            </span>
                            <Input
                                value={data.name}
                                onChange={(event) =>
                                    setData("name", event.target.value)
                                }
                                placeholder="مثال: محمد الأحمد"
                            />
                            {errors.name ? (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                البريد الإلكتروني
                            </span>
                            <Input
                                type="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData("email", event.target.value)
                                }
                                placeholder="name@example.com"
                                dir="ltr"
                            />
                            {errors.email ? (
                                <p className="text-xs text-destructive">
                                    {errors.email}
                                </p>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                رقم الهاتف
                            </span>
                            <Input
                                value={data.phone}
                                onChange={(event) =>
                                    setData("phone", event.target.value)
                                }
                                placeholder="9665xxxxxxxx"
                                dir="ltr"
                            />
                            {errors.phone ? (
                                <p className="text-xs text-destructive">
                                    {errors.phone}
                                </p>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                {mode === "create"
                                    ? "كلمة المرور"
                                    : "كلمة المرور الجديدة"}
                            </span>
                            <Input
                                type="password"
                                value={data.password}
                                onChange={(event) =>
                                    setData("password", event.target.value)
                                }
                                placeholder={
                                    mode === "create"
                                        ? "8 أحرف على الأقل"
                                        : "اتركها فارغة للإبقاء عليها"
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                {mode === "create"
                                    ? "سيتم حفظ كلمة المرور مباشرة لهذا الحساب."
                                    : "لن يتم تغيير كلمة المرور إذا تركت الحقل فارغًا."}
                            </p>
                            {errors.password ? (
                                <p className="text-xs text-destructive">
                                    {errors.password}
                                </p>
                            ) : null}
                        </label>
                    </div>

                    <div className="grid gap-4 md:grid-cols-[240px_1fr]">
                        <label className="space-y-2">
                            <span className="text-sm font-medium">الدور</span>
                            <Select
                                value={data.role}
                                onValueChange={(value) =>
                                    setData(
                                        "role",
                                        value as AdminUserFormValues["role"],
                                    )
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {roleOptions.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.role ? (
                                <p className="text-xs text-destructive">
                                    {errors.role}
                                </p>
                            ) : null}
                        </label>

                        <div className="rounded-2xl border bg-muted/20 px-4 py-4">
                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    className="mt-1 h-4 w-4 rounded border"
                                    checked={data.is_active}
                                    onChange={(event) =>
                                        setData(
                                            "is_active",
                                            event.target.checked,
                                        )
                                    }
                                />
                                <span className="space-y-1">
                                    <span className="block text-sm font-medium">
                                        تفعيل الحساب
                                    </span>
                                    <span className="block text-sm leading-6 text-muted-foreground">
                                        عند إيقاف الحساب، سيبقى ظاهرًا في الإدارة
                                        لكن لن يستطيع صاحبه استخدام المنصة
                                        بشكل طبيعي.
                                    </span>
                                </span>
                            </label>
                            {errors.is_active ? (
                                <p className="mt-2 text-xs text-destructive">
                                    {errors.is_active}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Button type="submit" size="lg" disabled={processing}>
                            {mode === "create"
                                ? "حفظ المستخدم"
                                : "تحديث البيانات"}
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
