import type { SVGProps } from 'react';

export default function AppLogoIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
            <defs>
                <linearGradient id="cpLogo" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
            </defs>
            <rect width="100" height="100" rx="18" fill="url(#cpLogo)" />
            <path
                d="M22 64L50 18L78 64H64L50 40L36 64H22Z"
                fill="white"
                opacity="0.95"
            />
            <circle cx="50" cy="73" r="7" fill="white" opacity="0.92" />
        </svg>
    );
}
