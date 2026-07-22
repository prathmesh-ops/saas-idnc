"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Head from "next/head";
import { generateOrganizationsSchema } from "@/lib/jsonld";
import {
  Plus,
  MoreVertical,
  Eye,
  UserPlus,
  Edit,
  Trash2,
  AlertTriangle,
  X,
  Mail,
  User,
  CheckCircle,
  Clock,
  XCircle,
  Loader2,
  RefreshCw,
  Building2,
  Users,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import {
  fetchOrganizations,
  deleteOrganization as deleteOrgAction,
  updateOrganization,
} from "@/store/actions/organizationActions";
import type { Organization as APIOrganization } from "@/store/actions/organizationActions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  const {
    organizations,
    loading,
    error,
    pagination,
    deleteLoading,
    updateLoading,
  } = useSelector((state: RootState) => state.organizations);

  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Invite Admin Sidebar
  const [inviteSidebarOpen, setInviteSidebarOpen] = useState(false);
  const [selectedOrgForInvite, setSelectedOrgForInvite] =
    useState<APIOrganization | null>(null);
  const [invites, setInvites] = useState<AdminInvite[]>([]);
  const [inviteForm, setInviteForm] = useState({ name: "", email: "" });

  // Confirmation Dialogs
  const [suspendDialog, setSuspendDialog] = useState<APIOrganization | null>(
    null
  );
  const [deleteDialog, setDeleteDialog] = useState<APIOrganization | null>(
    null
  );

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch organizations on mount and when filters change
  useEffect(() => {
    dispatch(
      fetchOrganizations(
        currentPage,
        itemsPerPage,
        debouncedSearch,
        statusFilter
      )
    );
  }, [dispatch, currentPage, debouncedSearch, statusFilter]);

  // Refresh organizations
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await dispatch(
      fetchOrganizations(
        currentPage,
        itemsPerPage,
        debouncedSearch,
        statusFilter
      )
    );
    setIsRefreshing(false);
  };

  // Use server-side filtered and paginated data
  const totalPages = pagination?.totalPages || 1;
  const totalRecords = pagination?.totalRecords || 0;
  const paginatedOrgs = organizations;

  // Reset to page 1 when filters change
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [debouncedSearch, statusFilter]);

  const handleInviteAdmin = (org: APIOrganization) => {
    setSelectedOrgForInvite(org);
    // Load existing invites for this org (mock data)
    setInvites([
      {
        id: "1",
        name: "John Admin",
        email: "john@example.com",
        status: "accepted",
        sentAt: "2024-10-15",
      },
      {
        id: "2",
        name: "Jane Manager",
        email: "jane@example.com",
        status: "sent",
        sentAt: "2024-11-01",
      },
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
        await dispatch(
          updateOrganization(suspendDialog.id, { status: "suspended" })
        );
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
    {
      id: "edit",
      icon: Edit,
      label: "Edit Organization",
      color: "text-foreground",
    },
    {
      id: "invite",
      icon: UserPlus,
      label: "Invite Admin",
      color: "text-blue-600",
    },
    {
      id: "suspend",
      icon: AlertTriangle,
      label: "Suspend Organization",
      color: "text-orange-600",
    },
    {
      id: "delete",
      icon: Trash2,
      label: "Delete Organization",
      color: "text-red-600",
    },
  ];

  // Generate JSON-LD schemas for organizations page
  const organizationSchemas = generateOrganizationsSchema();

  return (
    <>
      <Head>
        {organizationSchemas.map((schema, index) => (
          <script
            key={`jsonld-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema),
            }}
          />
        ))}
      </Head>
      <div className="min-h-screen relative overflow-hidden">
        {/* Animated Background */}
        {/* <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5 dark:from-primary/10 dark:via-purple-500/10 dark:to-pink-500/10">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-primary rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div> */}

        <div className="relative space-y-8 p-8">
          {/* Premium Header with Glassmorphism */}
          <div className="relative rounded-3xl border border-white/20 bg-white/10 dark:bg-black/10 backdrop-blur-xl p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-600/20 dark:from-primary/30 dark:to-purple-600/30 backdrop-blur-sm">
                    <Building2 className="h-10 w-10 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-medium text-muted-foreground tracking-wider leading-relaxed">
                      Organizations
                    </h1>
                    <p className="text-muted-foreground text-lg font-medium">
                      Manage all organizations across your platform
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => router.push("/admin/organizations/new")}
                  size="lg"
                  className="gap-2 h-14 px-8 bg-gradient-to-r from-primary to-secondary-600 hover:from-primary/90 hover:to-secondary-600/90 shadow-2xl hover:shadow-primary/50 transition-all transform hover:scale-105 font-semibold"
                >
                  <Plus className="h-5 w-5" />
                  Add Organization
                </Button>
              </div>
            </div>
          </div>

          {/* Premium Stats Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="group relative overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl hover:scale-110 hover:-translate-y-2 border-2 border-gray-200 hover:border-blue-500/50 dark:hover:border-blue-500/30 bg-gradient-to-br from-blue-500/5 via-card to-card dark:from-blue-500/10 dark:via-card dark:to-card/80 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
                <CardTitle className="text-sm font-bold text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-wider">
                  Total Organizations
                </CardTitle>
                <div className="p-2 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 dark:from-blue-500/30 dark:to-blue-600/20 group-hover:from-blue-500/30 group-hover:to-blue-600/20 dark:group-hover:from-blue-500/40 dark:group-hover:to-blue-600/30 transition-all shadow-lg group-hover:shadow-blue-500/50">
                  <Building2 className="h-7 w-7 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-all duration-500" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-5xl font-black text-foreground tracking-tighter group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {pagination?.totalRecords || 0}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"></div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Across all regions
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="group relative overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl hover:scale-110 hover:-translate-y-2 border-2 border-gray-200 hover:border-blue-500/50 dark:hover:border-blue-500/30 bg-gradient-to-br from-blue-500/5 via-card to-card dark:from-blue-500/10 dark:via-card dark:to-card/80 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-bold text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors uppercase tracking-wider">
                  Active
                </CardTitle>
                <div className="p-2 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 dark:from-emerald-500/20 dark:to-emerald-600/10 group-hover:from-emerald-500/20 group-hover:to-emerald-600/10 dark:group-hover:from-emerald-500/30 dark:group-hover:to-emerald-600/20 transition-all">
                  <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-5xl font-black text-foreground tracking-tighter group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {organizations?.filter((o) => o.status === "active").length ||
                    0}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full"></div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Currently operational
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 border-gray-200 hover:border-purple-500/50 dark:hover:border-purple-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-bold text-muted-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors uppercase tracking-wider">
                  Total Agents
                </CardTitle>
                <div className="p-2 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 group-hover:from-purple-500/20 group-hover:to-purple-600/10 dark:group-hover:from-purple-500/30 dark:group-hover:to-purple-600/20 transition-all">
                  <Users className="h-6 w-6 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-5xl font-black text-foreground tracking-tighter group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {organizations?.reduce(
                    (sum, org) => sum + (org.agents_count || 0),
                    0
                  ) || 0}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"></div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Platform-wide
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 border-gray-200 hover:border-orange-500/50 dark:hover:border-orange-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-bold text-muted-foreground group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors uppercase tracking-wider">
                  IDNC Numbers
                </CardTitle>
                <div className="p-2 rounded-2xl bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 group-hover:from-orange-500/20 group-hover:to-orange-600/10 dark:group-hover:from-orange-500/30 dark:group-hover:to-orange-600/20 transition-all">
                  <Activity className="h-6 w-6 text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-5xl font-black text-foreground tracking-tighter group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                  {organizations?.reduce(
                    (sum, org) => sum + (org.idnc_numbers_count || 0),
                    0
                  ) || 0}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full"></div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Total registered
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filters */}
          <Card className="border-2 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search by name, subdomain, or domain..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-12 border-2 focus:border-primary/50 dark:focus:border-primary/30 focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="w-40">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-12 rounded-xl border-2 border-border hover:border-primary/30 dark:hover:border-primary/20 px-4 bg-background text-foreground font-medium transition-all cursor-pointer">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">✓ Active</SelectItem>
                      <SelectItem value="pending_activation">
                        ⏳ Pending Activation
                      </SelectItem>
                      <SelectItem value="suspended">⛔ Suspended</SelectItem>
                      <SelectItem value="inactive">○ Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Organizations Table */}
          <Card className="border-2 overflow-hidden bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : error ? (
                <div className="text-center py-12 text-destructive">
                  <p className="font-semibold">Error loading organizations</p>
                  <p className="text-sm text-muted-foreground mt-2">{error}</p>
                  <Button
                    onClick={handleRefresh}
                    variant="outline"
                    className="mt-4"
                  >
                    Try Again
                  </Button>
                </div>
              ) : paginatedOrgs?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No organizations found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table className="w-full border border-border/50 rounded-xl overflow-hidden shadow-sm">
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Organization
                        </TableHead>
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Domain
                        </TableHead>
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Status
                        </TableHead>
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Subdomain
                        </TableHead>
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Agents
                        </TableHead>
                        {/* <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                        Plan
                      </TableHead> */}
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Created
                        </TableHead>
                        <TableHead className="text-left text-sm font-semibold text-foreground/90 px-6 py-4">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {paginatedOrgs?.map((org: any, index: number) => (
                        <TableRow
                          key={org.id}
                          className={cn(
                            "group hover:bg-gradient-to-r hover:from-primary/5 hover:to-accent/5 transition-all duration-200 cursor-pointer border-l-4 border-l-transparent hover:border-l-primary"
                          )}
                          onClick={() =>
                            router.push(`/admin/organizations/${org.id}`)
                          }
                          style={{ animationDelay: `${index * 25}ms` }}
                        >
                          {/* Organization */}
                          <TableCell className="px-6 py-4">
                            <div className="font-medium text-primary hover:underline tracking-tight">
                              {org.organization_name}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {org.organization_id}
                            </div>
                          </TableCell>

                          {/* Domain */}
                          <TableCell className="text-sm text-muted-foreground px-6 py-4">
                            {org.custom_domain || "-"}
                          </TableCell>

                          {/* Status */}
                          <TableCell className="px-6 py-4">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium uppercase",
                                org.status === "active" &&
                                "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                org.status === "pending_activation" &&
                                "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                                org.status === "suspended" &&
                                "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                                org.status === "inactive" &&
                                "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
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
                              {org.status.replace("_", " ").toUpperCase()}
                            </span>
                          </TableCell>

                          {/* Subdomain */}
                          <TableCell className="text-sm text-muted-foreground px-6 py-4">
                            {org.subdomain || "-"}
                          </TableCell>

                          {/* Agents */}
                          <TableCell className="text-sm font-medium text-foreground px-6 py-4">
                            {org.agents_count || 0}
                          </TableCell>

                          {/* Plan */}
                          {/* <TableCell className="text-sm text-muted-foreground px-6 py-4">
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            {org.plan_name || "N/A"}
                          </span>
                        </TableCell> */}

                          {/* Created Date */}
                          <TableCell className="text-sm text-muted-foreground px-6 py-4 whitespace-nowrap">
                            {new Date(org.created_at).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </TableCell>

                          {/* Actions */}
                          <TableCell
                            className="px-6 py-4 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="relative">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="hover:bg-accent/30 transition-all"
                                onClick={() =>
                                  setActionMenu(
                                    actionMenu === org.id ? null : org.id
                                  )
                                }
                              >
                                <MoreVertical className="h-4 w-4 text-muted-foreground" />
                              </Button>

                              {actionMenu === org.id && (
                                <>
                                  <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setActionMenu(null)}
                                  />
                                  <div className="absolute right-0 top-10 z-50 w-56 rounded-lg border border-border bg-popover shadow-lg overflow-hidden backdrop-blur-sm">
                                    {actions.map((action, idx) => (
                                      <button
                                        key={action.id}
                                        onClick={() => {
                                          if (action.id === "invite")
                                            handleInviteAdmin(org);
                                          else if (action.id === "suspend") {
                                            setSuspendDialog(org);
                                            setActionMenu(null);
                                          } else if (action.id === "delete") {
                                            setDeleteDialog(org);
                                            setActionMenu(null);
                                          } else if (action.id === "view")
                                            router.push(
                                              `/admin/organizations/${org.id}`
                                            );
                                          else if (action.id === "edit")
                                            router.push(
                                              `/admin/organizations/new?edit=${org.id}`
                                            );
                                        }}
                                        disabled={action.id === "invite"}
                                        className={cn(
                                          "flex w-full items-center gap-3 px-4 py-3 text-sm transition-colors",
                                          idx === 0 && "rounded-t-lg",
                                          idx === actions.length - 1 &&
                                          "rounded-b-lg",
                                          action.id === "invite"
                                            ? "cursor-not-allowed opacity-60 bg-muted text-muted-foreground"
                                            : "hover:bg-accent/20 text-foreground"
                                        )}
                                      >
                                        <action.icon className="h-4 w-4 text-muted-foreground" />
                                        {action.label}
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Pagination */}
              {!loading && paginatedOrgs && paginatedOrgs.length > 0 && (
                <div className="border-t border-border p-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                      {Math.min(currentPage * itemsPerPage, totalRecords)} of{" "}
                      {totalRecords} organizations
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
                      <span className="text-sm font-medium px-4">
                        Page {currentPage} of {totalPages}
                      </span>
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
              <div
                className="fixed inset-0 bg-black/50 z-40"
                onClick={() => setInviteSidebarOpen(false)}
              />
              <div className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-background z-50 shadow-2xl overflow-y-auto">
                <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 shadow-lg z-10 dark:bg-gradient-to-r dark:from-blue-900 dark:to-indigo-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white dark:text-white">
                        Invite Admin
                      </h2>
                      <p className="text-sm text-blue-100 mt-1">
                        {selectedOrgForInvite?.organization_name}
                      </p>
                    </div>
                    <button
                      onClick={() => setInviteSidebarOpen(false)}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Invite Form */}
                  <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-4">
                      Send New Invite
                    </h3>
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
                          onChange={(e) =>
                            setInviteForm({ ...inviteForm, name: e.target.value })
                          }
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
                          onChange={(e) =>
                            setInviteForm({
                              ...inviteForm,
                              email: e.target.value,
                            })
                          }
                          placeholder="admin@example.com"
                        />
                      </div>
                      <Button
                        onClick={handleSendInvite}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Send Invite
                      </Button>
                    </div>
                  </div>

                  {/* Existing Invites */}
                  <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <h3 className="font-semibold text-foreground mb-4">
                      Admin Invites ({invites.length})
                    </h3>
                    <div className="space-y-3">
                      {invites.map((invite) => (
                        <div
                          key={invite.id}
                          className="bg-gradient-to-r from-blue-50 to-blue-100 dark:bg-gradient-to-r dark:from-blue-900 dark:to-blue-800 border rounded-lg p-4"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium">{invite.name}</p>
                                <span
                                  className={cn(
                                    "text-xs px-2 py-0.5 rounded-full font-medium uppercase",
                                    invite.status === "accepted" &&
                                    "bg-green-100 text-green-700",
                                    invite.status === "sent" &&
                                    "bg-blue-100 text-blue-700",
                                    invite.status === "pending" &&
                                    "bg-yellow-100 text-yellow-700"
                                  )}
                                >
                                  {invite.status === "accepted" && (
                                    <CheckCircle className="w-3 h-3 inline mr-1" />
                                  )}
                                  {invite.status === "sent" && (
                                    <Clock className="w-3 h-3 inline mr-1" />
                                  )}
                                  {invite.status === "pending" && (
                                    <Clock className="w-3 h-3 inline mr-1" />
                                  )}
                                  {invite.status.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {invite.email}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Sent:{" "}
                                {new Date(invite.sentAt).toLocaleDateString()}
                              </p>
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
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Suspend Organization
                  </h3>
                </div>
                <p className="text-muted-foreground mb-6">
                  Are you sure you want to suspend{" "}
                  <strong>{suspendDialog.organization_name}</strong>? This will
                  temporarily disable access for all users in this organization.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={handleSuspendOrg}
                    variant="destructive"
                    className="flex-1 bg-orange-600 hover:bg-orange-700"
                  >
                    Suspend Organization
                  </Button>
                  <Button
                    onClick={() => setSuspendDialog(null)}
                    variant="outline"
                    className="flex-1"
                  >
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
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Delete Organization
                  </h3>
                </div>
                <p className="text-muted-foreground mb-6">
                  Are you sure you want to delete{" "}
                  <strong>{deleteDialog.organization_name}</strong>? This action
                  cannot be undone and will permanently remove all data associated
                  with this organization.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={handleDeleteOrg}
                    variant="destructive"
                    className="flex-1"
                  >
                    Delete Permanently
                  </Button>
                  <Button
                    onClick={() => setDeleteDialog(null)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
