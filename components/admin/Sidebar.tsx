"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Building2, Shield, Activity, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTenant } from "@/app/tenant/TenantContext";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import { useState, useEffect } from "react";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Organization Configuration", href: "/admin/organizations", icon: Building2 },
  { name: "Role Management", href: "/admin/roles", icon: Shield },
  { name: "Activity Logs", href: "/admin/activity", icon: Activity },
  { name: "Fed DNC", href: "/admin/fed-dnc", icon: Database },
];

export interface SidebarProps {
  mobileMenuOpen?: boolean;
  onMobileMenuToggle?: () => void;
}

export function Sidebar({ mobileMenuOpen = false, onMobileMenuToggle }: SidebarProps) {
  const pathname = usePathname();
  const { tenant } = useTenant();
  const [mounted, setMounted] = useState(false);

  // Defer usePathname usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // Don't render until mounted to avoid SSR issues
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onMobileMenuToggle}
        />
      )}
      
      <aside className={`fixed left-0 top-0 z-40 h-full w-64 border-r border-[#1F56A3]/30 bg-[#192B42] transition-transform duration-300 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center justify-center gap-2 border-b border-[#1F56A3]/30 px-6">
          <WestUSALogo size="lg" variant="dark" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                prefetch={true}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#1F56A3] text-white"
                    : "text-[#7A7B7B] hover:bg-[#1F56A3]/20 hover:text-white"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-[#1F56A3]/30 p-4">
          <div className="rounded-lg bg-[#1F56A3]/20 p-3">
            <p className="text-xs font-medium text-white">Super Admin</p>
            <p className="text-xs text-[#7A7B7B]">Full Access</p>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
