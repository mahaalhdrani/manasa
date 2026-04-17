import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
    SubscriptionPackage,
    SubscriptionPackageOption,
} from "@/types/models/subscription";
import { Check, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

const currencyFormatter = new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
});

function formatCurrency(value: number): string {
    return `${currencyFormatter.format(value)} ر.س`;
}

interface PackageOptionCardProps {
    option: SubscriptionPackageOption;
    isRecommended?: boolean;
    isCurrent?: boolean;
    isSelected?: boolean;
    onSelect?: (value: SubscriptionPackage) => void;
    footer?: ReactNode;
}

export default function PackageOptionCard({
    option,
    isRecommended = false,
    isCurrent = false,
    isSelected = false,
    onSelect,
    footer,
}: PackageOptionCardProps) {
    const shouldShowFooter = footer !== undefined || onSelect !== undefined;

    return (
        <Card
            className={cn(
                "h-full rounded-3xl border-border/70 transition hover:-translate-y-1 hover:shadow-lg",
                isSelected && "border-amber-300 bg-amber-50/50 shadow-sm",
            )}
        >
            <CardHeader className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                            {isRecommended ? (
                                <Badge className="gap-1">
                                    <Sparkles className="size-3.5" />
                                    موصى بها
                                </Badge>
                            ) : null}
                            {isCurrent ? (
                                <Badge variant="outline">الباقة الحالية</Badge>
                            ) : null}
                        </div>

                        <CardTitle className="text-xl">
                            {option.label}
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                            {option.description}
                        </CardDescription>
                    </div>

                    <div className="rounded-2xl bg-amber-50 px-3 py-3 text-right">
                        <p className="text-xs text-amber-700">
                            لكل {option.duration_days} يوم
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-amber-900">
                            {formatCurrency(option.amount)}
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="rounded-2xl border bg-muted/20 p-4 text-sm text-muted-foreground">
                    عدد المزايا: {option.features.length}
                </div>

                <div className="grid gap-3">
                    {option.features.map((feature) => (
                        <div
                            key={`${option.value}-${feature}`}
                            className="flex items-start gap-3 rounded-2xl border bg-muted/20 px-4 py-3 text-sm"
                        >
                            <span className="mt-0.5 rounded-full bg-emerald-100 p-1 text-emerald-700">
                                <Check className="size-3.5" />
                            </span>
                            <span className="leading-6">{feature}</span>
                        </div>
                    ))}
                </div>
            </CardContent>

            <div className="px-6 pb-6">
                {shouldShowFooter
                    ? (footer ?? (
                          <Button
                              type="button"
                              className="w-full"
                              variant={isSelected ? "default" : "outline"}
                              onClick={() => onSelect?.(option.value)}
                          >
                              {isSelected
                                  ? "تم اختيار هذه الباقة"
                                  : "اختيار هذه الباقة"}
                          </Button>
                      ))
                    : null}
            </div>
        </Card>
    );
}
