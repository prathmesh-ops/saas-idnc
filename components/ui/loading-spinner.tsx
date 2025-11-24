"use client";

import Image from "next/image";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  message?: string;
  className?: string;
}

const sizeMap = {
  sm: { width: 32, height: 32 },
  md: { width: 48, height: 48 },
  lg: { width: 64, height: 64 },
  xl: { width: 96, height: 96 },
};

export function LoadingSpinner({ 
  size = "md", 
  message,
  className = "" 
}: LoadingSpinnerProps) {
  const dimensions = sizeMap[size];

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <Image
        src="/Loading animation blue.gif"
        alt="Loading..."
        width={dimensions.width}
        height={dimensions.height}
        unoptimized
        priority
      />
      {message && (
        <p className="mt-4 text-muted-foreground font-medium text-center">
          {message}
        </p>
      )}
    </div>
  );
}
