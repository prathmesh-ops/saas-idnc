"use client";

import { useState } from "react";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { ComingSoonFeature } from "@/components/common/ComingSoonFeature";
import { Settings, User, Clock } from "lucide-react";

export default function AgentSettingPage() {
  const [showComingSoon, setShowComingSoon] = useState(true); // Default to coming soon

  return (
    <AgentLayout
          title="Settings"
          subtitle="Track your performance and compliance"
          activeView="settings"
        >
      <div className="space-y-6">
        {/* Toggle Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-foreground">
              {showComingSoon ? "Agent Settings" : "Settings"}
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
                <Settings className="w-4 h-4" />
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
          title="Agent Settings"
          description="Manage your personal information, preferences, and account settings. This feature will be available soon."
          icon={Settings}
        />
      ) : ( */}
          {/* /* Existing View Placeholder */ }
          <div className="text-center py-12 border-2 border-dashed border-[#1F56A3]/20 rounded-xl bg-gradient-to-br from-[#F8F9FA] to-white">
            <Settings className="w-16 h-16 text-[#1F56A3]/30 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-[#192B42] mb-2">Agent Settings Management</h4>
            <p className="text-[#7A7B7B] mb-6 max-w-md mx-auto">
              Configure your personal preferences, notification settings, and account management options.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-[#1F56A3] font-medium">
              <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
              Settings management functionality
            </div>
          </div>
        {/* )} */}
      </div>
    </AgentLayout>
  );
}
