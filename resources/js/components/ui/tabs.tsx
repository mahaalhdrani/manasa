import React, { createContext, useContext, useState, ReactNode } from 'react';
import { cn } from '@/lib/utils';

// ------------------------
// Types
// ------------------------
interface TabsContextType {
    activeTab: string;
    setActiveTab: (value: string) => void;
}

interface TabsProps {
    defaultValue: string;
    children: ReactNode;
    className?: string;
    onValueChange?: (value: string) => void;
}

interface TabsListProps {
    children: ReactNode;
    className?: string;
}

interface TabsTriggerProps {
    value: string;
    children: ReactNode;
    className?: string;
    disabled?: boolean;
}

interface TabsContentProps {
    value: string;
    children: ReactNode;
    className?: string;
}

// ------------------------
// Context
// ------------------------
const TabsContext = createContext<TabsContextType | undefined>(undefined);

const useTabs = () => {
    const context = useContext(TabsContext);
    if (!context) {
        throw new Error('useTabs must be used within a Tabs component');
    }
    return context;
};

// ------------------------
// Tabs Root Component
// ------------------------
export const Tabs = ({ defaultValue, children, className, onValueChange }: TabsProps) => {
    const [activeTab, setActiveTab] = useState(defaultValue);

    const handleSetActiveTab = (value: string) => {
        setActiveTab(value);
        onValueChange?.(value);
    };

    return (
        <TabsContext.Provider value={{ activeTab, setActiveTab: handleSetActiveTab }}>
            <div className={cn('w-full', className)}>
                {children}
            </div>
        </TabsContext.Provider>
    );
};

// ------------------------
// TabsList Component (الجزء الذي يحتوي على الأزرار)
// ------------------------
export const TabsList = ({ children, className }: TabsListProps) => {
    return (
        <div className={cn('flex flex-wrap gap-1 rounded-xl bg-muted p-1', className)}>
            {children}
        </div>
    );
};

// ------------------------
// TabsTrigger Component (الزر الخاص بكل تبويب)
// ------------------------
export const TabsTrigger = ({ value, children, className, disabled }: TabsTriggerProps) => {
    const { activeTab, setActiveTab } = useTabs();
    const isActive = activeTab === value;

    return (
        <button
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => !disabled && setActiveTab(value)}
            className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                'disabled:pointer-events-none disabled:opacity-50',
                isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                className
            )}
        >
            {children}
        </button>
    );
};

// ------------------------
// TabsContent Component (محتوى التبويب)
// ------------------------
export const TabsContent = ({ value, children, className }: TabsContentProps) => {
    const { activeTab } = useTabs();

    if (activeTab !== value) {
        return null;
    }

    return (
        <div
            role="tabpanel"
            className={cn(
                'mt-4 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                className
            )}
        >
            {children}
        </div>
    );
};
