import { useEffect } from 'react';
import { applyAppearance } from '@/hooks/use-appearance';
import type { PageProps } from '@/types/app';

type ThemeSyncSettings = PageProps['appSettings'];

export default function useThemeSync(settings?: ThemeSyncSettings): void {
    useEffect(() => {
        applyAppearance(settings?.theme ?? 'system');

        const nextDirection = settings?.direction ?? 'ltr';
        document.documentElement.dir = nextDirection;

        const nextLanguage = settings?.language ?? 'ar';
        document.documentElement.lang = nextLanguage;
    }, [settings?.direction, settings?.language, settings?.theme]);
}
