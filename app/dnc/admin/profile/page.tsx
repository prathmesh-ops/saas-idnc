"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { ComingSoonFeature } from "@/components/common/ComingSoonFeature";
import { User, Settings, Clock, Shield, Key } from "lucide-react";
import { AdminSidebar } from "@/components/admin-sidebar";

export default function AdminProfilePage() {
  const [showComingSoon, setShowComingSoon] = useState(true); // Default to coming soon

  return (
    <DashboardLayout
      title="Admin Profile"
      subtitle="Manage your admin account and system settings"
      sidebar={<AdminSidebar />}
    >
      <div className="space-y-6">
        {/* Toggle Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-foreground">
              {showComingSoon ? "Admin Profile" : "My Profile"}
            </h2>
            {showComingSoon && (
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-[#FFC20E]/10 text-[#FFC20E]">
                Coming Soon
              </span>
            )}
          </div>
          {/* <button
            onClick={() => setShowComingSoon(!showComingSoon)}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[#1F56A3]/30 bg-white hover:bg-[#1F56A3]/5 transition-colors flex items-center gap-2"
          >
            {showComingSoon ? (
              <>
                <User className="w-4 h-4" />
                Show Current View
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" />
                Show Coming Soon
              </>
            )}
          </button> */}
        </div>

        {/* {showComingSoon ? (
          <ComingSoonFeature
            title="Admin Profile"
            description="Manage your admin account information, security settings, and system preferences. This feature will be available soon."
            icon={User}
          />
        ) : ( */}
        <div className="text-center py-12 border-2 border-dashed border-[#1F56A3]/20 rounded-xl bg-gradient-to-br from-[#F8F9FA] to-white">
          <div className="flex items-center justify-center gap-4 mb-4">
            <User className="w-16 h-16 text-[#1F56A3]/30" />
            <Shield className="w-12 h-12 text-[#1F56A3]/20" />
          </div>
          <h4 className="text-lg font-semibold text-[#192B42] mb-2">
            Admin Profile Management
          </h4>
          <p className="text-[#7A7B7B] mb-6 max-w-md mx-auto">
            View and manage your admin profile information, security settings,
            and system access preferences.
          </p>
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-[#1F56A3] font-medium">
              <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
              Profile and account management
            </div>
            <div className="flex items-center gap-2 text-sm text-[#1F56A3] font-medium">
              <Key className="w-4 h-4" />
              Security and authentication settings
            </div>
            <div className="flex items-center gap-2 text-sm text-[#1F56A3] font-medium">
              <Settings className="w-4 h-4" />
              System preferences and notifications
            </div>
          </div>
        </div>
        {/* )} */}
      </div>
    </DashboardLayout>
  );
}
