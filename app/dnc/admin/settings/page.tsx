"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Settings, Save, Globe, Plus, Trash2, Edit, Users, Mail, Building } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { toast } from "react-toastify";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";

interface DomainAccess {
  id: string;
  domain: string;
  isActive: boolean;
  createdAt: string;
  description?: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "domain">("general");
  const [showComingSoon, setShowComingSoon] = useState(true); // Default to coming soon
  const [settings, setSettings] = useState({
    enableNationalDNC: true,
    autoComplianceCheck: true,
    retentionDays: 365,
    requireApproval: false,
    emailNotifications: true,
    smsNotifications: false,
  });
  const [activeView, setActiveView] = useState("settings");

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { default: settingsService } = await import("@/services/settingsService");
        const loadedSettings = await settingsService.get();
        setSettings(loadedSettings);
      } catch (error) {
        console.error("Failed to load settings:", error);
      }
    };
    loadSettings();
  }, []);

  // Domain Access State
  const [domainAccesses, setDomainAccesses] = useState<DomainAccess[]>([
    {
      id: "1",
      domain: "company1.com",
      isActive: true,
      createdAt: "2024-01-15",
      description: "Main company domain for sales team",
    },
    {
      id: "2", 
      domain: "company2.com",
      isActive: true,
      createdAt: "2024-01-20",
      description: "Secondary domain for marketing team",
    },
  ]);

  const [showAddDomainModal, setShowAddDomainModal] = useState(false);
  const [editingDomain, setEditingDomain] = useState<DomainAccess | null>(null);
  const [newDomain, setNewDomain] = useState({
    domain: "",
    description: "",
    isActive: true,
  });

  const handleSave = async () => {
    try {
      const { default: settingsService } = await import("@/services/settingsService");
      await settingsService.update(settings);
      toast.success("Settings saved successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to save settings");
    }
  };

  const handleTestNotification = async (type: 'email' | 'sms') => {
    try {
      const { default: settingsService } = await import("@/services/settingsService");
      await settingsService.sendTestNotification(type);
      toast.success(`${type === 'email' ? 'Email' : 'SMS'} test notification sent!`);
    } catch (error: any) {
      toast.error(error.message || `Failed to send ${type} test notification`);
    }
  };

  // Domain Management Functions
  const handleAddDomain = () => {
    if (!newDomain.domain.trim()) {
      toast.error("Domain is required");
      return;
    }

    if (editingDomain) {
      // Update existing domain
      setDomainAccesses(prev => 
        prev.map(domain => 
          domain.id === editingDomain.id 
            ? { ...domain, ...newDomain, createdAt: domain.createdAt }
            : domain
        )
      );
      toast.success("Domain access updated successfully!");
      setEditingDomain(null);
    } else {
      // Add new domain
      const newDomainEntry: DomainAccess = {
        id: Date.now().toString(),
        ...newDomain,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setDomainAccesses(prev => [...prev, newDomainEntry]);
      toast.success("Domain access added successfully!");
    }

    setNewDomain({ domain: "", description: "", isActive: true });
    setShowAddDomainModal(false);
  };

  const handleEditDomain = (domain: DomainAccess) => {
    setEditingDomain(domain);
    setNewDomain({
      domain: domain.domain,
      description: domain.description || "",
      isActive: domain.isActive,
    });
    setShowAddDomainModal(true);
  };

  const handleDeleteDomain = (id: string) => {
    setDomainAccesses(prev => prev.filter(domain => domain.id !== id));
    toast.success("Domain access removed successfully!");
  };

  const handleToggleDomainStatus = (id: string) => {
    setDomainAccesses(prev => 
      prev.map(domain => 
        domain.id === id 
          ? { ...domain, isActive: !domain.isActive }
          : domain
      )
    );
  };
  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "settings") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };
  return (
    <DashboardLayout
            title="Configuration"
            subtitle="Settings"
            sidebar={
              <AdminSidebar
                activeView={activeView}
              />
            }>
      

      <div className="flex flex-1 overflow-hidden">
        

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-foreground">
                  {showComingSoon ? "System Configuration" : "System Settings"}
                </h2>
                {showComingSoon && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-[#FFC20E]/10 text-[#FFC20E]">
                    Coming Soon
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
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
                      <Globe className="w-4 h-4" />
                      Show Coming Soon
                    </>
                  )}
                </button>
                {!showComingSoon && (
                  <button onClick={handleSave} className="bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                    <Save className="w-5 h-5" />
                    Save Changes
                  </button>
                )}
              </div>
            </div>

            {showComingSoon ? (
              /* Coming Soon View */
              <div className="text-center py-12 border-2 border-dashed border-[#1F56A3]/20 rounded-xl bg-gradient-to-br from-[#F8F9FA] to-white">
                <Settings className="w-16 h-16 text-[#1F56A3]/30 mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-[#192B42] mb-2">System Configuration Feature</h4>
                <p className="text-[#7A7B7B] mb-6 max-w-md mx-auto">
                  Configure system-wide settings including DNC registry preferences, notification preferences, domain access controls, and compliance parameters.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-[#1F56A3] font-medium">
                  <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
                  This feature will be available soon
                </div>
              </div>
            ) : (
              /* Existing View */
              <>
                {/* Tabs */}
                <div className="flex bg-muted rounded-lg p-1">
                  <button
                    onClick={() => setActiveTab("general")}
                    className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                      activeTab === "general"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    General Settings
                  </button>
                  <button
                    onClick={() => setActiveTab("domain")}
                    className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2 ${
                      activeTab === "domain"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    Domain Access
                  </button>
                </div>

                {activeTab === "general" && (
              <>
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
                      <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">Email Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive email alerts</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleTestNotification('email')}
                            className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors"
                          >
                            Test
                          </button>
                          <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">SMS Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive SMS alerts</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleTestNotification('sms')}
                            className="px-3 py-1 text-sm bg-primary/10 text-primary rounded hover:bg-primary/20 transition-colors"
                          >
                            Test
                          </button>
                          <input
                            type="checkbox"
                            checked={settings.smsNotifications}
                            onChange={(e) => setSettings({ ...settings, smsNotifications: e.target.checked })}
                            className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "domain" && (
              <div className="space-y-6">
                {/* Domain Access Management */}
                <div className="bg-card border rounded-2xl p-6 shadow-lg">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">Domain Access Control</h3>
                      <p className="text-sm text-muted-foreground">Manage allowed domains for system access</p>
                    </div>
                    <button
                      onClick={() => setShowAddDomainModal(true)}
                      className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Domain
                    </button>
                  </div>

                  {/* Domain List */}
                  <div className="space-y-4">
                    {domainAccesses.map((domainAccess) => (
                      <div key={domainAccess.id} className="border rounded-lg p-4 space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <Globe className="w-5 h-5 text-primary" />
                              <h4 className="font-semibold text-foreground">{domainAccess.domain}</h4>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                domainAccess.isActive 
                                  ? "bg-green-100 text-green-800" 
                                  : "bg-gray-100 text-gray-800"
                              }`}>
                                {domainAccess.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              <p>Created: {domainAccess.createdAt}</p>
                              {domainAccess.description && (
                                <p className="mt-1">{domainAccess.description}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleDomainStatus(domainAccess.id)}
                              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                                domainAccess.isActive
                                  ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                                  : "bg-green-100 text-green-800 hover:bg-green-200"
                              }`}
                            >
                              {domainAccess.isActive ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              onClick={() => handleEditDomain(domainAccess)}
                              className="p-2 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteDomain(domainAccess.id)}
                              className="p-2 bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            </>
            )}
          </div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-72 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            <AdminSidebar activeView="settings"  />
          </div>
        </div>
      )}

      {/* Add/Edit Domain Modal */}
      {showAddDomainModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-foreground">
                {editingDomain ? "Edit Domain Access" : "Add Domain Access"}
              </h3>
              <button
                onClick={() => {
                  setShowAddDomainModal(false);
                  setEditingDomain(null);
                  setNewDomain({ domain: "", description: "", isActive: true });
                }}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <Shield className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Domain Input */}
              <div>
                <label className="block text-sm font-medium mb-2">Domain Name *</label>
                <input
                  type="text"
                  value={newDomain.domain}
                  onChange={(e) => setNewDomain({ ...newDomain, domain: e.target.value })}
                  placeholder="example.com"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={newDomain.description}
                  onChange={(e) => setNewDomain({ ...newDomain, description: e.target.value })}
                  placeholder="Optional description for this domain"
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              {/* Status Toggle */}
              <div>
                <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                  <div>
                    <p className="font-medium">Active Status</p>
                    <p className="text-sm text-muted-foreground">Enable this domain access rule</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={newDomain.isActive}
                    onChange={(e) => setNewDomain({ ...newDomain, isActive: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                  />
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  onClick={() => {
                    setShowAddDomainModal(false);
                    setEditingDomain(null);
                    setNewDomain({ domain: "", description: "", isActive: true });
                  }}
                  className="px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddDomain}
                  className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  {editingDomain ? "Update Domain" : "Add Domain"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
          </DashboardLayout>

  );
}
