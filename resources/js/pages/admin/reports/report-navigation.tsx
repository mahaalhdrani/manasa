import { Button } from "@/components/ui/button";
import {
    adminReportsCraftsmenActivity,
    adminReportsSales,
    adminReportsSubscriptions,
} from "@/routes";
import { Link, usePage } from "@inertiajs/react";
import { BarChart3, BriefcaseBusiness, CreditCard } from "lucide-react";

const links = [
    {
        title: "المبيعات",
        href: adminReportsSales(),
        icon: BarChart3,
    },
    {
        title: "نشاط الحرفيين",
        href: adminReportsCraftsmenActivity(),
        icon: BriefcaseBusiness,
    },
    {
        title: "الاشتراكات",
        href: adminReportsSubscriptions(),
        icon: CreditCard,
    },
];

export default function ReportNavigation() {
    const { url } = usePage();

    return (
        <div className="flex flex-wrap gap-3">
            {links.map((link) => {
                const isActive = url.startsWith(link.href);

                return (
                    <Button
                        key={link.href}
                        variant={isActive ? "default" : "outline"}
                        asChild
                    >
                        <Link href={link.href}>
                            <link.icon className="size-4" />
                            {link.title}
                        </Link>
                    </Button>
                );
            })}
        </div>
    );
}
