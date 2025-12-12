"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AgentHeader } from "./AgentHeader";
import { AgentSidebar } from "./AgentSidebar";
import { UserSidebar } from "../user-sidebar";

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
  showSidebar = true
}: AgentLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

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

  return (
    <div className="h-screen bg-gray-50 flex flex-col relative overflow-hidden">

      {/* Header */}
      <AgentHeader
        title={title}
        subtitle={subtitle}
        userName={userName}
        onMobileMenuToggle={showSidebar ? handleMobileMenuToggle : undefined}
        mobileMenuOpen={mobileMenuOpen}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        {showSidebar && (
          <div className="hidden md:block flex-shrink-0">
            <UserSidebar 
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
            <div 
              className="w-72 h-full bg-white" 
              onClick={(e) => e.stopPropagation()}
            >
              <AgentSidebar 
                activeView={activeView} 
                onViewChange={handleViewChange}
                isMobile={true}
                onCloseMobile={handleMobileMenuClose}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}
