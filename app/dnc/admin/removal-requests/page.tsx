"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import RemovalRequestsPage from "@/components/admin/RemovalRequestsPage";

export default function RemovalRequestsAdminPage() {
  const router = useRouter();
  const [activeView, setActiveView] = useState("removal-requests");

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "removal-requests") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };

  return (
    <DashboardLayout
      title="Removal Requests"
      subtitle="Review DNC entry removal requests"
      sidebar={
        <AdminSidebar
          activeView={activeView}
        />
      }
    >
      <RemovalRequestsPage />
    </DashboardLayout>
  );
}
