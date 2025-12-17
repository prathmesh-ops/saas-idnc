"use client";

import { AgentLayout } from "@/components/agent/AgentLayout";
import { ComingSoonFeature } from "@/components/common/ComingSoonFeature";
import { Settings, User } from "lucide-react";

export default function AgentSettingPage() {
  return (
    <AgentLayout
          title="Settings"
          subtitle="Track your performance and compliance"
          activeView="settings"
        >
    <ComingSoonFeature
      title="Setting"
      description="Manage your personal information, preferences, and account settings. This feature will be available soon."
      icon={Settings}
    />
    </AgentLayout>
  );
}
