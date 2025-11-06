"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Building2, Shield, Activity, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTenant } from "@/app/tenant/TenantContext";
import Image from "next/image";

const navigation = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Organization Configuration", href: "/admin/organizations", icon: Building2 },
  { name: "Role Management", href: "/admin/roles", icon: Shield },
  { name: "Activity Logs", href: "/admin/activity", icon: Activity },
];

export function Sidebar() {
  const pathname = usePathname();
  const { tenant } = useTenant();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card transition-transform">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <Image
            src="/logo.png"
            alt="Logo"
            width={46}
            height={46}
            className="rounded-full"
            unoptimized
          />
          <span className="text-lg font-bold text-foreground">
            {"DNC Shield"}
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent/20/20 hover:text-accent-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-4">
          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs font-medium text-foreground">Super Admin</p>
            <p className="text-xs text-muted-foreground">Full Access</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
