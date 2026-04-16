import { useEffect, useState } from 'react';
import type { AppearanceMode } from '@/types/app';

const STORAGE_KEY = 'crafts-platform:appearance';

function getStoredAppearance(): AppearanceMode {
    if (typeof window === 'undefined') {
        return 'system';
    }

    const storedAppearance = window.localStorage.getItem(STORAGE_KEY);

    if (
        storedAppearance === 'light' ||
        storedAppearance === 'dark' ||
        storedAppearance === 'system'
    ) {
        return storedAppearance;
    }

    return 'system';
}

function resolveAppearance(mode: AppearanceMode): 'light' | 'dark' {
    if (mode === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    }

    return mode;
}

export function applyAppearance(mode: AppearanceMode): void {
    if (typeof window === 'undefined') {
        return;
    }

    const resolvedMode = resolveAppearance(mode);
    const htmlElement = document.documentElement;

    htmlElement.classList.toggle('dark', resolvedMode === 'dark');
    htmlElement.style.colorScheme = resolvedMode;
}

export function initializeTheme(): void {
    if (typeof window === 'undefined') {
        return;
    }

    applyAppearance(getStoredAppearance());
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<AppearanceMode>(
        getStoredAppearance()
    );

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        window.localStorage.setItem(STORAGE_KEY, appearance);
        applyAppearance(appearance);
    }, [appearance]);

    useEffect(() => {
        if (typeof window === 'undefined' || appearance !== 'system') {
            return;
        }

        const mediaQueryList = window.matchMedia(
            '(prefers-color-scheme: dark)'
        );
        const handleChange = () => applyAppearance('system');

        mediaQueryList.addEventListener('change', handleChange);

        return () => mediaQueryList.removeEventListener('change', handleChange);
    }, [appearance]);

    return {
        appearance,
        setAppearance,
    };
}
