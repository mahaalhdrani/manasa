import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    craftsmanDashboard,
    craftsmanDashboardAnalytics,
    craftsmanDashboardEarnings,
} from "@/routes";
import { Link, usePage } from "@inertiajs/react";
import { BarChart3, CreditCard, LayoutGrid, Wallet } from "lucide-react";

const items = [
    {
        title: "نظرة عامة",
        href: craftsmanDashboard(),
        icon: LayoutGrid,
        description: "ملخص التشغيل والتنبيهات السريعة.",
    },
    {
        title: "التحليلات",
        href: craftsmanDashboardAnalytics(),
        icon: BarChart3,
        description: "تفصيل الأداء والحالات والتقييمات.",
    },
    {
        title: "الأرباح",
        href: craftsmanDashboardEarnings(),
        icon: Wallet,
        description: "الإيرادات والدفعات ومتوسطات البيع.",
    },
];

export default function DashboardNavigation() {
    const { url } = usePage();

    return (
        <section className="rounded-3xl border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold">لوحة الحرفي</h2>
                    <p className="text-sm text-muted-foreground">
                        راقب أداء متجرك، الطلبات، الاشتراك، والإيرادات من مكان
                        واحد.
                    </p>
                </div>
                <Badge variant="outline" className="gap-2">
                    <CreditCard className="size-4" />
                    مركز التحكم
                </Badge>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
                {items.map((item) => {
                    const isActive =
                        url === item.href || url.startsWith(`${item.href}/`);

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
