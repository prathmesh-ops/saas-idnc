"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, MoreVertical, Eye, UserPlus, Edit, Trash2, AlertTriangle, X, Mail, User, CheckCircle, Clock, XCircle, Loader2, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { fetchOrganizations, deleteOrganization as deleteOrgAction, updateOrganization } from "@/store/actions/organizationActions";
import type { Organization as APIOrganization } from "@/store/actions/organizationActions";

interface AdminInvite {
  id: string;
  name: string;
  email: string;
  status: "sent" | "accepted" | "pending";
  sentAt: string;
}

export default function OrganizationsPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { organizations, loading, error, pagination, deleteLoading, updateLoading } = useSelector(
    (state: RootState) => state.organizations
  );
  
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Invite Admin Sidebar
  const [inviteSidebarOpen, setInviteSidebarOpen] = useState(false);
  const [selectedOrgForInvite, setSelectedOrgForInvite] = useState<APIOrganization | null>(null);
  const [invites, setInvites] = useState<AdminInvite[]>([]);
  const [inviteForm, setInviteForm] = useState({ name: "", email: "" });
  
  // Confirmation Dialogs
  const [suspendDialog, setSuspendDialog] = useState<APIOrganization | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<APIOrganization | null>(null);

  // Fetch organizations on mount
  useEffect(() => {
    dispatch(fetchOrganizations(currentPage, itemsPerPage));
  }, [dispatch, currentPage]);

  // Refresh organizations
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await dispatch(fetchOrganizations(currentPage, itemsPerPage));
    setIsRefreshing(false);
  };

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch = org.organization_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.subdomain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.custom_domain.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || org.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Use API pagination
  const totalPages = pagination?.totalPages || 1;
  const paginatedOrgs = filteredOrgs;

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const handleInviteAdmin = (org: APIOrganization) => {
    setSelectedOrgForInvite(org);
    // Load existing invites for this org (mock data)
    setInvites([
      { id: "1", name: "John Admin", email: "john@example.com", status: "accepted", sentAt: "2024-10-15" },
      { id: "2", name: "Jane Manager", email: "jane@example.com", status: "sent", sentAt: "2024-11-01" },
    ]);
    setInviteSidebarOpen(true);
    setActionMenu(null);
  };

  const handleSendInvite = () => {
    if (!inviteForm.name || !inviteForm.email) return;
    
    const newInvite: AdminInvite = {
      id: Date.now().toString(),
      name: inviteForm.name,
      email: inviteForm.email,
      status: "sent",
      sentAt: new Date().toISOString().split("T")[0],
    };
    
    setInvites([...invites, newInvite]);
    setInviteForm({ name: "", email: "" });
  };

  const handleRemoveInvite = (inviteId: string) => {
    setInvites(invites.filter((inv) => inv.id !== inviteId));
  };

  const handleSuspendOrg = async () => {
    if (suspendDialog) {
      try {
        await dispatch(updateOrganization(suspendDialog.id, { status: "suspended" }));
        setSuspendDialog(null);
      } catch (error) {
        console.error("Failed to suspend organization:", error);
      }
    }
  };

  const handleActivateOrg = async (orgId: string) => {
    try {
      await dispatch(updateOrganization(orgId, { status: "active" }));
    } catch (error) {
      console.error("Failed to activate organization:", error);
    }
  };

  const handleDeleteOrg = async () => {
    if (deleteDialog) {
      try {
        await dispatch(deleteOrgAction(deleteDialog.id));
        setDeleteDialog(null);
      } catch (error) {
        console.error("Failed to delete organization:", error);
      }
    }
  };

  const actions = [
    { id: "view", icon: Eye, label: "View Details", color: "text-foreground" },
    { id: "edit", icon: Edit, label: "Edit Organization", color: "text-foreground" },
    { id: "invite", icon: UserPlus, label: "Invite Admin", color: "text-blue-600" },
    { id: "suspend", icon: AlertTriangle, label: "Suspend Organization", color: "text-orange-600" },
    { id: "delete", icon: Trash2, label: "Delete Organization", color: "text-red-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Organization Management</h1>
          <p className="text-muted-foreground">Manage all organizations and their settings</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
          >
            <RefreshCw className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")} />
            Refresh
          </Button>
          <Button onClick={() => router.push("/admin/organizations/new")} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
            <Plus className="mr-2 h-4 w-4" />
            Create Organization
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Organizations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{pagination?.totalRecords || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {organizations.filter((o) => o.status === "active").length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Agents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {organizations.reduce((sum, org) => sum + (org.agents_count || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">IDNC Numbers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {organizations.reduce((sum, org) => sum + (org.idnc_numbers_count || 0), 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search organizations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending_activation">Pending Activation</option>
          <option value="suspended">Suspended</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Organizations Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-12 text-destructive">
              <p className="font-semibold">Error loading organizations</p>
              <p className="text-sm text-muted-foreground mt-2">{error}</p>
              <Button onClick={handleRefresh} variant="outline" className="mt-4">
                Try Again
              </Button>
            </div>
          ) : paginatedOrgs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No organizations found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Organization</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Domain</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Subdomain</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Agents</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Plan</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Created</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedOrgs.map((org) => (
                    <tr key={org.id} className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => router.push(`/admin/organizations/${org.id}`)}>
                      <td className="px-6 py-4">
                        <div className="font-medium text-primary hover:underline">{org.organization_name}</div>
                        <div className="text-xs text-muted-foreground">{org.organization_id}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{org.custom_domain}</td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
                            org.status === "active" && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                            org.status === "pending_activation" && "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                            org.status === "suspended" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                            org.status === "inactive" && "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                          )}
                        >
                          {org.status === "pending_activation" && (
                            <Clock className="h-3 w-3" />
                          )}
                          {org.status === "active" && (
                            <CheckCircle className="h-3 w-3" />
                          )}
                          {org.status === "suspended" && (
                            <XCircle className="h-3 w-3" />
                          )}
                          {org.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{org.subdomain}</td>
                      <td className="px-6 py-4 text-sm text-foreground">{org.agents_count || 0}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          {org.plan_name || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(org.created_at).toLocaleDateString()}
                      </td>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setActionMenu(actionMenu === org.id ? null : org.id)}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>

                        {actionMenu === org.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />
                            <div className="absolute right-0 top-10 z-50 w-56 rounded-lg border border-border bg-card shadow-lg">
                              {actions.map((action, idx) => (
                                <button
                                  key={action.id}
                                  onClick={() => {
                                    if (action.id === "invite") {
                                      handleInviteAdmin(org);
                                    } else if (action.id === "suspend") {
                                      setSuspendDialog(org);
                                      setActionMenu(null);
                                    } else if (action.id === "delete") {
                                      setDeleteDialog(org);
                                      setActionMenu(null);
                                    } else if (action.id === "view") {
                                      router.push(`/admin/organizations/${org.id}`);
                                    } else if (action.id === "edit") {
                                      router.push(`/admin/organizations/new?edit=${org.id}`);
                                    }
                                  }}
                                  className={cn(
                                    "flex w-full items-center gap-3 px-4 py-3 text-sm hover:bg-accent/20 transition-colors",
                                    action.color,
                                    idx === 0 && "rounded-t-lg",
                                    idx === actions.length - 1 && "rounded-b-lg"
                                  )}
                                >
                                  <action.icon className="h-4 w-4" />
                                  {action.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="border-t border-border p-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages} ({pagination?.totalRecords || 0} total organizations)
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(page)}
                            className="w-10"
                          >
                            {page}
                          </Button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page} className="px-2">...</span>;
                      }
                      return null;
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Admin Sidebar */}
      {inviteSidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setInviteSidebarOpen(false)} />
          <div className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-background z-50 shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 shadow-lg z-10 dark:bg-gradient-to-r dark:from-blue-900 dark:to-indigo-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white dark:text-white">Invite Admin</h2>
                  <p className="text-sm text-blue-100 mt-1">{selectedOrgForInvite?.organization_name}</p>
                </div>
                <button onClick={() => setInviteSidebarOpen(false)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Invite Form */}
              <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-4">Send New Invite</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>Admin Name *</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      value={inviteForm.name}
                      onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                      placeholder="Enter admin name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span>Email Address *</span>
                      </div>
                    </label>
                    <Input
                      type="email"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                      placeholder="admin@example.com"
                    />
                  </div>
                  <Button onClick={handleSendInvite} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Invite
                  </Button>
                </div>
              </div>

              {/* Existing Invites */}
              <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <h3 className="font-semibold text-foreground mb-4">Admin Invites ({invites.length})</h3>
                <div className="space-y-3">
                  {invites.map((invite) => (
                    <div key={invite.id} className="bg-gradient-to-r from-blue-50 to-blue-100 dark:bg-gradient-to-r dark:from-blue-900 dark:to-blue-800 border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium">{invite.name}</p>
                            <span
                              className={cn(
                                "text-xs px-2 py-0.5 rounded-full font-medium",
                                invite.status === "accepted" && "bg-green-100 text-green-700",
                                invite.status === "sent" && "bg-blue-100 text-blue-700",
                                invite.status === "pending" && "bg-yellow-100 text-yellow-700"
                              )}
                            >
                              {invite.status === "accepted" && <CheckCircle className="w-3 h-3 inline mr-1" />}
                              {invite.status === "sent" && <Clock className="w-3 h-3 inline mr-1" />}
                              {invite.status === "pending" && <Clock className="w-3 h-3 inline mr-1" />}
                              {invite.status}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">{invite.email}</p>
                          <p className="text-xs text-muted-foreground mt-1">Sent: {new Date(invite.sentAt).toLocaleDateString()}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveInvite(invite.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove invite"
                        >
                          <XCircle className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {invites.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Mail className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No invites sent yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Suspend Confirmation Dialog */}
      {suspendDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Suspend Organization</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to suspend <strong>{suspendDialog.organization_name}</strong>? 
              This will temporarily disable access for all users in this organization.
            </p>
            <div className="flex gap-3">
              <Button onClick={handleSuspendOrg} variant="destructive" className="flex-1 bg-orange-600 hover:bg-orange-700">
                Suspend Organization
              </Button>
              <Button onClick={() => setSuspendDialog(null)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Delete Organization</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete <strong>{deleteDialog.organization_name}</strong>? 
              This action cannot be undone and will permanently remove all data associated with this organization.
            </p>
            <div className="flex gap-3">
              <Button onClick={handleDeleteOrg} variant="destructive" className="flex-1">
                Delete Permanently
              </Button>
              <Button onClick={() => setDeleteDialog(null)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
