"use client";

import { ReactNode, useState, useEffect, createContext, useContext, lazy, Suspense } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LogOut, Menu, User, ChevronDown } from "lucide-react";
import { toast } from "react-toastify";
import authService from "@/services/authService";
import { needsPasswordReset } from "@/hooks/usePasswordResetGuard";
import { UserAvatar } from "@/components/common/UserAvatar";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";

// Dynamic import for ComplianceUpdateModal
const ComplianceUpdateModal = lazy(() => import("@/components/ComplianceUpdateModal").then(m => ({ default: m.ComplianceUpdateModal })));

export const DashboardLayoutContext = createContext(false);

interface DashboardLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  title: string;
  subtitle?: string;
}

export function DashboardLayout({
  children,
  sidebar,
  title,
  subtitle,
}: DashboardLayoutProps) {
  const isNested = useContext(DashboardLayoutContext);
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [complianceNotificationData, setComplianceNotificationData] = useState<any>(null);

  // Check compliance status
  useEffect(() => {
    if (needsPasswordReset()) {
      return;
    }

    // Skip check if already on terms acceptance page
    if (typeof window !== 'undefined' && window.location.pathname.includes('/terms-acceptance')) {
      return;
    }

    const checkCompliance = () => {
      const userStr = localStorage.getItem("user");
      const acceptedTerms = localStorage.getItem("user_accepted_all_terms");

      if (userStr) {
        try {
          // If explicitly marked as not accepted or pending count > 0
          const pendingCount = parseInt(localStorage.getItem("pending_terms_count") || "0", 10);

          if ((acceptedTerms === "false" || pendingCount > 0 )&& JSON.parse(userStr).role_code === "agent") {
            // Check if we should show modal (to avoid spamming if user dismissed it temporarily)
            const suppressed = localStorage.getItem("compliance_popup_suppressed");

            if (!suppressed ) {
              setComplianceNotificationData({
                notification: {
                  title: "Action Required",
                  body: "You have pending compliance terms to accept."
                }
              });
              setShowComplianceModal(true);
            } else {
              // If suppressed but still pending, force redirect on main navigation
              // strict enforcement
              const isDashboard = window.location.pathname.includes('/dashboard');
              if (isDashboard) {
                router.replace("/dnc/agent/terms-acceptance");
              }
            }
          }
        } catch (e) {
          console.error("Error checking compliance status", e);
        }
      }
    };

    // Check on mount and on route changes (handled by parent re-renders or Next.js router)
    checkCompliance();
  }, []); // Empty dependency array - only run on mount

  // Listen for custom event from API interceptor
  useEffect(() => {
    const handleComplianceError = (event: CustomEvent) => {
      const errorData = event.detail;
      setComplianceNotificationData({
        notification: {
          title: errorData?.title || "Compliance Update",
          body: errorData?.message || "Terms have been updated."
        }
      });
      setShowComplianceModal(true);
    };

    window.addEventListener('compliancePending', handleComplianceError as EventListener);

    return () => {
      window.removeEventListener('compliancePending', handleComplianceError as EventListener);
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setIsDropdownOpen(false);

    try {
      await authService.logout();
    } catch (error) {
      // Continue with redirect even if API call fails
      authService.clearAuthData();
    }

    // Trigger AuthProvider to re-check authentication state
    if (typeof window !== "undefined" && (window as any).triggerAuthCheck) {
      (window as any).triggerAuthCheck();
    }

    router.replace("/dnc/login");
  };

  const handleProfile = () => {
    setIsDropdownOpen(false);
    router.push("/dnc/admin/profile");
  };

  const getUserInfo = () => {
    if (typeof window !== "undefined" && localStorage.getItem("user")) {
      const user = JSON.parse(localStorage.getItem("user")!);
      return {
        firstName: user.first_name || "Admin",
        lastName: user.last_name || "",
        email: user.email || "admin@example.com",
        profilePicture: user.profile_picture || null,
      };
    }
    return {
      firstName: "Admin",
      lastName: "",
      email: "admin@example.com",
      profilePicture: null,
    };
  };

  const userInfo = getUserInfo();

  if (isNested) {
    return <>{children}</>;
  }

  if (loggingOut) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-100">
        <AdminPageLoader message="Signing out..." />
      </div>
    );
  }

  return (
    <DashboardLayoutContext.Provider value={true}>
    <div className="h-screen flex bg-slate-100">
      {/* Desktop Sidebar */}
      <div className="hidden max-h-screen md:flex flex-shrink-0">{sidebar}</div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-64 sm:w-72 h-full transform transition-transform duration-300 ease-in-out"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebar}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm z-20 flex-shrink-0">
          <div className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 flex items-center justify-between">
            {/* Left Section - Title */}
            <div className="flex items-center gap-4">
              {/* Mobile menu trigger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-600" />
              </button>

              <div className="flex items-center gap-3">
                {/* <span className="text-gray-400">☰</span> */}
                <h1 className="text-base sm:text-lg font-semibold text-gray-900">
                  {title}
                </h1>
                {/* {subtitle && (
                  <>
                    <ChevronRight className="w-4 h-4 text-gray-400 hidden md:block" />
                    <span className="text-sm text-gray-600 hidden md:block">{subtitle}</span>
                  </>
                )} */}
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
                    firstName={userInfo.firstName}
                    lastName={userInfo.lastName}
                    profilePicture={userInfo.profilePicture}
                    size="md"
                  />
                </button>
              </div>

              {/* Desktop: Show full user info */}
              <div className="hidden md:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {userInfo.firstName}
                  </p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <UserAvatar
                      firstName={userInfo.firstName}
                      lastName={userInfo.lastName}
                      profilePicture={userInfo.profilePicture}
                      size="lg"
                    />
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? "rotate-180" : ""
                        }`}
                    />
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
                          <p className="text-sm font-medium text-gray-900">
                            {userInfo.firstName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {userInfo.email}
                          </p>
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
                          disabled={loggingOut}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#BA2C2C] hover:bg-red-50 transition-colors disabled:opacity-50"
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
                  <p className="text-sm font-medium text-gray-900">
                    {userInfo.firstName}
                  </p>
                  <p className="text-xs text-gray-500">{userInfo.email}</p>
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
                  disabled={loggingOut}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#BA2C2C] hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4 text-[#BA2C2C]" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto max-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-slate-100">
          {children}
        </main>
      </div>
      {showComplianceModal && (
        <Suspense fallback={null}>
          <ComplianceUpdateModal
            isOpen={showComplianceModal}
            onClose={() => setShowComplianceModal(false)}
            notificationData={complianceNotificationData}
            setShowComplianceModal={setShowComplianceModal}
          />
        </Suspense>
      )}
    </div>
    </DashboardLayoutContext.Provider>
  );
}
