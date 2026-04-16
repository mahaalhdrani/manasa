import AppLogoIcon from '@/components/app-logo-icon';
import { Link } from '@inertiajs/react';
import { route } from 'ziggy-js';

interface AppLogoProps {
    skipLink?: boolean;
}

export default function AppLogo({ skipLink = false }: AppLogoProps) {
    const content = (
        <div className="flex items-center gap-3">
            <AppLogoIcon className="size-8 text-amber-500" />
            <div className="grid text-right leading-tight">
                <span className="text-sm font-semibold text-foreground">
                    Crafts Platform
                </span>
                <span className="text-xs text-muted-foreground">
                    Control Panel
                </span>
            </div>
        </div>
    );

    if (skipLink) {
        return content;
    }

    return (
        <Link href={route('dashboard')} prefetch>
            {content}
        </Link>
    );
}
