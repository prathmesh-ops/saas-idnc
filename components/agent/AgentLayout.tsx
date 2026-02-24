"use client";

import { useEffect, useState } from "react";
import { AgentHeader } from "./AgentHeader";
import { AgentSidebar } from "./AgentSidebar";

interface AgentLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  activeView: string;
  userName?: string;
  showSidebar?: boolean;
}

export function AgentLayout({
  children,
  title,
  subtitle,
  activeView,
  userName = "Agent",
  showSidebar = true,
}: AgentLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<any>({});
  const handleViewChange = (view: string) => {
    if (view !== activeView) {
      // Navigation is handled by the sidebar component
      // This is just for state management if needed
    }
  };

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuOpen(false);
  };
  useEffect(() => {
    const user = localStorage.getItem("user");
    const role: any = user ? JSON.parse(user)?.role_code : null;
    console.log(role, "role");
    if (user) {
      try {
        setUserInfo(JSON.parse(user));
      } catch {
        setUserInfo({});
      }
    }
  }, []);
  return (
    <div className="h-screen flex bg-slate-100">
      {/* Desktop Sidebar */}
      {showSidebar && (
        <div className="hidden md:flex flex-shrink-0">
          <AgentSidebar
            activeView={activeView}
            onViewChange={handleViewChange}
          />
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
        {/* Header */}
        <AgentHeader
          title={title}
          subtitle={subtitle}
          userName={ userInfo?.first_name}
          onMobileMenuToggle={showSidebar ? handleMobileMenuToggle : undefined}
          mobileMenuOpen={mobileMenuOpen}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 lg:p-8 bg-slate-100">
          {children}
        </main>
      </div>
    </div>
  );
}
