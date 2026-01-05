"use client";

import Image from "next/image";
import React from "react";

interface WestUSALogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "light" | "dark" | "color";
  className?: string;
}

export function WestUSALogo({
  size = "md",
  variant = "light",
  className = "",
}: WestUSALogoProps) {
  const sizeClasses = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-4xl",
  };

  // WestUSA brand colors
  const colors = {
    light: {
      west: "#CCCCCC", // Light silver/gray
      usa: "#999999", // Darker gray
    },
    dark: {
      west: "#E0E0E0", // Lighter for dark backgrounds
      usa: "#AAAAAA", // Medium gray for dark backgrounds
    },
    color: {
      west: "#1F56A3", // Light Blue
      usa: "#192B42", // Dark Blue
    },
  };

  const selectedColors = colors[variant];

  return (
    <div
      className={`flex items-center font-serif ${sizeClasses[size]} ${className}`}
    >
      <div className="flex items-center gap-3">
        <Image
          src="/logo.png"
          alt="DNC Logo"
          width={170}
          height={50}
          className=" w-auto"
        />
      </div>
    </div>
  );
}

// Text-only version for places where we need just the text
export function WestUSALogoText({
  size = "md",
  variant = "light",
  className = "",
}: WestUSALogoProps) {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  const colors = {
    light: {
      west: "#CCCCCC",
      usa: "#999999",
    },
    dark: {
      west: "#E0E0E0",
      usa: "#AAAAAA",
    },
    color: {
      west: "#1F56A3",
      usa: "#192B42",
    },
  };

  const selectedColors = colors[variant];

  return (
    <span className={`font-serif ${sizeClasses[size]} ${className}`}>
      <span style={{ color: selectedColors.west, fontStyle: "italic" }}>
        West
      </span>
      <span style={{ color: selectedColors.usa }}>USA</span>
    </span>
  );
}

export default WestUSALogo;
