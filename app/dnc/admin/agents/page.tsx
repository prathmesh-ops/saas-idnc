"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Eye,
  Edit,
  UserX,
  UserCheck,
  Users,
  Activity,
  TrendingUp,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { StatCard } from "@/components/admin/stat-card";
import {
  GlobalFilter,
  GlobalFilterState,
} from "@/components/admin/global-filter";
import {
  AgentSidebar,
  AgentFormValues,
  emptyAgentValues,
} from "@/components/admin/agent-sidebar";
import { AIInsightsButton } from "@/components/admin/ai-insights-button";
import { AIInsightsSheet } from "@/components/admin/ai-insights-sheet";
import { AgentAIInsights } from "@/components/admin/agent-ai-insights";
import { formatDistanceToNow } from "date-fns";
import { toast } from "react-toastify";

interface Agent {
  id: string;
  agent_id: string;
  agent_name: string;
  email: string;
  phone?: string;
  total_entries: number;
  last_activity: string;
  status?: "active" | "inactive";
  compliance_accepted: boolean;
  created_at: string;
  updated_at: string;
}

export default function AgentManagementPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("agents");
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAgents, setTotalAgents] = useState(0);
  const [pageLimit] = useState(10);

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">(
    "add"
  );
  const [editValues, setEditValues] = useState<AgentFormValues | undefined>(
    undefined
  );

  // Dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [agentToUpdate, setAgentToUpdate] = useState<Agent | null>(null);
  const [statusAction, setStatusAction] = useState<"activate" | "disable">(
    "disable"
  );

  // AI Insights state
  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);

  // Filter state
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    search: "",
    dateRange: "7days",
    agentFilter: "all",
    statusFilter: "all",
  });

  useEffect(() => {
    fetchAgents();
  }, [currentPage]);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      // Import service dynamically
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const response = await dncAgentsService.getAgents(currentPage, pageLimit);
      console.log(response, "response");

      // Map API response to component interface
      const mappedAgents: Agent[] = (response.data || []).map((agent: any) => ({
        id: agent.id.toString(),
        agent_id: agent.id,
        agent_name: `${agent.first_name} ${agent.last_name}`,
        email: agent.email,
        phone: agent.phone || "-",
        total_entries: 0, // API doesn't provide this yet
        last_activity: agent.updated_at,
        status: (agent.is_active ? "active" : "inactive") as
          | "active"
          | "inactive",
        compliance_accepted: false, // API doesn't provide this yet
        created_at: agent.created_at,
        updated_at: agent.updated_at,
      }));

      setAgents(mappedAgents);
      setTotalPages(response.pagination.totalPages);
      setTotalAgents(response.pagination.total);
    } catch (error) {
      console.error("Failed to fetch agents:", error);
      toast.error("Failed to load agents");
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics (for current page only, as we don't have all agents loaded)
  const stats = useMemo(() => {
    const activeAgents = agents.filter(
      (a) => (a.status || "active") === "active"
    ).length;
    const inactiveAgents = agents.filter((a) => a.status === "inactive").length;
    const totalEntries = agents.reduce((sum, a) => sum + a.total_entries, 0);
    const averageEntries =
      agents.length > 0 ? Math.round(totalEntries / agents.length) : 0;
    const oneDayAgo = new Date(Date.now() - 86400000);
    const recentActivityCount = agents.filter(
      (a) => new Date(a.last_activity) > oneDayAgo
    ).length;

    return {
      totalAgents: totalAgents, // Use total from API pagination
      activeAgents,
      inactiveAgents,
      totalEntries,
      averageEntries,
      recentActivityCount,
    };
  }, [agents, totalAgents]);

  // Filter agents
  const filteredAgents = useMemo(() => {
    return agents
  }, [agents, globalFilters]);

  // Handlers
  const handleAddAgent = () => {
    setEditValues(emptyAgentValues);
    setSidebarMode("add");
    setSidebarOpen(true);
  };

  const handleViewAgent = (agent: Agent) => {
    setEditValues({
      id: agent.id,
      agent_name: agent.agent_name,
      email: agent.email,
      phone: agent.phone,
      status: agent.status || "active",
    });
    setSidebarMode("view");
    setSidebarOpen(true);
  };

  const handleEditAgent = (agent: Agent) => {
    setEditValues({
      id: agent.id,
      agent_name: agent.agent_name,
      email: agent.email,
      phone: agent.phone,
      status: agent.status || "active",
    });
    setSidebarMode("edit");
    setSidebarOpen(true);
  };

  const handleDisableAgent = (agent: Agent) => {
    setAgentToUpdate(agent);
    setStatusAction("disable");
    setStatusDialogOpen(true);
  };

  const handleActivateAgent = (agent: Agent) => {
    setAgentToUpdate(agent);
    setStatusAction("activate");
    setStatusDialogOpen(true);
  };

  const confirmStatusChange = async () => {
    if (!agentToUpdate) return;

    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );

      const newStatus = statusAction === "activate" ? "active" : "inactive";

      // Update agent status
      await dncAgentsService.updateAgent(parseInt(agentToUpdate.id), {
        status: newStatus,
      });

      toast.success(
        `Agent ${
          statusAction === "activate" ? "activated" : "disabled"
        } successfully`
      );
      await fetchAgents(); // Refresh list

      setStatusDialogOpen(false);
      setAgentToUpdate(null);
    } catch (error: any) {
      console.error(`Failed to ${statusAction} agent:`, error);
      toast.error(error.message || `Failed to ${statusAction} agent`);
    }
  };

  const handleSaveAgent = async (values: AgentFormValues) => {
    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );

      if (sidebarMode === "add") {
        // Create new agent
        await dncAgentsService.createAgent({
          agentName: values.agent_name,
          email: values.email,
          phone: values.phone,
          password: "TempPassword123!", // TODO: Generate or prompt for password
        });
        setSidebarOpen(false);

        toast.success("Agent created successfully");
        await fetchAgents(); // Refresh list
      } else if (sidebarMode === "edit") {
        // Update existing agent
        await dncAgentsService.updateAgent(parseInt(values.id || "0"), {
          agentName: values.agent_name,
          phone: values.phone,
          status: values.status,
        });
        setSidebarOpen(false);

        toast.success("Agent updated successfully");
        await fetchAgents(); // Refresh list
      }
    } catch (error: any) {
      setSidebarOpen(false);
      console.error("Failed to save agent:", error);
      toast.error(error.message || "Failed to save agent");
    }
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "agents") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };

  return (
    <>
    <DashboardLayout
      title="Agent Management"
      subtitle="Manage agents and permissions"
      sidebar={<AdminSidebar activeView={activeView} onViewChange={handleViewChange} />}
    >
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <StatCard
                title="Total Agents"
                value={stats.totalAgents}
                icon={Users}
                gradient="from-blue-500 to-indigo-600"
                iconBg="bg-gradient-to-br from-blue-200 to-indigo-200"
                iconColor="text-blue-600"
              />
              <StatCard
                title="Active Agents"
                value={stats.activeAgents}
                icon={Users}
                gradient="from-green-500 to-emerald-600"
                iconBg="bg-gradient-to-br from-green-200 to-emerald-200"
                iconColor="text-green-600"
                trend={{ value: 12, isPositive: true }}
              />
              <StatCard
                title="Inactive"
                value={stats.inactiveAgents}
                icon={UserX}
                gradient="from-gray-500 to-slate-600"
                iconBg="bg-gradient-to-br from-gray-200 to-slate-200"
                iconColor="text-gray-600"
              />
              <StatCard
                title="Total Entries"
                value={stats.totalEntries}
                icon={Activity}
                gradient="from-purple-500 to-pink-600"
                iconBg="bg-gradient-to-br from-purple-200 to-pink-200"
                iconColor="text-purple-600"
              />
              <StatCard
                title="Avg Entries"
                value={stats.averageEntries}
                icon={TrendingUp}
                gradient="from-orange-500 to-red-600"
                iconBg="bg-gradient-to-br from-orange-200 to-red-200"
                iconColor="text-orange-600"
                subtitle="per agent"
              />
              <StatCard
                title="Active Today"
                value={stats.recentActivityCount}
                icon={Clock}
                gradient="from-cyan-500 to-blue-600"
                iconBg="bg-gradient-to-br from-cyan-200 to-blue-200"
                iconColor="text-cyan-600"
              />
            </div>

            {/* Global Filter */}
            <GlobalFilter
              filters={globalFilters}
              onFiltersChange={setGlobalFilters}
              availableAgents={agents.map((a) => ({
                id: a.id,
                name: a.agent_name,
              }))}
              showAgentFilter={false}
            />

            {/* Header Actions */}
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-1 flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    All Agents
                  </h2>
                  <p className="text-sm text-muted-foreground ml-14">
                    {filteredAgents.length} agents displayed • Total: {totalAgents}
                  </p>
                </div>
                <button
                  onClick={handleAddAgent}
                  className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
                >
                  <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                  Add New Agent
                </button>
              </div>
            </div>

            {/* Agents Table */}
            <div className="bg-card border rounded-2xl overflow-hidden shadow-xl">
              {/* Table Header with Count */}
              <div className="p-5 border-b bg-gradient-to-r from-muted/50 to-muted/30">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                    <p className="text-sm font-medium text-foreground">
                      Showing{" "}
                      <span className="font-bold text-primary">
                        {(currentPage - 1) * pageLimit + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-bold text-primary">
                        {Math.min(currentPage * pageLimit, totalAgents)}
                      </span>{" "}
                      of{" "}
                      <span className="font-bold text-primary">
                        {totalAgents}
                      </span>{" "}
                      agents
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    Page {currentPage} of {totalPages}
                  </div>
                </div>
              </div>
              {loading ? (
                <div className="p-16 text-center">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary mx-auto mb-4"></div>
                    <Users className="w-8 h-8 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <p className="text-muted-foreground font-medium">Loading agents...</p>
                  <p className="text-xs text-muted-foreground mt-1">Please wait</p>
                </div>
              ) : filteredAgents.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Users className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No agents found</h3>
                  <p className="text-sm text-muted-foreground mb-6">Get started by adding your first agent</p>
                  <button
                    onClick={handleAddAgent}
                    className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Add Your First Agent
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                        <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                          Agent ID
                        </th>
                        <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Name</th>
                        <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Contact</th>
                        <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Entries</th>
                        <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                          Last Activity
                        </th>
                        <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Status</th>
                        <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                          Compliance
                        </th>
                        <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAgents.map((agent, index) => (
                        <tr
                          key={agent.id}
                          className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                {agent.agent_id.toString().slice(0, 2)}
                              </div>
                              <span className="font-mono text-sm text-muted-foreground">
                                #{agent.agent_id}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center font-semibold text-primary">
                                {agent.agent_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                              <div>
                                <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                  {agent.agent_name}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2 text-sm">
                                <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-muted-foreground">{agent.email}</span>
                              </div>
                              {agent.phone && agent.phone !== '-' && (
                                <div className="flex items-center gap-2 text-xs">
                                  <Phone className="w-3 h-3 text-muted-foreground" />
                                  <span className="text-muted-foreground">{agent.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl">
                              <span className="font-bold text-lg text-foreground">
                                {agent.total_entries}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                {formatDistanceToNow(new Date(agent.last_activity), { addSuffix: true })}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
                              (agent.status || "active") === "active"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                            }`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                (agent.status || "active") === "active" ? "bg-emerald-500" : "bg-gray-500"
                              }`}></div>
                              {(agent.status || "active").charAt(0).toUpperCase() + (agent.status || "active").slice(1)}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            {agent.compliance_accepted ? (
                              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold dark:bg-green-900/30 dark:text-green-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Accepted
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold dark:bg-orange-900/30 dark:text-orange-400">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Pending
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleViewAgent(agent)}
                                className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 group/btn"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                              </button>
                              <button
                                onClick={() => handleEditAgent(agent)}
                                className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                                title="Edit Agent"
                              >
                                <Edit className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                              </button>
                              {(agent.status || "active") === "active" ? (
                                <button
                                  onClick={() => handleDisableAgent(agent)}
                                  className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 group/btn"
                                  title="Disable Agent"
                                >
                                  <UserX className="w-4 h-4 text-red-600 group-hover/btn:scale-110 transition-transform" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleActivateAgent(agent)}
                                  className="p-2 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-all duration-200 group/btn"
                                  title="Activate Agent"
                                >
                                  <UserCheck className="w-4 h-4 text-green-600 group-hover/btn:scale-110 transition-transform" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Controls */}
              {!loading && filteredAgents.length > 0 && (
                <div className="p-5 border-t bg-gradient-to-r from-muted/30 to-muted/50">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground font-medium">
                      Page <span className="text-foreground font-semibold">{currentPage}</span> of <span className="text-foreground font-semibold">{totalPages}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        First
                      </button>
                      <button
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={currentPage === 1}
                        className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </button>
                      
                      {/* Page numbers */}
                      <div className="hidden sm:flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                                currentPage === pageNum
                                  ? "bg-primary text-primary-foreground shadow-md"
                                  : "hover:bg-muted border"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1)
                          )
                        }
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        Last
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
      {/* Agent Sidebar */}
      

      {/* Status Change Dialog */}
      {statusDialogOpen && agentToUpdate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4">
              {statusAction === "activate" ? "Activate Agent" : "Disable Agent"}
            </h3>
            <p className="text-muted-foreground mb-6">
              {statusAction === "activate" ? (
                <>
                  Are you sure you want to activate{" "}
                  <strong>{agentToUpdate.agent_name}</strong>? They will be able
                  to access the system again.
                </>
              ) : (
                <>
                  Are you sure you want to disable{" "}
                  <strong>{agentToUpdate.agent_name}</strong>? They will no
                  longer be able to access the system.
                </>
              )}
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmStatusChange}
                className={`flex-1 text-white px-4 py-2 rounded-lg font-semibold transition-colors ${
                  statusAction === "activate"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {statusAction === "activate"
                  ? "Activate Agent"
                  : "Disable Agent"}
              </button>
              <button
                onClick={() => {
                  setStatusDialogOpen(false);
                  setAgentToUpdate(null);
                }}
                className="flex-1 border px-4 py-2 rounded-lg font-semibold hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <AIInsightsSheet
        open={aiInsightsOpen}
        onClose={() => setAiInsightsOpen(false)}
        title="Agent Management Insights"
      >
        <AgentAIInsights agents={agents} />
      </AIInsightsSheet>
    </DashboardLayout>
    <AgentSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        mode={sidebarMode}
        values={editValues}
        onSave={handleSaveAgent}
      />
    </>
  );
}
