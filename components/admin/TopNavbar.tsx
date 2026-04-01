"use client";

import { useState, useEffect } from "react";
import { Menu, LogOut, User, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import authService from "@/services/authService";

interface TopNavbarProps {
  title?: string;
  subtitle?: string;
  onMobileMenuToggle?: () => void;
  mobileMenuOpen?: boolean;
}

export function TopNavbar({ 
  title = "Super Admin Panel", 
  subtitle,
  onMobileMenuToggle,
  mobileMenuOpen = false 
}: TopNavbarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const router = useRouter();
  
  const userInfo = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "{}") : null;

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    try {
      await authService.logout();
    } catch (error) {
      // Continue with redirect even if API call fails
      authService.clearAuthData();
    }
    router.push("/dnc/login");
  };

  const handleProfile = () => {
    setIsDropdownOpen(false);
    router.push("/admin/profile");
  };

  const userName = userInfo ? `${userInfo.first_name} ${userInfo.last_name}` : "Admin User";

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm z-20 flex-shrink-0">
      <div className="px-4 sm:px-6 py-3 sm:py-2 flex items-center justify-between">
        {/* Left Section - Title */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Mobile menu trigger */}
          {onMobileMenuToggle && (
            <button
              onClick={onMobileMenuToggle}
              className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          )}
          
          <div className="flex items-center gap-2 sm:gap-3">
            <h1 className="text-base sm:text-lg font-semibold text-gray-900">{title}</h1>
            {subtitle && (
              <span className="hidden sm:inline text-sm text-gray-500">| {subtitle}</span>
            )}
          </div>
        </div>
        
        {/* Right Section - User Info */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile: Show only user avatar */}
          <div className="md:hidden">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-white">
                  {userName.charAt(0).toUpperCase()}
                </span>
              </div>
            </button>
          </div>

          {/* Desktop: Show full user info */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{userName}</p>
              <p className="text-xs text-gray-500">{userInfo?.role_name || "Super Admin"}</p>
            </div>
            
            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="w-9 h-9 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-white">
                    {userName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <>
                  {/* Backdrop */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsDropdownOpen(false)}
                  />
                  
                  {/* Dropdown */}
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <div className="border-b border-gray-200 px-4 py-2">
                      <p className="text-sm font-medium text-gray-900">{userName}</p>
                      <p className="text-xs text-gray-500">{userInfo?.email || "admin@example.com"}</p>
                    </div>
                    <button
                      onClick={handleProfile}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <User className="w-4 h-4 text-gray-400" />
                      Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#BA2C2C] hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-[#BA2C2C]" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isDropdownOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40 md:hidden" 
            onClick={() => setIsDropdownOpen(false)}
          />
          
          {/* Mobile Dropdown */}
          <div className="absolute right-4 top-16 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 md:hidden">
            <div className="border-b border-gray-200 px-4 py-2">
              <p className="text-sm font-medium text-gray-900">{userName}</p>
              <p className="text-xs text-gray-500">{userInfo?.email || "admin@example.com"}</p>
            </div>
            <button
              onClick={handleProfile}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User className="w-4 h-4 text-gray-400" />
              Profile
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#BA2C2C] hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4 text-[#BA2C2C]" />
              Sign Out
            </button>
          </div>
        </>
      )}
    </header>
  );
}
