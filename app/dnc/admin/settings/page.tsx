"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Settings, Save, Globe, Plus, Trash2, Edit, Users, Mail, Building } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { toast } from "react-toastify";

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
  const [settings, setSettings] = useState({
    enableNationalDNC: true,
    autoComplianceCheck: true,
    retentionDays: 365,
    requireApproval: false,
    emailNotifications: true,
    smsNotifications: false,
  });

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

  const handleSave = () => {
    // Save settings logic here
    toast.success("Settings saved successfully!");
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
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">System Settings</h2>
              <button onClick={handleSave} className="bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </div>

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
    </div>
  );
}
