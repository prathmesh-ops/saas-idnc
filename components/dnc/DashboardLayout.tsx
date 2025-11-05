"use client";

import { ReactNode, useState } from "react";
import { useRouter } from "next/navigation";
import { useBranding } from "@/app/dnc/BrandingContext";
import Image from "next/image";
import { Shield, LogOut, Menu } from "lucide-react";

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

  const primaryColor = branding?.primaryColor || '#6366f1';
  const secondaryColor = branding?.secondaryColor || '#8b5cf6';

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative background accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />
      
      {/* Fixed Header */}
      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Logo */}
            <div className="relative flex-shrink-0 hidden sm:block">
              {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
                <Image 
                  src={branding.logoUrl} 
                  alt={branding.organizationName || "Logo"} 
                  width={40} 
                  height={40} 
                  className="rounded-xl shadow-lg"
                  unoptimized
                />
              ) : (
                <>
                  <div className="absolute inset-0 rounded-2xl blur-sm opacity-50" style={{ background: `linear-gradient(to bottom right, ${primaryColor}, ${secondaryColor})` }}></div>
                  <div className="relative p-2 md:p-3 rounded-2xl shadow-xl" style={{ background: `linear-gradient(to bottom right, ${primaryColor}, ${secondaryColor})` }}>
                    <Shield className="w-5 h-5 md:w-7 md:h-7 text-white" />
                  </div>
                </>
              )}
            </div>
            
            <div className="min-w-0 flex-1">
              <h1 
                className="text-base sm:text-lg md:text-2xl font-bold bg-clip-text text-transparent truncate"
                style={{ backgroundImage: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
              >
                {branding?.organizationName || title}
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block truncate">
                {subtitle || "Welcome back"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-6 flex-shrink-0">
            <div className="hidden lg:flex items-center gap-3 px-3 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm text-gray-600">Logged in</span>
            </div>
            <button
              onClick={() => router.push("/dnc/login")}
              className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center"
            >
              <LogOut className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with Fixed Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block flex-shrink-0">
          {sidebar}
        </div>
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-64 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  );
}
