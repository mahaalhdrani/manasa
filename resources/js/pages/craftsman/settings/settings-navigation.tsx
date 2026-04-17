import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    craftsmanSettingsProfile,
    craftsmanSettingsShipping,
    craftsmanSettingsStore,
} from "@/routes";
import { Link, usePage } from "@inertiajs/react";
import { Package, Truck, UserRound } from "lucide-react";

const items = [
    {
        title: "الملف المهني",
        href: craftsmanSettingsProfile(),
        icon: UserRound,
        description: "بياناتك المهنية ووسائل التواصل.",
    },
    {
        title: "بيانات المتجر",
        href: craftsmanSettingsStore(),
        icon: Package,
        description: "الاسم العام ووصف المتجر وسياسات الطلبات.",
    },
    {
        title: "الشحن والاستلام",
        href: craftsmanSettingsShipping(),
        icon: Truck,
        description: "رسوم الشحن وخيارات الاستلام وملاحظاته.",
    },
];

export default function SettingsNavigation() {
    const { url } = usePage();

    return (
        <section className="rounded-3xl border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold">إعدادات الحرفي</h2>
                    <p className="text-sm text-muted-foreground">
                        حدّث بياناتك المهنية وإعدادات المتجر من مكان واحد.
                    </p>
                </div>
                <Badge variant="outline">إدارة المتجر</Badge>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
                {items.map((item) => {
                    const isActive = url.startsWith(item.href);

                    return (
                        <Button
                            key={item.href}
                            variant={isActive ? "default" : "outline"}
                            className="h-auto justify-start px-4 py-4"
                            asChild
                        >
                            <Link
                                href={item.href}
                                className="flex w-full items-start gap-3 text-right"
                            >
                                <span className="rounded-2xl bg-background/80 p-2">
                                    <item.icon className="size-5" />
                                </span>
                                <span className="space-y-1">
                                    <span className="block font-medium">
                                        {item.title}
                                    </span>
                                    <span className="block text-xs opacity-80">
                                        {item.description}
                                    </span>
                                </span>
                            </Link>
                        </Button>
                    );
                })}
            </div>
        </section>
    );
}
