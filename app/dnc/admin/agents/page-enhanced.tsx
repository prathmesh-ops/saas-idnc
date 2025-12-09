"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Plus, Eye, Edit, UserX, Users, Activity, TrendingUp, Clock } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { StatCard } from "@/components/admin/stat-card";
import { GlobalFilter, GlobalFilterState } from "@/components/admin/global-filter";
import { AgentSidebar, AgentFormValues, emptyAgentValues } from "@/components/admin/agent-sidebar";
import { AIInsightsButton } from "@/components/admin/ai-insights-button";
import { AIInsightsSheet } from "@/components/admin/ai-insights-sheet";
import { AgentAIInsights } from "@/components/admin/agent-ai-insights";
import { formatDistanceToNow } from "date-fns";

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">("add");
  const [editValues, setEditValues] = useState<AgentFormValues | undefined>(undefined);
  
  // Dialog state
  const [disableDialogOpen, setDisableDialogOpen] = useState(false);
  const [agentToDisable, setAgentToDisable] = useState<Agent | null>(null);
  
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
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/dnc/agents");
      const data = await response.json();
      
      // Enhance agents with mock data for demo
      const enhancedAgents = (data.agents || []).map((agent: any) => ({
        ...agent,
        total_entries: agent.total_entries || Math.floor(Math.random() * 50) + 10,
        last_activity: agent.last_activity || new Date(Date.now() - Math.random() * 7 * 86400000).toISOString(),
        phone: agent.phone || `+1 (555) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      }));
      
      setAgents(enhancedAgents);
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = useMemo(() => {
    const activeAgents = agents.filter((a) => (a.status || "active") === "active").length;
    const inactiveAgents = agents.filter((a) => a.status === "inactive").length;
    const totalEntries = agents.reduce((sum, a) => sum + a.total_entries, 0);
    const averageEntries = agents.length > 0 ? Math.round(totalEntries / agents.length) : 0;
    const oneDayAgo = new Date(Date.now() - 86400000);
    const recentActivityCount = agents.filter((a) => new Date(a.last_activity) > oneDayAgo).length;

    return {
      totalAgents: agents.length,
      activeAgents,
      inactiveAgents,
      totalEntries,
      averageEntries,
      recentActivityCount,
    };
  }, [agents]);

  // Filter agents
  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      // Search filter
      const matchesSearch =
        globalFilters.search === "" ||
        agent.agent_name.toLowerCase().includes(globalFilters.search.toLowerCase()) ||
        agent.email.toLowerCase().includes(globalFilters.search.toLowerCase()) ||
        agent.agent_id.toLowerCase().includes(globalFilters.search.toLowerCase());

      // Status filter
      const matchesStatus =
        globalFilters.statusFilter === "all" ||
        (agent.status || "active") === globalFilters.statusFilter;

      // Date range filter (last activity)
      let matchesDateRange = true;
      if (globalFilters.dateRange !== "all") {
        const days = globalFilters.dateRange === "7days" ? 7 : globalFilters.dateRange === "30days" ? 30 : 90;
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
    setAgentToDisable(agent);
    setDisableDialogOpen(true);
  };

  const confirmDisableAgent = async () => {
    if (!agentToDisable) return;
    
    try {
      // API call to disable agent
      console.log("Disabling agent:", agentToDisable.id);
      
      // Update local state
      setAgents((prev) =>
        prev.map((a) =>
          a.id === agentToDisable.id ? { ...a, status: "inactive" } : a
        )
      );
      
      setDisableDialogOpen(false);
      setAgentToDisable(null);
    } catch (error) {
      console.error("Failed to disable agent:", error);
    }
  };

  const handleSaveAgent = async (values: AgentFormValues) => {
    try {
      if (sidebarMode === "add") {
        // Create new agent
        const newAgent: Agent = {
          id: `agent_${Date.now()}`,
          agent_id: `AGT${Math.floor(Math.random() * 10000)}`,
          agent_name: values.agent_name,
          email: values.email,
          phone: values.phone,
          total_entries: 0,
          last_activity: new Date().toISOString(),
          status: values.status || "active",
          compliance_accepted: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setAgents((prev) => [...prev, newAgent]);
      } else if (sidebarMode === "edit") {
        // Update existing agent
        setAgents((prev) =>
          prev.map((a) =>
            a.id === values.id
              ? {
                  ...a,
                  agent_name: values.agent_name,
                  email: values.email,
                  phone: values.phone,
                  status: values.status || "active",
                  updated_at: new Date().toISOString(),
                }
              : a
          )
        );
      }
      
      setSidebarOpen(false);
    } catch (error) {
      console.error("Failed to save agent:", error);
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative backgrounds */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />

      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-shrink-0 hidden sm:block">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl blur-sm opacity-50"></div>
              <div className="relative p-2 md:p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-xl">
                <Shield className="w-5 h-5 md:w-7 md:h-7 text-white" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent truncate">
                Agent Management
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block">
                Manage agents and permissions
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push("/dnc/login")}
            className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center"
          >
            <LogOut className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block flex-shrink-0">
          <AdminSidebar
            activeView="agents"
            onViewChange={(view) =>
              router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`)
            }
          />
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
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
              availableAgents={agents.map((a) => ({ id: a.id, name: a.agent_name }))}
              showAgentFilter={false}
            />

            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Agents</h2>
                <p className="text-sm text-muted-foreground">
                  {filteredAgents.length} agents found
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
                        <th className="text-left p-4 font-semibold">Agent ID</th>
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Email</th>
                        <th className="text-left p-4 font-semibold">Phone</th>
                        <th className="text-left p-4 font-semibold">Entries</th>
                        <th className="text-left p-4 font-semibold">Last Activity</th>
                        <th className="text-left p-4 font-semibold">Status</th>
                        <th className="text-left p-4 font-semibold">Compliance</th>
                        <th className="text-right p-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAgents.map((agent) => (
                        <tr
                          key={agent.id}
                          className="border-t hover:bg-muted/50 transition-colors"
                        >
                          <td className="p-4 font-mono text-sm">{agent.agent_id}</td>
                          <td className="p-4 font-medium">{agent.agent_name}</td>
                          <td className="p-4 text-sm">{agent.email}</td>
                          <td className="p-4 text-sm">{agent.phone || "-"}</td>
                          <td className="p-4">
                            <span className="font-semibold text-primary">
                              {agent.total_entries}
                            </span>
                          </td>
                          <td className="p-4 text-sm">
                            {formatDistanceToNow(new Date(agent.last_activity), {
                              addSuffix: true,
                            })}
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
                              <span className="text-green-600 text-sm">✓ Accepted</span>
                            ) : (
                              <span className="text-orange-600 text-sm">⚠ Pending</span>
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
                              <button
                                onClick={() => handleDisableAgent(agent)}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                                title="Disable"
                              >
                                <UserX className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-72 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            <AdminSidebar
              activeView="agents"
              onViewChange={(view) => {
                router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
                setMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Agent Sidebar */}
      <AgentSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        mode={sidebarMode}
        values={editValues}
        onSave={handleSaveAgent}
      />

      {/* Disable Agent Dialog */}
      {disableDialogOpen && agentToDisable && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Disable Agent</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to disable <strong>{agentToDisable.agent_name}</strong>?
              They will no longer be able to access the system.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmDisableAgent}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
              >
                Disable Agent
              </button>
              <button
                onClick={() => {
                  setDisableDialogOpen(false);
                  setAgentToDisable(null);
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
      {/* <AIInsightsButton onClick={() => setAiInsightsOpen(true)} count={4} />
      <AIInsightsSheet
        open={aiInsightsOpen}
        onClose={() => setAiInsightsOpen(false)}
        title="Agent Management Insights"
      >
        <AgentAIInsights agents={agents} />
      </AIInsightsSheet> */}
    </div>
  );
}
