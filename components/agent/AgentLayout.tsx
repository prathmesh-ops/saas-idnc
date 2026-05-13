"use client";

import { useEffect, useState, createContext, useContext } from "react";
import { AgentHeader } from "./AgentHeader";
import { AgentSidebar } from "./AgentSidebar";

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<any>({});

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
    </AgentLayoutContext.Provider>
  );
}

// Shell entry — only reads context. When nested (already inside a layout), renders children directly.
export function AgentLayout(props: AgentLayoutProps) {
  const isNested = useContext(AgentLayoutContext);
  if (isNested) return <>{props.children}</>;
  return <AgentLayoutFull {...props} />;
}
