"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Settings, Save } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";

export default function SettingsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState({
    enableNationalDNC: true,
    autoComplianceCheck: true,
    retentionDays: 365,
    requireApproval: false,
    emailNotifications: true,
    smsNotifications: false,
  });

  const handleSave = () => {
    // Save settings logic here
    alert("Settings saved successfully!");
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />

      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-shrink-0 hidden sm:block">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-500 to-slate-600 rounded-2xl blur-sm opacity-50"></div>
              <div className="relative p-2 md:p-3 bg-gradient-to-br from-slate-500 to-slate-600 rounded-2xl shadow-xl">
                <Settings className="w-5 h-5 md:w-7 md:h-7 text-white" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold bg-gradient-to-r from-slate-600 to-slate-700 bg-clip-text text-transparent truncate">
                System Settings
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block">Configure DNC system</p>
            </div>
          </div>
          <button onClick={() => router.push("/dnc/login")} className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center">
            <LogOut className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block flex-shrink-0">
          <AdminSidebar activeView="settings" onViewChange={(view) => router.push(`/dnc/admin/${view === 'overview' ? 'dashboard' : view}`)} />
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">DNC Configuration</h2>
              <button onClick={handleSave} className="bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </div>

            {/* DNC Settings */}
            <div className="bg-card border rounded-2xl p-6 shadow-lg space-y-6">
              <div>
                <h3 className="text-lg font-bold text-foreground mb-4">DNC Registry Settings</h3>
                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                    <div>
                      <p className="font-medium">Enable National DNC Check</p>
                      <p className="text-sm text-muted-foreground">Verify against National DNC Registry</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.enableNationalDNC}
                      onChange={(e) => setSettings({ ...settings, enableNationalDNC: e.target.checked })}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                    <div>
                      <p className="font-medium">Auto Compliance Check</p>
                      <p className="text-sm text-muted-foreground">Automatically check compliance on entry</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoComplianceCheck}
                      onChange={(e) => setSettings({ ...settings, autoComplianceCheck: e.target.checked })}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                    <div>
                      <p className="font-medium">Require Admin Approval</p>
                      <p className="text-sm text-muted-foreground">New entries need admin approval</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.requireApproval}
                      onChange={(e) => setSettings({ ...settings, requireApproval: e.target.checked })}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                    />
                  </label>

                  <div className="p-4 bg-muted rounded-lg">
                    <label className="block">
                      <p className="font-medium mb-2">Data Retention (Days)</p>
                      <input
                        type="number"
                        value={settings.retentionDays}
                        onChange={(e) => setSettings({ ...settings, retentionDays: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Notification Settings */}
              <div>
                <h3 className="text-lg font-bold text-foreground mb-4">Notification Settings</h3>
                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-muted-foreground">Receive email alerts</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.emailNotifications}
                      onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                    <div>
                      <p className="font-medium">SMS Notifications</p>
                      <p className="text-sm text-muted-foreground">Receive SMS alerts</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.smsNotifications}
                      onChange={(e) => setSettings({ ...settings, smsNotifications: e.target.checked })}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-72 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            <AdminSidebar activeView="settings" onViewChange={(view) => { router.push(`/dnc/admin/${view === 'overview' ? 'dashboard' : view}`); setMobileMenuOpen(false); }} />
          </div>
        </div>
      )}
    </div>
  );
}
