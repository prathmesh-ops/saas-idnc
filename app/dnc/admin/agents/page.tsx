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
    return agents.filter((agent) => {
      // Search filter
      const matchesSearch =
        globalFilters.search === "" ||
        agent.agent_name
          .toLowerCase()
          .includes(globalFilters.search.toLowerCase()) ||
        agent.email
          .toLowerCase()
          .includes(globalFilters.search.toLowerCase()) ||
        agent.agent_id
          .toLowerCase()
          .includes(globalFilters.search.toLowerCase());

      // Status filter
      const matchesStatus =
        globalFilters.statusFilter === "all" ||
        (agent.status || "active") === globalFilters.statusFilter;

      // Date range filter (last activity)
      let matchesDateRange = true;
      if (globalFilters.dateRange !== "all") {
        const days =
          globalFilters.dateRange === "7days"
            ? 7
            : globalFilters.dateRange === "30days"
            ? 30
            : 90;
        const cutoffDate = new Date(Date.now() - days * 86400000);
        matchesDateRange = new Date(agent.last_activity) > cutoffDate;
      }

      return matchesSearch && matchesStatus && matchesDateRange;
    });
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
          agent_name: values.agent_name,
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
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Agents</h2>
                <p className="text-sm text-muted-foreground">
                  {filteredAgents.length} of {agents.length} agents on this page
                </p>
              </div>
              <button
                onClick={handleAddAgent}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Agent
              </button>
            </div>

            {/* Agents Table */}
            <div className="bg-card border rounded-2xl overflow-hidden shadow-lg">
              {/* Table Header with Count */}
              <div className="p-4 border-b bg-muted/30">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Showing{" "}
                    <span className="font-semibold text-foreground">
                      {(currentPage - 1) * pageLimit + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-foreground">
                      {Math.min(currentPage * pageLimit, totalAgents)}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-foreground">
                      {totalAgents}
                    </span>{" "}
                    agents
                  </p>
                </div>
              </div>
              {loading ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading agents...</p>
                </div>
              ) : filteredAgents.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-muted-foreground mb-4">No agents found</p>
                  <button
                    onClick={handleAddAgent}
                    className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-semibold hover:opacity-90"
                  >
                    Add Your First Agent
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-semibold">
                          Agent ID
                        </th>
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Email</th>
                        <th className="text-left p-4 font-semibold">Phone</th>
                        <th className="text-left p-4 font-semibold">Entries</th>
                        <th className="text-left p-4 font-semibold">
                          Last Activity
                        </th>
                        <th className="text-left p-4 font-semibold">Status</th>
                        <th className="text-left p-4 font-semibold">
                          Compliance
                        </th>
                        <th className="text-right p-4 font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAgents.map((agent) => (
                        <tr
                          key={agent.id}
                          className="border-t hover:bg-muted/50 transition-colors"
                        >
                          <td className="p-4 font-mono text-sm">
                            {agent.agent_id}
                          </td>
                          <td className="p-4 font-medium">
                            {agent.agent_name}
                          </td>
                          <td className="p-4 text-sm">{agent.email}</td>
                          <td className="p-4 text-sm">{agent.phone || "-"}</td>
                          <td className="p-4">
                            <span className="font-semibold text-primary">
                              {agent.total_entries}
                            </span>
                          </td>
                          <td className="p-4 text-sm">
                            {formatDistanceToNow(
                              new Date(agent.last_activity),
                              {
                                addSuffix: true,
                              }
                            )}
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                (agent.status || "active") === "active"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {agent.status || "active"}
                            </span>
                          </td>
                          <td className="p-4">
                            {agent.compliance_accepted ? (
                              <span className="text-green-600 text-sm">
                                ✓ Accepted
                              </span>
                            ) : (
                              <span className="text-orange-600 text-sm">
                                ⚠ Pending
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleViewAgent(agent)}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                                title="View"
                              >
                                <Eye className="w-4 h-4 text-blue-600" />
                              </button>
                              <button
                                onClick={() => handleEditAgent(agent)}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4 text-green-600" />
                              </button>
                              {(agent.status || "active") === "active" ? (
                                <button
                                  onClick={() => handleDisableAgent(agent)}
                                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                                  title="Disable"
                                >
                                  <UserX className="w-4 h-4 text-red-600" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleActivateAgent(agent)}
                                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                                  title="Activate"
                                >
                                  <UserCheck className="w-4 h-4 text-green-600" />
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
                <div className="p-4 border-t bg-muted/30">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={currentPage === 1}
                        className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </button>
                      <button
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1)
                          )
                        }
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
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
