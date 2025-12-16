"use client";

import Image from "next/image";
import { useState } from "react";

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
  className = "",
}: LoadingSpinnerProps) {
  const dimensions = sizeMap[size];
  const [imageError, setImageError] = useState(false);

  // Fallback CSS spinner
  const FallbackSpinner = () => (
    <div
      className="animate-spin rounded-full border-2 border-[#1F56A3] border-t-transparent"
      style={{
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
      }}
    />
  );

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
    
        <FallbackSpinner />
   
      {message && (
        <p className="mt-4 text-muted-foreground font-medium text-center">
          {message}
        </p>
      )}
    </div>
  );
}
