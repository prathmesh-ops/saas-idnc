"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  LogOut,
  Menu,
  Settings,
  Save,
  Globe,
  Plus,
  Trash2,
  Edit,
  Users,
  Mail,
  Building,
  Loader2,
  X,
  Power,
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { toast } from "react-toastify";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { useAppSelector } from "@/redux/hooks/useRedux";

interface WhitelistDomain {
  id: string;
  domain: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at?: string;
  description?: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const user = useAppSelector((state) => state.auth.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState("settings");

  // Whitelist domain state
  const [whitelistDomains, setWhitelistDomains] = useState<WhitelistDomain[]>(
    []
  );
  const [domainsLoading, setDomainsLoading] = useState(false);
  const [domainsError, setDomainsError] = useState<string | null>(null);

  // Load whitelist domains on mount
  useEffect(() => {
    loadWhitelistDomains();
  }, []);

  const loadWhitelistDomains = async () => {
    // Get organization ID based on domain
    const currentDomain = window.location.hostname;
    let organizationId: string;

    if (
      currentDomain === "idnc-staging.westusadnc.com" ||
      currentDomain.startsWith("idnc-staging.")
    ) {
      organizationId = "1"; // Staging environment
    } else {
      organizationId = "41"; // All other domains
    }

    if (!organizationId) {
      setDomainsError("Organization ID not found. Please log in again.");
      return;
    }

    setDomainsLoading(true);
    setDomainsError(null);
    try {
      const { default: whitelistDomainService } = await import(
        "@/services/whitelistDomainService"
      );
      const domains = await whitelistDomainService.getAll(
        parseInt(organizationId)
      );
      setWhitelistDomains(domains);
    } catch (error: any) {
      console.error("Load domains error:", error);
      setDomainsError(error.message);
      toast.error(error.message || "Failed to load whitelist domains");
    } finally {
      setDomainsLoading(false);
    }
  };

  const [showAddDomainModal, setShowAddDomainModal] = useState(false);
  const [editingDomain, setEditingDomain] = useState<WhitelistDomain | null>(
    null
  );
  const [newDomain, setNewDomain] = useState({
    domain: "",
    description: "",
    status: "active" as "active" | "inactive",
  });

  // Confirmation modal states
  const [confirmAction, setConfirmAction] = useState<{
    type: "deactivate" | "delete";
    domainId: string;
    domainName: string;
    currentStatus?: "active" | "inactive";
  } | null>(null);
  console.log(newDomain, "newDomain");

  // Whitelist Domain Management Functions
  const handleAddDomain = async () => {
    console.log(newDomain.domain.trim(), user, "newdomain");

    if (!newDomain.domain.trim()) {
      toast.error("Domain is required");
      return;
    }

    // Check for duplicate domain (only for new domains, not edits)
    if (!editingDomain) {
      const isDuplicate = whitelistDomains.some(
        (domain) =>
          domain.domain.toLowerCase() === newDomain.domain.trim().toLowerCase()
      );

      if (isDuplicate) {
        toast.error(
          "This domain already exists. Please use a different domain name."
        );
        return;
      }
    }

    // Get organization ID based on domain
    const currentDomain = window.location.hostname;
    let organizationId: string;

    if (
      currentDomain === "idnc-staging.westusadnc.com" ||
      currentDomain.startsWith("idnc-staging.")
    ) {
      organizationId = "1"; // Staging environment
    } else {
      organizationId = "41"; // All other domains
    }

    if (!organizationId) {
      toast.error("Organization ID not found. Please log in again.");
      return;
    }

    try {
      const { default: whitelistDomainService } = await import(
        "@/services/whitelistDomainService"
      );

      if (editingDomain) {
        // Update existing domain
        await whitelistDomainService.update(
          parseInt(organizationId),
          editingDomain.id,
          {
            status: newDomain.status,
            description: newDomain.description || undefined,
          }
        );
        toast.success("Domain updated successfully!");
        setEditingDomain(null);
      } else {
        // Add new domain
        await whitelistDomainService.create(parseInt(organizationId), {
          domain: newDomain.domain,
          status: newDomain.status,
          description: newDomain.description || undefined,
        });
        toast.success("Domain added successfully!");
      }

      setNewDomain({ domain: "", description: "", status: "active" });
      setShowAddDomainModal(false);
      loadWhitelistDomains(); // Reload the list
    } catch (error: any) {
      console.error("Domain save error:", error);
      toast.error(error.message || "Failed to save domain");
    }
  };

  const handleEditDomain = (domain: WhitelistDomain) => {
    setEditingDomain(domain);
    setNewDomain({
      domain: domain.domain,
      description: domain.description || "",
      status: domain.status,
    });
    setShowAddDomainModal(true);
  };

  const handleDeleteDomain = async (id: string) => {
    // Find the domain to get its name for the confirmation
    const domain = whitelistDomains.find((d) => d.id === id);
    if (!domain) return;

    setConfirmAction({
      type: "delete",
      domainId: id,
      domainName: domain.domain,
    });
  };

  const handleToggleDomainStatus = async (
    id: string,
    currentStatus: "active" | "inactive"
  ) => {
    // Find the domain to get its name for the confirmation
    const domain = whitelistDomains.find((d) => d.id === id);
    if (!domain) return;

    setConfirmAction({
      type: "deactivate",
      domainId: id,
      domainName: domain.domain,
      currentStatus,
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    const { type, domainId, currentStatus } = confirmAction;
    // Get organization ID based on domain
    const currentDomain = window.location.hostname;
    let organizationId: string;

    if (
      currentDomain === "idnc-staging.westusadnc.com" ||
      currentDomain.startsWith("idnc-staging.")
    ) {
      organizationId = "1"; // Staging environment
    } else {
      organizationId = "41"; // All other domains
    }

    if (!organizationId) {
      toast.error("Organization ID not found. Please log in again.");
      setConfirmAction(null);
      return;
    }

    try {
      const { default: whitelistDomainService } = await import(
        "@/services/whitelistDomainService"
      );

      if (type === "delete") {
        await whitelistDomainService.delete(parseInt(organizationId), domainId);
        toast.success("Domain deleted successfully!");
      } else if (type === "deactivate") {
        await whitelistDomainService.toggleStatus(
          parseInt(organizationId),
          domainId,
          currentStatus!
        );
        toast.success(
          `Domain ${
            currentStatus === "active" ? "deactivated" : "activated"
          } successfully!`
        );
      }

      loadWhitelistDomains(); // Reload the list
    } catch (error: any) {
      console.error(`${type} domain error:`, error);
      toast.error(error.message || `Failed to ${type} domain`);
    } finally {
      setConfirmAction(null);
    }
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
      sidebar={<AdminSidebar activeView={activeView} />}
    >
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-foreground">
                  Domain Access Settings
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddDomainModal(true)}
                  className="bg-gradient-to-r from-primary to-primary/80 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Domain
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    Domain Access Control
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Manage whitelist domains for secure access
                  </p>
                </div>
              </div>

              {/* Domain List */}
              <div className="space-y-4">
                {whitelistDomains.map((domain) => (
                  <div
                    key={domain.id}
                    className="bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-primary" />
                        <div className="flex gap-4">
                          <h4 className="font-semibold text-foreground">
                            {domain.domain}
                          </h4>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              domain.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {domain.status === "active" ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleToggleDomainStatus(domain.id, domain.status)
                          }
                          className={`group relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                            domain.status === "active"
                              ? "bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 border border-amber-200 hover:from-amber-100 hover:to-orange-100 hover:shadow-md hover:scale-[1.02]"
                              : "bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 border border-emerald-200 hover:from-emerald-100 hover:to-green-100 hover:shadow-md hover:scale-[1.02]"
                          }`}
                        >
                          {domain.status === "active" ? (
                            <>
                              <Power className="w-4 h-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Power className="w-4 h-4" />
                              Activate
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleEditDomain(domain)}
                          className="group relative p-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-xl border border-blue-200 hover:from-blue-100 hover:to-indigo-100 hover:shadow-md hover:scale-[1.02] transition-all duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDomain(domain.id)}
                          className="group relative p-2.5 bg-gradient-to-r from-red-50 to-rose-50 text-red-700 rounded-xl border border-red-200 hover:from-red-100 hover:to-rose-100 hover:shadow-md hover:scale-[1.02] transition-all duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {domain.description && (
                      <div className="mt-3 text-sm text-muted-foreground">
                        <p>{domain.description}</p>
                      </div>
                    )}
                    <div className="mt-2 text-xs text-muted-foreground">
                      <p>
                        Last updated:{" "}
                        {domain.updated_at
                          ? (() => {
                              const date = new Date(domain.updated_at);
                              return isNaN(date.getTime())
                                ? "Invalid Date"
                                : date.toLocaleDateString();
                            })()
                          : (() => {
                              const date = new Date(domain.created_at);
                              return isNaN(date.getTime())
                                ? "Invalid Date"
                                : date.toLocaleDateString();
                            })()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-white h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <AdminSidebar activeView="settings" />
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
                  setNewDomain({
                    domain: "",
                    description: "",
                    status: "active",
                  });
                }}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Domain Input */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Domain Name *
                </label>
                <input
                  type="text"
                  value={newDomain.domain}
                  onChange={(e) =>
                    setNewDomain({ ...newDomain, domain: e.target.value })
                  }
                  placeholder="example.com"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                  <span className="text-muted-foreground ml-2">
                    ({newDomain.description.length}/250 characters)
                  </span>
                </label>
                <textarea
                  value={newDomain.description}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 250) {
                      setNewDomain({ ...newDomain, description: value });
                    } else {
                      toast.error("Description cannot exceed 250 characters");
                    }
                  }}
                  placeholder="Optional description for this domain (max 250 characters)"
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
                {newDomain.description.length > 200 && (
                  <p className="text-xs text-amber-600 mt-1">
                    {250 - newDomain.description.length} characters remaining
                  </p>
                )}
              </div>

              {/* Status Toggle */}
              <div>
                <label className="flex items-center justify-between p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80">
                  <div>
                    <p className="font-medium">Active Status</p>
                    <p className="text-sm text-muted-foreground">
                      Enable this domain access rule
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={newDomain.status === "active"}
                    onChange={(e) =>
                      setNewDomain({
                        ...newDomain,
                        status: e.target.checked ? "active" : "inactive",
                      })
                    }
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
                    setNewDomain({
                      domain: "",
                      description: "",
                      status: "active",
                    });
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

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  confirmAction.type === "delete"
                    ? "bg-gradient-to-br from-red-100 to-rose-100"
                    : confirmAction.currentStatus === "active"
                    ? "bg-gradient-to-br from-amber-100 to-orange-100"
                    : "bg-gradient-to-br from-emerald-100 to-green-100"
                }`}
              >
                {confirmAction.type === "delete" ? (
                  <Trash2 className="w-6 h-6 text-red-600" />
                ) : (
                  <Power
                    className={`w-6 h-6 ${
                      confirmAction.currentStatus === "active"
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }`}
                  />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  {confirmAction.type === "delete"
                    ? "Delete Domain"
                    : confirmAction.currentStatus === "active"
                    ? "Deactivate Domain"
                    : "Activate Domain"}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {confirmAction.type === "delete"
                    ? "This action cannot be undone. The domain will be permanently removed."
                    : `This will ${
                        confirmAction.currentStatus === "active"
                          ? "deactivate"
                          : "activate"
                      } the domain access.`}
                </p>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 mb-6">
              <p className="text-sm font-medium text-foreground">Domain:</p>
              <p className="text-lg font-semibold text-primary mt-1">
                {confirmAction.domainName}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 px-4 py-3 border border-border rounded-xl font-medium hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`flex-1 px-4 py-3 rounded-xl font-medium text-white transition-all duration-200 ${
                  confirmAction.type === "delete"
                    ? "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 hover:shadow-lg"
                    : confirmAction.currentStatus === "active"
                    ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 hover:shadow-lg"
                    : "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 hover:shadow-lg"
                }`}
              >
                {confirmAction.type === "delete"
                  ? "Delete Domain"
                  : confirmAction.currentStatus === "active"
                  ? "Deactivate"
                  : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
