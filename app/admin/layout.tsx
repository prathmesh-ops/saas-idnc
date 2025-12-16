"use client";

import { useState } from "react";
import { Sidebar, type SidebarProps } from "@/components/admin/Sidebar";
import { TopNavbar } from "@/components/admin/TopNavbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar mobileMenuOpen={mobileMenuOpen} onMobileMenuToggle={handleMobileMenuToggle} />
      <TopNavbar 
        title="Super Admin Panel"
        subtitle="Manage organizations and users"
        onMobileMenuToggle={handleMobileMenuToggle}
        mobileMenuOpen={mobileMenuOpen}
      />
      <main className="ml-0 md:ml-64 pt-16">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
