"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { Button } from "@/components/ui/button";
import { Settings, User, Lock } from "lucide-react";
import { usePermissions } from "@/contexts/PermissionContext";

export default function AgentSettingPage() {
  const router = useRouter();
  const { hasPermission, loading: permissionsLoading } = usePermissions();

  useEffect(() => {
    if (permissionsLoading) return;
    if (!hasPermission("dnc_agents", "view_own_profile")) {
      router.replace("/dnc/agent/no-access");
    }
  }, [hasPermission, permissionsLoading, router]);

  return (
    <AgentLayout
          title="Settings"
          subtitle="Track your performance and compliance"
          activeView="settings"
        >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-foreground">Agent Settings</h2>
          </div>
        </div>

        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Account</h3>
              <p className="text-sm text-muted-foreground">Manage your profile and security settings</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/dnc/agent/profile")}
              className="justify-start"
            >
              <User className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/dnc/change-password")}
              className="justify-start"
            >
              <Lock className="w-4 h-4 mr-2" />
              Reset Password
            </Button>
          </div>
        </div>
      </div>
    </AgentLayout>
  );
}
