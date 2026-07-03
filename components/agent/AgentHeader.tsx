"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, LogOut, User, ChevronDown, Lock } from "lucide-react";
import authService from "@/services/authService";
import { UserAvatar } from "@/components/common/UserAvatar";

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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Get user profile picture from localStorage
  const getUserProfilePicture = () => {
    if (typeof window !== "undefined" && localStorage.getItem("user")) {
      const user = JSON.parse(localStorage.getItem("user")!);
      return user.profile_picture || null;
    }
    return null;
  };

  const profilePicture = getUserProfilePicture();

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    
    // Clear compliance popup flag first to prevent any popups during logout
    localStorage.removeItem('compliance_popup_showing');
    
    try {
      await authService.logout();
    } catch (error) {
      // Continue with redirect even if API call fails
      authService.clearAuthData();
    }
    
    // Trigger AuthProvider to re-check authentication state
    if (typeof window !== 'undefined' && (window as any).triggerAuthCheck) {
      (window as any).triggerAuthCheck();
    }
    
    router.replace("/dnc/login");
  };

  const handleProfile = () => {
    router.push("/dnc/agent/profile");
    setIsDropdownOpen(false);
  };

  const handleResetPassword = () => {
    router.push("/dnc/change-password");
    setIsDropdownOpen(false);
  };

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
              <UserAvatar
                firstName={userName?.split(" ")[0]}
                lastName={userName?.split(" ")[1] || ""}
                profilePicture={profilePicture}
                size="md"
              />
            </button>
          </div>

          {/* Desktop: Show full user info */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{userName}</p>
              <p className="text-xs text-gray-500">Agent</p>
            </div>
            
            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <UserAvatar
                  firstName={userName?.split(" ")[0]}
                  lastName={userName?.split(" ")[1] || ""}
                  profilePicture={profilePicture}
                  size="lg"
                />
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
                    <button
                      onClick={handleProfile}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <User className="w-4 h-4 text-gray-400" />
                      Profile
                    </button>
                    <button
                      onClick={handleResetPassword}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Lock className="w-4 h-4 text-gray-400" />
                      Reset Password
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
            <button
              onClick={handleProfile}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User className="w-4 h-4 text-gray-400" />
              Profile
            </button>
            <button
              onClick={handleResetPassword}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Lock className="w-4 h-4 text-gray-400" />
              Reset Password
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
