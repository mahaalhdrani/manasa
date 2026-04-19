import { Button } from "@/components/ui/button";
import {
    adminSettingsAppearance,
    adminSettingsGeneral,
    adminSettingsNotifications,
    adminSettingsPayment,
} from "@/routes";
import { Link, usePage } from "@inertiajs/react";
import { Bell, CreditCard, Palette, Settings } from "lucide-react";

const links = [
    {
        title: "عام",
        href: adminSettingsGeneral(),
        icon: Settings,
    },
    {
        title: "الدفع",
        href: adminSettingsPayment(),
        icon: CreditCard,
    },
    {
        title: "الإشعارات",
        href: adminSettingsNotifications(),
        icon: Bell,
    },
    {
        title: "المظهر",
        href: adminSettingsAppearance(),
        icon: Palette,
    },
];

export default function SettingsNavigation() {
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
