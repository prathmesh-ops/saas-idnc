"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import DeactivationRequestsPage from "@/components/admin/DeactivationRequestsPage";

export default function DeactivationRequestsAdminPage() {
  const router = useRouter();
  const [activeView, setActiveView] = useState("deactivation-requests");

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "deactivation-requests") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };

  return (
    <DashboardLayout
      title="Deactivation Requests"
      subtitle="Review DNC entry deactivation requests"
      sidebar={
        <AdminSidebar
          activeView={activeView}
        />
      }
    >
      <DeactivationRequestsPage />
    </DashboardLayout>
  );
}
