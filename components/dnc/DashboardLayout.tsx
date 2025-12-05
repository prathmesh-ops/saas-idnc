"use client";

import { ReactNode, useState } from "react";
import { useRouter } from "next/navigation";
import { useBranding } from "@/app/dnc/BrandingContext";
import Image from "next/image";
import { Shield, LogOut, Menu, X, ChevronRight } from "lucide-react";
import { toast } from "react-toastify";
import api from "@/services/api";

interface DashboardLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  title: string;
  subtitle?: string;
}

export function DashboardLayout({ children, sidebar, title, subtitle }: DashboardLayoutProps) {
  const router = useRouter();
  const { branding } = useBranding();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const primaryColor = branding?.primaryColor || '#6366f1';
  const secondaryColor = branding?.secondaryColor || '#8b5cf6';

  const handleLogout = async () => {
    if (loggingOut) return;
    
    try {
      setLoggingOut(true);
      
      // Call logout API
      // try {
      //   await api.post('/auth/logout', {});
      // } catch (apiError) {
      //   // Continue with logout even if API call fails
      //   console.error("Logout API error:", apiError);
      // }
      
      // Clear all local storage
      localStorage.clear();
      
      // Clear session storage as well
      sessionStorage.clear();
      
      // Show success message
      toast.success("Logged out successfully");
      
      // Redirect to login
      router.push("/dnc/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Error during logout");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Subtle decorative background gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-primary/3 via-transparent to-secondary/3 rounded-full blur-3xl" />
      </div>
      
      {/* Professional Header with Glass Morphism */}
      <header className="relative bg-card/80 backdrop-blur-xl border-b shadow-sm z-20 flex-shrink-0">
        <div className="px-4 py-4 md:px-8 md:py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 md:gap-5 min-w-0 flex-1">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex-shrink-0 p-2.5 hover:bg-muted rounded-xl transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5 text-foreground" />
            </button>
            
            {/* Logo with enhanced styling */}
            <div className="relative flex-shrink-0 hidden sm:block">
              {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
                <div className="relative group">
                  <div className="absolute inset-0 bg-primary/10 rounded-2xl blur-md group-hover:blur-lg transition-all" />
                  <Image 
                    src={branding.logoUrl} 
                    alt={branding.organizationName || "Logo"} 
                    width={48} 
                    height={48} 
                    className="relative rounded-2xl shadow-md w-[170px] h-auto object-contain"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="relative group">
                  <div className="absolute inset-0 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}></div>
                  <div className="relative p-3 rounded-2xl shadow-lg border border-white/20 backdrop-blur-sm" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}>
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                </div>
              )}
            </div>
            
            {/* Title section with breadcrumb style */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate">
                  Internal DNC Management System
                </h1>
                {subtitle && (
                  <>
                    <ChevronRight className="w-4 h-4 text-muted-foreground hidden md:block flex-shrink-0" />
                    <span className="text-sm md:text-base text-muted-foreground font-medium hidden md:block truncate">
                      {subtitle}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block truncate md:hidden">
                {subtitle}
              </p>
            </div>
          </div>
          
          {/* Action buttons with enhanced styling */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="hidden lg:flex items-center gap-2.5 px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400 capitalize">{typeof window !== undefined && localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!).first_name : 'User'}</span>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="group relative gap-2 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:shadow-md hover:-translate-y-0.5 px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut className={`w-4 h-4 transition-transform duration-200 ${loggingOut ? 'animate-spin' : 'group-hover:rotate-12'}`} />
              <span className="hidden sm:inline">{loggingOut ? 'Signing Out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Professional Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Desktop Sidebar with subtle shadow */}
        <div className="hidden md:block flex-shrink-0 border-r bg-card/50 backdrop-blur-sm">
          {sidebar}
        </div>
        
        {/* Main content area with refined styling */}
        <main className="flex-1 overflow-y-auto relative">
          <div className="min-h-full p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Enhanced Mobile Sidebar with Smooth Animations */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop with fade-in */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden animate-in fade-in duration-200" 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          />
          
          {/* Sliding sidebar panel */}
          <div 
            className="fixed inset-y-0 left-0 w-72 bg-card border-r shadow-2xl z-50 md:hidden animate-in slide-in-from-left duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile sidebar header */}
            <div className="flex items-center justify-between p-4 border-b bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="relative group">
                  {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
                    <Image 
                      src={branding.logoUrl} 
                      alt="Logo" 
                      width={32} 
                      height={32} 
                      className="rounded-lg"
                      unoptimized
                    />
                  ) : (
                    <div className="p-2 rounded-lg shadow-sm" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}>
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
                <span className="font-semibold text-foreground">Menu</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            
            {/* Sidebar content */}
            <div className="overflow-y-auto h-[calc(100vh-73px)]">
              {sidebar}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
