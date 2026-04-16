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
import { craftsmanProductsIndex } from "@/routes";
import type {
    CraftOption,
    CraftsmanProduct,
    ProductAttribute,
    ProductFormValues,
    ProductImage,
} from "@/types/models/product";
import { Link } from "@inertiajs/react";
import { CirclePlus, ImagePlus, Star, Trash2 } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

interface ImagePreview {
    name: string;
    url: string;
}

interface ProductFormProps {
    title: string;
    description: string;
    submitLabel: string;
    crafts: CraftOption[];
    storeName?: string;
    currentImages?: ProductImage[];
    data: ProductFormValues;
    errors: Partial<Record<string, string>>;
    processing: boolean;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    setData: <K extends keyof ProductFormValues>(
        key: K,
        value: ProductFormValues[K],
    ) => void;
}

export function buildProductFormValues(
    product?: CraftsmanProduct,
): ProductFormValues {
    return {
        title: product?.title ?? "",
        description: product?.description ?? "",
        craft_id: product?.craft.id ? String(product.craft.id) : "",
        price: product ? String(product.price) : "",
        stock: product ? String(product.stock) : "0",
        preparation_days: product ? String(product.preparation_days) : "0",
        attributes:
            product?.attributes !== undefined && product.attributes.length > 0
                ? product.attributes
                : [{ name: "", value: "" }],
        images: [],
        existing_image_ids:
            product?.images.map((image) => String(image.id)) ?? [],
        primary_existing_image_id:
            product?.images.find((image) => image.is_primary)?.id !== undefined
                ? String(
                      product.images.find((image) => image.is_primary)?.id,
                  )
                : "",
        primary_new_image_index: "",
        is_active: product?.is_active ?? true,
    };
}

