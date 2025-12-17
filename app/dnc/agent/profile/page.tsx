"use client";

import { AgentLayout } from "@/components/agent/AgentLayout";
import { ComingSoonFeature } from "@/components/common/ComingSoonFeature";
import { User } from "lucide-react";

export default function AgentProfilePage() {
  return (
    <AgentLayout
          title="My Profile"
          subtitle="Track your performance and compliance"
          activeView="profile"
        >
    <ComingSoonFeature
      title="Agent Profile"
      description="Manage your personal information, preferences, and account settings. This feature will be available soon."
      icon={User}
    />
    </AgentLayout>
  );
}
