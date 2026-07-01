"use client";

import { useEffect, useState, createContext, useContext, lazy, Suspense } from "react";
import { useRouter } from "next/navigation";
import { AgentHeader } from "./AgentHeader";
import { AgentSidebar } from "./AgentSidebar";
import { needsPasswordReset } from "@/hooks/usePasswordResetGuard";

// Dynamic import for ComplianceUpdateModal
const ComplianceUpdateModal = lazy(() => import("@/components/ComplianceUpdateModal").then(m => ({ default: m.ComplianceUpdateModal })));

export const AgentLayoutContext = createContext(false);

interface AgentLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  activeView: string;
  userName?: string;
  showSidebar?: boolean;
}

// Full layout — only rendered when NOT nested. Hooks run here, never for nested instances.
function AgentLayoutFull({
  children,
  title,
  subtitle,
  activeView,
  showSidebar = true,
}: AgentLayoutProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<any>({});
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [complianceNotificationData, setComplianceNotificationData] = useState<any>(null);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        setUserInfo(JSON.parse(user));
      } catch {
        setUserInfo({});
      }
    }
  }, []);

  // Check compliance status
  useEffect(() => {
    // Skip check if password reset is required or already on terms acceptance page
    if (needsPasswordReset()) {
      return;
    }

    if (typeof window !== 'undefined' && window.location.pathname.includes('/terms-acceptance')) {
      console.log("Skipping compliance check - on terms-acceptance page");
      return;
    }

    const checkCompliance = () => {
      const userStr = localStorage.getItem("user");
      const acceptedTerms = localStorage.getItem("user_accepted_all_terms");
      const pendingCount = parseInt(localStorage.getItem("pending_terms_count") || "0", 10);
      const suppressed = localStorage.getItem("compliance_popup_suppressed");

      console.log("Compliance check debug:", {
        userStr: !!userStr,
        acceptedTerms,
        pendingCount,
        suppressed,
        pathname: typeof window !== 'undefined' ? window.location.pathname : 'SSR'
      });

      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          const roleCode = user.role_code || user.role_name;
          const isAgent = roleCode === "agent" || roleCode === "Agent";

          console.log("User role check:", { roleCode, isAgent });

          // If explicitly marked as not accepted or pending count > 0
          if ((acceptedTerms === "false" || pendingCount > 0) && isAgent) {
            console.log("Conditions met, showing modal");

            if (!suppressed) {
              setComplianceNotificationData({
                notification: {
                  title: "Action Required",
                  body: "You have pending compliance terms to accept."
                }
              });
              setShowComplianceModal(true);
            } else {
              console.log("Popup suppressed, checking dashboard redirect");
              // If suppressed but still pending, force redirect on main navigation
              // strict enforcement
              const isDashboard = window.location.pathname.includes('/dashboard');
              if (isDashboard) {
                router.replace("/dnc/agent/terms-acceptance");
              }
            }
          } else {
            console.log("Conditions not met:", {
              acceptedTerms,
              pendingCount,
              isAgent
            });
          }
        } catch (e) {
          console.error("Error checking compliance status", e);
        }
      } else {
        console.log("No user found in localStorage");
      }
    };

    // Check on mount
    checkCompliance();

    // Listen for localStorage changes (e.g., when pending_terms_count is updated)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pending_terms_count' || e.key === 'user_accepted_all_terms') {
        console.log("Storage change detected:", e.key, e.newValue);
        checkCompliance();
      }
    };

    // Listen for window focus (to catch changes made in the same tab)
    const handleFocus = () => {
      console.log("Window focused, checking compliance");
      checkCompliance();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const handleViewChange = () => {};
  const handleMobileMenuToggle = () => setMobileMenuOpen((v) => !v);
  const handleMobileMenuClose = () => setMobileMenuOpen(false);

  return (
    <AgentLayoutContext.Provider value={true}>
      <div className="h-screen flex bg-slate-100">
        {/* Desktop Sidebar */}
        {showSidebar && (
          <div className="hidden md:flex flex-shrink-0">
            <AgentSidebar activeView={activeView} onViewChange={handleViewChange} />
          </div>
        )}

        {/* Mobile Menu Overlay */}
        {showSidebar && mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={handleMobileMenuClose}
          >
            <div className="w-64 sm:w-72 h-full" onClick={(e) => e.stopPropagation()}>
              <AgentSidebar
                activeView={activeView}
                onViewChange={handleViewChange}
                isMobile={true}
                onCloseMobile={handleMobileMenuClose}
              />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <AgentHeader
            title={title}
            subtitle={subtitle}
            userName={userInfo?.first_name}
            onMobileMenuToggle={showSidebar ? handleMobileMenuToggle : undefined}
            mobileMenuOpen={mobileMenuOpen}
          />
          <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 lg:p-8 bg-slate-100">
            {children}
          </main>
        </div>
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
    </AgentLayoutContext.Provider>
  );
}

// Shell entry — only reads context. When nested (already inside a layout), renders children directly.
export function AgentLayout(props: AgentLayoutProps) {
  const isNested = useContext(AgentLayoutContext);
  if (isNested) return <>{props.children}</>;
  return <AgentLayoutFull {...props} />;
}
