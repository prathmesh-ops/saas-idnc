"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, LogOut } from "lucide-react";
import Image from "next/image";

interface AgentHeaderProps {
  title: string;
  subtitle?: string;
  userName: string;
  onMobileMenuToggle?: () => void;
  mobileMenuOpen?: boolean;
}

export function AgentHeader({ 
  title, 
  subtitle, 
  userName, 
  onMobileMenuToggle,
  mobileMenuOpen = false 
}: AgentHeaderProps) {
  const router = useRouter();

  const handleLogout = () => {
    router.push("/dnc/login");
    localStorage.clear();
    sessionStorage.clear();
  };

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm z-20 flex-shrink-0">
      <div className="px-4 py-3 md:px-6 md:py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
          {/* Mobile menu trigger */}
          {onMobileMenuToggle && (
            <button
              onClick={onMobileMenuToggle}
              className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          )}
          
          {/* Logo */}
          <div className="flex-shrink-0 hidden sm:block">
            <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
              <Image
                src={"/dnc-logo.png"}
                alt={"Logo"}
                width={40}
                height={40}
                unoptimized
                className="w-[140px] h-[44px]"
              />
            </div>
          </div>
          
          {/* Title Section */}
          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs md:text-sm text-gray-500 hidden sm:block truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        
        {/* Right Section */}
        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          {/* User Status */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-sm text-gray-700 font-medium">
              {userName}
            </span>
          </div>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="gap-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 rounded-lg font-medium text-sm flex items-center transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
