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

  // Enhanced CSS spinner with dark blue color
  const FallbackSpinner = () => (
    <div className="relative">
      <div
        className="animate-spin rounded-full border-4 border-gray-200 border-t-[#1F56A3]"
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
        }}
      />
      <div
        className="animate-spin rounded-full border-4 border-transparent border-b-[#192B42] absolute top-0 left-0"
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
          animationDirection: 'reverse',
          animationDuration: '1.5s',
        }}
      />
    </div>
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
