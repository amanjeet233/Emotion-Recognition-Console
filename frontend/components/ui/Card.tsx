import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    noPadding?: boolean;
}

export const Card = ({ children, className, noPadding = false }: CardProps) => {
    return (
        <div
            className={cn(
                // Glassmorphism Base Styles
                "bg-white/60 backdrop-blur-xl", // Semi-transparent white + strong blur
                "border border-white/40",       // Subtle white border for 'glass edge'
                "shadow-sm hover:shadow-md",    // Soft elevation
                "rounded-2xl",                  // Modern rounded corners
                "transition-all duration-300",  // Smooth interaction
                className
            )}
        >
            <div className={cn(noPadding ? "" : "p-6 sm:p-8")}>
                {children}
            </div>
        </div>
    );
};
