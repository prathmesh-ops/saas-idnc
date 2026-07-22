"use client";

import { PhoneOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface DNCStatusBadgeProps {
    className?: string;
    size?: "sm" | "md" | "lg";
}

export function DNCStatusBadge({ className, size = "md" }: DNCStatusBadgeProps) {
    const sizeClasses = {
        sm: "text-xs px-2 py-0.5",
        md: "text-sm px-3 py-1",
        lg: "text-base px-4 py-1.5",
    };

    const iconSizes = {
        sm: "h-3 w-3",
        md: "h-4 w-4",
        lg: "h-5 w-5",
    };

    return (
        <div
            className={cn(
                "inline-flex items-center gap-1.5 font-semibold rounded-md",
                "bg-red-100 text-red-800 border-2 border-red-600",
                "dark:bg-red-900/30 dark:text-red-200 dark:border-red-500",
                sizeClasses[size],
                className
            )}
        >
            <PhoneOff className={cn(iconSizes[size], "flex-shrink-0")} />
            <span>DO NOT CALL</span>
        </div>
    );
}

interface DNCRestrictedBadgeProps {
    className?: string;
    size?: "sm" | "md" | "lg";
}

export function DNCRestrictedBadge({ className, size = "md" }: DNCRestrictedBadgeProps) {
    const sizeClasses = {
        sm: "text-xs px-2 py-0.5",
        md: "text-sm px-3 py-1",
        lg: "text-base px-4 py-1.5",
    };

    const iconSizes = {
        sm: "h-3 w-3",
        md: "h-4 w-4",
        lg: "h-5 w-5",
    };

    return (
        <div
            className={cn(
                "inline-flex items-center gap-1.5 font-semibold rounded-md",
                "bg-red-100 text-red-800 border-2 border-red-600",
                "dark:bg-red-900/30 dark:text-red-200 dark:border-red-500",
                sizeClasses[size],
                className
            )}
        >
            <PhoneOff className={cn(iconSizes[size], "flex-shrink-0")} />
            <span>RESTRICTED - DNC</span>
        </div>
    );
}