export default function ProductForm({
    title,
    description,
    submitLabel,
    crafts,
    storeName,
    currentImages = [],
    data,
    errors,
    processing,
    onSubmit,
    setData,
}: ProductFormProps) {
    const [newImagePreviews, setNewImagePreviews] = useState<ImagePreview[]>([]);

    useEffect(() => {
        const previews = data.images.map((imageFile) => ({
            name: imageFile.name,
            url: URL.createObjectURL(imageFile),
        }));

        setNewImagePreviews(previews);

        return () => {
            previews.forEach((preview) => URL.revokeObjectURL(preview.url));
        };
    }, [data.images]);

    const updateAttribute = (
        index: number,
        field: keyof ProductAttribute,
        value: string,
    ) => {
        const nextAttributes = [...data.attributes];
        nextAttributes[index] = {
            ...nextAttributes[index],
            [field]: value,
        };

        setData("attributes", nextAttributes);
    };

    const addAttribute = () => {
        setData("attributes", [...data.attributes, { name: "", value: "" }]);
    };

    const removeAttribute = (index: number) => {
        const nextAttributes = data.attributes.filter(
            (_attribute, attributeIndex) => attributeIndex !== index,
        );

        setData(
            "attributes",
            nextAttributes.length > 0
                ? nextAttributes
                : [{ name: "", value: "" }],
        );
    };

    const appendImages = (event: ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(event.target.files ?? []);

        if (selectedFiles.length === 0) {
            return;
        }

        setData("images", [...data.images, ...selectedFiles]);
        event.target.value = "";
    };

    const removeNewImage = (imageIndex: number) => {
        const nextImages = data.images.filter(
            (_imageFile, currentImageIndex) => currentImageIndex !== imageIndex,
        );

        setData("images", nextImages);

        if (data.primary_new_image_index === "") {
            return;
        }

        const currentPrimaryIndex = Number(data.primary_new_image_index);

        if (currentPrimaryIndex === imageIndex) {
            setData("primary_new_image_index", "");
            return;
        }

        if (currentPrimaryIndex > imageIndex) {
            setData(
                "primary_new_image_index",
                String(currentPrimaryIndex - 1),
            );
        }
    };

    const visibleExistingImages = currentImages.filter((image) =>
        data.existing_image_ids.includes(String(image.id)),
    );

    const removeExistingImage = (imageId: number) => {
        setData(
            "existing_image_ids",
            data.existing_image_ids.filter(
                (currentImageId) => currentImageId !== String(imageId),
            ),
        );

        if (data.primary_existing_image_id === String(imageId)) {
            setData("primary_existing_image_id", "");
        }
    };

    const markExistingImageAsPrimary = (imageId: number) => {
        setData("primary_existing_image_id", String(imageId));
        setData("primary_new_image_index", "");
    };

    const markNewImageAsPrimary = (imageIndex: number) => {
        setData("primary_new_image_index", String(imageIndex));
        setData("primary_existing_image_id", "");
    };

    const attributeError = (
        index: number,
        field: keyof ProductAttribute,
    ): string | undefined => errors[`attributes.${index}.${field}`];

    return (
        <Card className="rounded-3xl border-border/70">
            <CardHeader className="space-y-2">
                <CardTitle className="text-2xl">{title}</CardTitle>
                <CardDescription className="text-sm leading-6">
                    {description}
                </CardDescription>
                {storeName ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        سيتم ربط المنتج بمتجر{" "}
                        <span className="font-semibold">{storeName}</span>.
                    </div>
                ) : null}
            </CardHeader>

            <CardContent>
                <form onSubmit={onSubmit} className="grid gap-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="space-y-2 md:col-span-2">
                            <span className="text-sm font-medium">
                                اسم المنتج
                            </span>
                            <Input
                                value={data.title}
                                onChange={(event) =>
                                    setData("title", event.target.value)
                                }
                                placeholder="مثال: طاولة ضيافة من خشب السدر"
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
                                placeholder="اكتب تفاصيل المنتج والخامات والاستخدام المقترح."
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
                                    <SelectValue placeholder="اختر تصنيف المنتج" />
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
                            <span className="text-sm font-medium">السعر</span>
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={data.price}
                                onChange={(event) =>
                                    setData("price", event.target.value)
                                }
                                placeholder="0.00"
                            />
                            {errors.price ? (
                                <span className="text-xs text-destructive">
                                    {errors.price}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">المخزون</span>
                            <Input
                                type="number"
                                min="0"
                                value={data.stock}
                                onChange={(event) =>
                                    setData("stock", event.target.value)
                                }
                                placeholder="0"
                            />
                            {errors.stock ? (
                                <span className="text-xs text-destructive">
                                    {errors.stock}
                                </span>
                            ) : null}
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">
                                مدة التجهيز بالأيام
                            </span>
                            <Input
                                type="number"
                                min="0"
                                value={data.preparation_days}
                                onChange={(event) =>
                                    setData(
                                        "preparation_days",
                                        event.target.value,
                                    )
                                }
                                placeholder="0"
                            />
                            {errors.preparation_days ? (
                                <span className="text-xs text-destructive">
                                    {errors.preparation_days}
                                </span>
                            ) : null}
                        </label>
                    </div>

                    <section className="space-y-4 rounded-2xl border border-dashed border-border/80 bg-muted/20 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h3 className="font-semibold">صور المنتج</h3>
                                <p className="text-sm text-muted-foreground">
                                    ارفع حتى 8 صور بصيغة JPG أو PNG أو WEBP،
                                    واختر الصورة الرئيسية التي ستظهر في البطاقات
                                    والقوائم.
                                </p>
                            </div>
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium hover:bg-muted">
                                <ImagePlus className="size-4" />
                                إضافة صور
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    multiple
                                    className="hidden"
                                    onChange={appendImages}
                                />
                            </label>
                        </div>

                        {errors.images ? (
                            <span className="text-xs text-destructive">
                                {errors.images}
                            </span>
                        ) : null}

                        {visibleExistingImages.length > 0 ? (
                            <div className="space-y-3">
                                <h4 className="text-sm font-medium">
                                    الصور الحالية
                                </h4>
                                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                    {visibleExistingImages.map((image) => (
                                        <div
                                            key={image.id}
                                            className="overflow-hidden rounded-2xl border bg-background"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden bg-muted">
                                                <img
                                                    src={image.url}
                                                    alt="صورة المنتج"
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="grid gap-2 p-3">
                                                <Button
                                                    type="button"
                                                    variant={
                                                        data.primary_existing_image_id ===
                                                        String(image.id)
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                    size="sm"
                                                    onClick={() =>
                                                        markExistingImageAsPrimary(
                                                            image.id,
                                                        )
                                                    }
                                                >
                                                    <Star className="size-4" />
                                                    {data.primary_existing_image_id ===
                                                    String(image.id)
                                                        ? "الصورة الرئيسية الحالية"
                                                        : "تعيين كرئيسية"}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeExistingImage(
                                                            image.id,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                    حذف
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {newImagePreviews.length > 0 ? (
                            <div className="space-y-3">
                                <h4 className="text-sm font-medium">
                                    الصور الجديدة
                                </h4>
                                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                    {newImagePreviews.map((preview, imageIndex) => (
                                        <div
                                            key={`${preview.name}-${imageIndex}`}
                                            className="overflow-hidden rounded-2xl border bg-background"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden bg-muted">
                                                <img
                                                    src={preview.url}
                                                    alt={preview.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="grid gap-2 p-3">
                                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                                    {preview.name}
                                                </p>
                                                <Button
                                                    type="button"
                                                    variant={
                                                        data.primary_new_image_index ===
                                                        String(imageIndex)
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                    size="sm"
                                                    onClick={() =>
                                                        markNewImageAsPrimary(
                                                            imageIndex,
                                                        )
                                                    }
                                                >
                                                    <Star className="size-4" />
                                                    {data.primary_new_image_index ===
                                                    String(imageIndex)
                                                        ? "ستصبح الرئيسية"
                                                        : "تعيين كرئيسية"}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeNewImage(
                                                            imageIndex,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="size-4" />
                                                    حذف
                                                </Button>
                                                {errors[`images.${imageIndex}`] ? (
                                                    <span className="text-xs text-destructive">
                                                        {
                                                            errors[
                                                                `images.${imageIndex}`
                                                            ]
                                                        }
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {visibleExistingImages.length === 0 &&
                        newImagePreviews.length === 0 ? (
                            <div className="rounded-2xl border border-dashed bg-background px-4 py-8 text-center text-sm text-muted-foreground">
                                لم تتم إضافة صور لهذا المنتج بعد.
                            </div>
                        ) : null}
                    </section>

                    <section className="space-y-4 rounded-2xl border border-dashed border-border/80 bg-muted/20 p-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h3 className="font-semibold">
                                    مواصفات المنتج
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    أضف خصائص مثل الخامة، اللون، المقاس أو
                                    التخصيص.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addAttribute}
                            >
                                <CirclePlus className="size-4" />
                                إضافة خاصية
                            </Button>
                        </div>

                        <div className="grid gap-3">
                            {data.attributes.map((attribute, index) => (
                                <div
                                    key={`attribute-${index}`}
                                    className="grid gap-3 rounded-2xl border bg-background p-4 md:grid-cols-[1fr_1fr_auto]"
                                >
                                    <div className="space-y-2">
                                        <span className="text-sm font-medium">
                                            اسم الخاصية
                                        </span>
                                        <Input
                                            value={attribute.name}
                                            onChange={(event) =>
                                                updateAttribute(
                                                    index,
                                                    "name",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="مثال: الخامة"
                                        />
                                        {attributeError(index, "name") ? (
                                            <span className="text-xs text-destructive">
                                                {attributeError(index, "name")}
                                            </span>
                                        ) : null}
                                    </div>

                                    <div className="space-y-2">
                                        <span className="text-sm font-medium">
                                            القيمة
                                        </span>
                                        <Input
                                            value={attribute.value}
                                            onChange={(event) =>
                                                updateAttribute(
                                                    index,
                                                    "value",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="مثال: خشب سنديان"
                                        />
                                        {attributeError(index, "value") ? (
                                            <span className="text-xs text-destructive">
                                                {attributeError(index, "value")}
                                            </span>
                                        ) : null}
                                    </div>

                                    <div className="flex items-end">
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon-sm"
                                            onClick={() =>
                                                removeAttribute(index)
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                            <span className="sr-only">
                                                حذف الخاصية
                                            </span>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="flex items-center justify-between gap-4 rounded-2xl border bg-background px-4 py-4">
                        <div className="space-y-1">
                            <h3 className="font-semibold">حالة المنتج</h3>
                            <p className="text-sm text-muted-foreground">
                                عند الإيقاف سيبقى المنتج محفوظاً لكنه لن يظهر
                                للعملاء.
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium">
                                {data.is_active ? "مفعل" : "متوقف"}
                            </span>
                            <Switch
                                checked={data.is_active}
                                onCheckedChange={(checked) =>
                                    setData("is_active", checked)
                                }
                            />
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
                            <Link href={craftsmanProductsIndex()}>إلغاء</Link>
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
