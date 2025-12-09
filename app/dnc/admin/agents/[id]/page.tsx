"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchAgent, fetchAgentStats } from "@/store/actions/agentActions";
import { RootState, AppDispatch } from "@/store/index";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  Activity,
  CheckCircle2,
  AlertCircle,
  Edit,
  UserX,
  UserCheck,
  FileText,
  Clock,
} from "lucide-react";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  AgentSidebar,
  AgentFormValues,
  emptyAgentValues,
} from "@/components/admin/agent-sidebar";
import { formatDistanceToNow, format } from "date-fns";

interface ActivityLog {
  _id: string;
  organizationId: number;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  activityType: string;
  module: string;
  targetType: string;
  targetId: string;
  description: string;
  status: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  expiresAt: string;
  updatedAt: string;
}

interface DNCEntry {
  id: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2?: string;
  address?: string;
  status: string;
  created_at: string;
}

interface AgentStats {
  totalEntries: number;
  lastActivity: string;
}

interface AgentDetails {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  role_name: string;
  role_code: string;
  name?: string;
}

interface AgentData {
  agent: AgentDetails;
  stats: AgentStats;
  recentActivityLogs: ActivityLog[];
  recentIdncEntries: DNCEntry[];
}

export default function AgentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const agentId = params?.id as string;
  const dispatch = useDispatch<AppDispatch>();

  // Fallback state for when Redux isn't properly loaded
  const [fallbackAgent, setFallbackAgent] = useState<any>(null);
  const [fallbackStats, setFallbackStats] = useState<any>(null);
  const [fallbackLoading, setFallbackLoading] = useState(true);
  const [fallbackError, setFallbackError] = useState<string | null>(null);

  // Redux selectors
  const agentData = useSelector((state: RootState) => {
    console.log("Full Redux State:", state);
    console.log("Agents State:", state.agents);
    return state.agents?.agents?.[agentId] || {
      basicInfo: null,
      statsData: null,
      loading: false,
      statsLoading: false,
      error: null,
      statsError: null,
    };
  });
  const basicAgent = agentData?.basicInfo || null;
  const statsData = agentData?.statsData || null;
  console.log(fallbackStats,"agentData")
  // Use Redux data if available, otherwise fallback
  const agent = statsData?.agent || basicAgent || fallbackAgent;
  const stats = statsData?.stats || fallbackStats;
  const activityLogs = statsData?.recentActivityLogs || [];
  const dncEntries = statsData?.recentIdncEntries || [];
  
  const loading = agentData?.loading || agentData?.statsLoading || fallbackLoading;
  const error = agentData?.error || agentData?.statsError || fallbackError;

  const [activeView, setActiveView] = useState("agents");
  const [activeTab, setActiveTab] = useState<"activity" | "entries">("activity");

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">(
    "edit"
  );
  const [editValues, setEditValues] = useState<AgentFormValues | undefined>(
    undefined
  );
  const [preserveFormValues, setPreserveFormValues] = useState<
    AgentFormValues | undefined
  >(undefined);
  const [loadingModal, setLoadingModal] = useState(false);

  useEffect(() => {
    if (agentId) {
      // Try Redux first
      console.log("Fetching data for agentId:", agentId);
      dispatch(fetchAgent(agentId));
      dispatch(fetchAgentStats(agentId));
      
      // Fallback API call if Redux isn't working
      const fetchFallbackData = async () => {
        try {
          setFallbackLoading(true);
          const { default: dncAgentsService } = await import("@/services/dncAgentsService");
          const response = await dncAgentsService.getAgentById(parseInt(agentId));
          
          console.log("Fallback API Response:", response);
          //@ts-ignore
          if (response.data) {
            //@ts-ignore
            setFallbackAgent(response.data);
            setFallbackError(null);
          }
        } catch (error: any) {
          console.error("Fallback API Error:", error);
          setFallbackError(error.message || "Failed to load agent data");
        } finally {
          setFallbackLoading(false);
        }
      };

      const fetchFallbackStatsData = async () => {
        try {
          const { default: api } = await import("@/services/api");
          const response = await api.get(`/agents/stats/${agentId}`);
          
          console.log("Fallback Stats API Response:", response);
          
          if (response.data) {
            setFallbackStats(response.data);
          }
        } catch (error: any) {
          console.error("Fallback Stats API Error:", error);
          // Don't set error here, as basic agent info is more critical
        }
      };
      
      fetchFallbackData();
      fetchFallbackStatsData();
    }
  }, [agentId, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Debug logging
  useEffect(() => {
    console.log("Agent Data:", agentData);
    console.log("Basic Agent:", basicAgent);
    console.log("Stats Data:", statsData);
    console.log("Combined Agent:", agent);
    console.log("Loading:", loading);
    console.log("Error:", error);
  }, [agentData, basicAgent, statsData, agent, loading, error]);

  const handleStatusToggle = async () => {
    if (!agent) return;

    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const data: any = {
        status: agent.is_active ? "inactive" : "active",
      };
      if (agent.is_active) {
        await dncAgentsService.deactivateAgent(parseInt(agentId), data);
        toast.success("Agent deactivated successfully");
      } else {
        await dncAgentsService.activateAgent(parseInt(agentId), data);
        toast.success("Agent activated successfully");
      }

      // Refresh both APIs after status change
      dispatch(fetchAgent(agentId));
      dispatch(fetchAgentStats(agentId));
    } catch (error: any) {
      console.error("Failed to update agent status:", error);
      toast.error(error.message || "Failed to update agent status");
    }
  };

  const handleEditAgent = () => {
    if (!agent) return;

    setEditValues({
      id: agent.id,
      agent_name: `${agent.first_name} ${agent.last_name}`,
      email: agent.email,
      phone: agent.phone,
      status: agent.is_active ? "active" : "inactive",
    });
    setSidebarMode("edit");
    setSidebarOpen(true);
  };

  const handleSaveAgent = async (values: AgentFormValues) => {
    setLoadingModal(true);

    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );

      // Update existing agent
      await dncAgentsService.updateAgent(parseInt(values.id || "0"), {
        agentName: values.agent_name,
        phone: values.phone,
        status: values.status,
      });

      toast.success("Agent updated successfully.");
      // Refresh both APIs after update
      dispatch(fetchAgent(agentId));
      dispatch(fetchAgentStats(agentId));
      setSidebarOpen(false);
      // Clear preserved values on success
      setPreserveFormValues(undefined);
    } catch (error: any) {
      console.error("Failed to save agent:", error);

      // Preserve the form values for retry
      setPreserveFormValues(values);

      // Handle specific error messages
      let errorMessage = "Failed to save agent";
      let fieldError = null;

      // Extract error message from different possible formats
      let errorMsg = error.message;
      if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else if (error.data?.message) {
        errorMsg = error.data.message;
      }

      console.log("Extracted error message:", errorMsg);

      if (errorMsg) {
        if (
          errorMsg.toLowerCase().includes("email already exists") ||
          errorMsg.toLowerCase().includes("duplicate")
        ) {
          errorMessage = "Email already exists";
          fieldError = { email: "This email is already registered" };
        } else if (
          errorMsg.toLowerCase().includes("email") &&
          errorMsg.toLowerCase().includes("invalid")
        ) {
          errorMessage = "Please enter a valid email format.";
          fieldError = { email: "Please enter a valid email format" };
        } else {
          errorMessage = errorMsg;
        }
      }

      // If there's a field error (like email duplicate), don't close sidebar and set the error
      if (fieldError) {
        console.log("Field error detected:", fieldError);
        // Ensure sidebar stays open
        setSidebarOpen(true);
        // Set the error in the AgentSidebar component with a small delay to ensure it's processed
        setTimeout(() => {
          const event = new CustomEvent("agentFormError", {
            detail: fieldError,
          });
          window.dispatchEvent(event);
        }, 100);
      } else {
        console.log("No field error, closing sidebar");
        // For other errors, close sidebar and show toast
        toast.error(errorMessage);
        setSidebarOpen(false);
        setPreserveFormValues(undefined);
      }
    }
    setLoadingModal(false);
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view === "agents") {
      router.push("/dnc/admin/agents");
    } else {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };
  console.log(agent, "agent");
  if (loading) {
    return (
      <DashboardLayout
        title="Agent Details"
        subtitle="Loading agent information"
        sidebar={
          <AdminSidebar
            activeView={activeView}
            onViewChange={handleViewChange}
          />
        }
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="xl" message="Loading agent details..." />
        </div>
      </DashboardLayout>
    );
  }

  if (!agent) {
    return (
      <DashboardLayout
        title="Agent Details"
        subtitle="Agent not found"
        sidebar={
          <AdminSidebar
            activeView={activeView}
            onViewChange={handleViewChange}
          />
        }
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Agent Not Found</h3>
            <p className="text-muted-foreground mb-6">
              The agent you're looking for doesn't exist or has been removed.
            </p>
            <button
              onClick={() => router.push("/dnc/admin/agents")}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Back to Agents
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const fullName = `${agent.first_name} ${agent.last_name}`;

  return (
    <>
      <DashboardLayout
        title="Agent Details"
        subtitle={fullName}
        sidebar={
          <AdminSidebar
            activeView={activeView}
            onViewChange={handleViewChange}
          />
        }
      >
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Back Button */}
          <button
            onClick={() => router.push("/dnc/admin/agents")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium">Back to Agents</span>
          </button>

          {/* Agent Profile Card */}
          <div className="bg-card border rounded-2xl overflow-hidden shadow-lg">
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-blue-200 to-indigo-200 p-8 text-white">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 bg-white/70 backdrop-blur-sm text-primary rounded-2xl flex items-center justify-center text-4xl font-bold">
                    {agent.first_name?.charAt(0)}
                    {agent.last_name?.charAt(0)}
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{fullName}</h1>
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold ${
                          agent.is_active
                            ? "bg-green-500/80 text-green-100"
                            : "bg-gray-500/80 text-gray-100"
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            agent.is_active ? "bg-green-800" : "bg-gray-800"
                          }`}
                        ></div>
                        {agent.is_active ? "Active" : "Inactive"}
                      </span>
                      <span className="px-4 py-1.5 bg-white/80 backdrop-blur-sm rounded-full text-sm font-medium text-primary">
                        {agent.role_name}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleEditAgent}
                    className="p-3 bg-white/90 hover:bg-white/90 backdrop-blur-sm text-blue-600 rounded-lg transition-all"
                    title="Edit Agent"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleStatusToggle}
                    className={`p-3 backdrop-blur-sm rounded-lg transition-all ${
                      agent.is_active
                        ? "bg-red-500/80 hover:bg-red-500/30"
                        : "bg-green-500/80 hover:bg-green-500/30"
                    }`}
                    title={
                      agent.is_active ? "Deactivate Agent" : "Activate Agent"
                    }
                  >
                    {agent.is_active ? (
                      <UserX className="w-5 h-5" />
                    ) : (
                      <UserCheck className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="p-8">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </label>
                  <p className="text-lg font-semibold">{agent.email}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone Number
                  </label>
                  <p className="text-lg font-semibold">
                    {agent.phone || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="p-8 border-t">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Account Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Agent ID
                  </label>
                  <p className="text-lg font-semibold font-mono">#{agent.id}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Created At
                  </label>
                  <p className="text-lg font-noraml font-mono">
                    {new Date(agent.created_at).toLocaleString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "numeric",
                      minute: "numeric",
                      second: "numeric",
                      hour12: true,
                    })}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Last Updated
                  </label>
                  <p className="text-lg font-normal font-mono">
                    {new Date(agent.updated_at).toLocaleString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "numeric",
                      minute: "numeric",
                      second: "numeric",
                      hour12: true,
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Activity Statistics */}
            <div className="p-8 border-t bg-muted/30">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Activity & Performance
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border rounded-xl p-6 text-center">
                  <FileText className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                  <p className="text-3xl font-bold text-foreground mb-1">
                    {stats.stats?.totalEntries || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Entries</p>
                </div>
                <div className="bg-card border rounded-xl p-6 text-center">
                  <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <p className="text-lg font-bold text-foreground mb-1">
                    {stats.stats?.lastActivity
                      ? formatDistanceToNow(new Date(stats.stats.lastActivity), {
                          addSuffix: true,
                        })
                      : "No activity"}
                  </p>
                  <p className="text-sm text-muted-foreground">Last Activity</p>
                </div>
                <div className="bg-card border rounded-xl p-6 text-center">
                  {agent.is_active ? (
                    <>
                      <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-3" />
                      <p className="text-lg font-bold text-green-600 mb-1">
                        Active
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Account Status
                      </p>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                      <p className="text-lg font-bold text-gray-600 mb-1">
                        Inactive
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Account Status
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs Section */}
            <div className="border-t">
              <div className="flex border-b">
                <button
                  onClick={() => setActiveTab("activity")}
                  className={`px-6 py-3 font-medium transition-colors ${
                    activeTab === "activity"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Recent Activity
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("entries")}
                  className={`px-6 py-3 font-medium transition-colors ${
                    activeTab === "entries"
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    DNC Entries
                  </div>
                </button>
              </div>

              <div className="p-6">
                {activeTab === "activity" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold mb-4">Recent Activity Logs</h3>
                    {stats.recentActivityLogs.length > 0 ? (
                      <div className="space-y-3">
                        {stats.recentActivityLogs.map((log:any) => (
                          <div
                            key={log._id}
                            className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      log.status === "success"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {log.status}
                                  </span>
                                  <span className="text-sm text-muted-foreground">
                                    {log.module}
                                  </span>
                                  <span className="text-sm text-muted-foreground">
                                    • {log.activityType}
                                  </span>
                                </div>
                                <p className="text-sm font-medium text-foreground mb-1">
                                  {log.description}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(log.createdAt).toLocaleString("en-US", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "numeric",
                                    minute: "numeric",
                                    hour12: true,
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        No recent activity found
                      </p>
                    )}
                  </div>
                )}

                {activeTab === "entries" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold mb-4">Latest DNC Entries</h3>
                    {stats.recentIdncEntries.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-3 px-4 font-medium text-sm">Name</th>
                              <th className="text-left py-3 px-4 font-medium text-sm">Phone</th>
                              <th className="text-left py-3 px-4 font-medium text-sm">Address</th>
                              <th className="text-left py-3 px-4 font-medium text-sm">Status</th>
                              <th className="text-left py-3 px-4 font-medium text-sm">Created</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stats.recentIdncEntries.map((entry:any) => (
                              <tr key={entry.id} className="border-b hover:bg-muted/50">
                                <td className="py-3 px-4">
                                  <div className="font-medium">
                                    {entry.consumer_first_name} {entry.consumer_last_name}
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="font-mono text-sm">{entry.phone_1}</div>
                                  {entry.phone_2 && (
                                    <div className="font-mono text-sm text-muted-foreground">
                                      {entry.phone_2}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="text-sm">{entry.address || "N/A"}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                      entry.status === "active"
                                        ? "bg-green-100 text-green-800"
                                        : entry.status === "inactive"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : entry.status === "removed"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    {entry.status}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="text-sm text-muted-foreground">
                                    {new Date(entry.created_at).toLocaleDateString("en-US", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        No DNC entries found
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleEditAgent}
              className="flex-1 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Edit className="w-5 h-5" />
              Edit Agent
            </button>
            <button
              onClick={handleStatusToggle}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                agent.is_active
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {agent.is_active ? (
                <>
                  <UserX className="w-5 h-5" />
                  Deactivate Agent
                </>
              ) : (
                <>
                  <UserCheck className="w-5 h-5" />
                  Activate Agent
                </>
              )}
            </button>
          </div>
        </div>
      </DashboardLayout>

      {/* Loading Modal */}
      {loadingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div
            className="relative rounded-full"
            style={{
              width: "48px",
              height: "48px",
              animation: "rotate 1s linear infinite",
            }}
          >
            {/* Before */}
            <span
              className="absolute inset-0 rounded-full box-border"
              style={{
                border: "5px solid #FFF",
                animation: "prixClipFix 2s linear infinite",
              }}
            />

            {/* After */}
            <span
              className="absolute inset-0 rounded-full box-border"
              style={{
                border: "5px solid #001affff",
                transform: "rotate3d(90, 90, 0, 180deg)",
                animation: "prixClipFix 2s linear infinite",
              }}
            />

            {/* KEYFRAMES */}
            <style>
              {`
              @keyframes rotate {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }

              @keyframes prixClipFix {
                0% { clip-path: polygon(50% 50%,0 0,0 0,0 0,0 0,0 0); }
                50% { clip-path: polygon(50% 50%,0 0,100% 0,100% 0,100% 0,100% 0); }
                75%,100% { clip-path: polygon(50% 50%,0 0,100% 0,100% 100%,100% 100%,100% 100%); }
              }
            `}
            </style>
          </div>
        </div>
      )}

      {/* Agent Sidebar */}
      <AgentSidebar
        open={sidebarOpen}
        onClose={() => {
          setSidebarOpen(false);
          setEditValues(emptyAgentValues);
          setPreserveFormValues(undefined);
        }}
        mode={sidebarMode}
        values={editValues}
        preserveValues={preserveFormValues}
        onSave={handleSaveAgent}
        loadingModal={loadingModal}
      />
    </>
  );
}
