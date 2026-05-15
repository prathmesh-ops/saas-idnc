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
import StatCard from "@/components/admin/stat-card";
import {
  AgentSidebar,
  AgentFormValues,
  emptyAgentValues,
} from "@/components/admin/agent-sidebar";
import { formatDistanceToNow, format } from "@/lib/utils/dateUtils";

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
  created_by_name?: string;
  created_by_email?: string;
  created_by_id?: string;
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
  console.log(fallbackStats, "agentData")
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
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    action: "activate" | "deactivate";
    agentName: string;
  } | null>(null);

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
  console.log(dncEntries, "dncEntries")
  // Debug logging
  useEffect(() => {
    console.log("Agent Data:", agentData);
    console.log("Basic Agent:", basicAgent);
    console.log("Stats Data:", statsData);
    console.log("Combined Agent:", agent);
    console.log("Loading:", loading);
    console.log("Error:", error);
  }, [agentData, basicAgent, statsData, agent, loading, error]);

  const handleStatusToggle = () => {
    if (!agent) return;

    // Show confirmation dialog
    setConfirmDialog({
      isOpen: true,
      action: agent.is_active ? "deactivate" : "activate",
      agentName: `${agent.first_name} ${agent.last_name}`,
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!confirmDialog || !agent) return;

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
    } finally {
      setConfirmDialog(null);
    }
  };

  const handleCancelStatusChange = () => {
    setConfirmDialog(null);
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

          {/* Agent Profile Header */}
          <div className="bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl p-8 text-white shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white/90 backdrop-blur-sm text-[#1F56A3] rounded-xl flex items-center justify-center text-3xl font-bold shadow-lg">
                  {agent.first_name?.charAt(0)}{agent.last_name?.charAt(0)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold mb-2 text-white">{fullName}</h1>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${agent.is_active ? "bg-white/20 text-white" : "bg-white/20 text-white"
                      }`}>
                      <div className={`w-2 h-2 rounded-full ${agent.is_active ? "bg-white" : "bg-white/50"}`}></div>
                      {agent.is_active ? "Active" : "Inactive"}
                    </span>
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                      {agent.role_name}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleEditAgent}
                  className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-lg transition-all"
                  title="Edit Agent"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={handleStatusToggle}
                  className={`p-2 backdrop-blur-sm rounded-lg transition-all ${agent.is_active ? "bg-white/20 hover:bg-white/30 text-white" : "bg-white/20 hover:bg-white/30 text-white"
                    }`}
                  title={agent.is_active ? "Deactivate Agent" : "Activate Agent"}
                >
                  {agent.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Information Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Contact Information */}
            <div className="bg-card border rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-[#1F56A3]" />
                Contact Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                    <Mail className="w-4 h-4" />
                    Email
                  </label>
                  <p className="font-medium">{agent.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                    <Phone className="w-4 h-4" />
                    Phone
                  </label>
                  <p className="font-medium">{agent.phone || "Not provided"}</p>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="bg-card border rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#1F56A3]" />
                Account Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Agent ID</label>
                  <p className="font-mono font-medium">#{agent.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                    <Calendar className="w-4 h-4" />
                    Created
                  </label>
                  <p className="text-sm font-medium">
                    {new Date(agent.created_at).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Admin Details */}
            {(agent.created_by_name || agent.created_by_email) && (
              <div className="bg-card border rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#1F56A3]" />
                  Created By
                </h3>
                <div className="space-y-4">
                  {agent.created_by_name && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-1 block">Admin Name</label>
                      <p className="font-medium">{agent.created_by_name}</p>
                    </div>
                  )}
                  {agent.created_by_email && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                        <Mail className="w-4 h-4" />
                        Admin Email
                      </label>
                      <p className="font-medium">{agent.created_by_email}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Activity Summary */}
            <div className="bg-card border rounded-xl p-6 shadow-sm col-span-1 lg:col-span-3">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#1F56A3]" />
                Activity Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-muted/30 p-4 rounded-lg">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Total Entries
                  </label>
                  <p className="text-2xl font-bold text-[#1F56A3]">
                    {stats?.totalEntries || 0}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Active
                  </label>
                  <p className="text-2xl font-bold text-emerald-600">
                    {stats?.active || 0}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Removed
                  </label>
                  <p className="text-2xl font-bold text-red-600">
                    {stats?.removed || 0}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    Added Today
                  </label>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats?.addedToday || 0}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    This Week
                  </label>
                  <p className="text-2xl font-bold text-indigo-600">
                    {stats?.addedThisWeek || 0}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <label className="text-xs font-medium text-muted-foreground block mb-1">
                    This Month
                  </label>
                  <p className="text-2xl font-bold text-violet-600">
                    {stats?.addedThisMonth || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Tabs */}
          <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
            <div className="border-b bg-muted/30">
              <div className="flex">
                <button
                  onClick={() => setActiveTab("activity")}
                  className={`flex-1 px-6 py-3 font-medium transition-colors ${activeTab === "activity"
                    ? "text-[#1F56A3] border-b-2 border-[#1F56A3] bg-white/50"
                    : "text-muted-foreground hover:text-[#1F56A3] hover:bg-white/30"
                    }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Activity className="w-4 h-4" />
                    Recent Activity
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("entries")}
                  className={`flex-1 px-6 py-3 font-medium transition-colors ${activeTab === "entries"
                    ? "text-[#1F56A3] border-b-2 border-[#1F56A3] bg-white/50"
                    : "text-muted-foreground hover:text-[#1F56A3] hover:bg-white/30"
                    }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="w-4 h-4" />
                    DNC Entries
                  </div>
                </button>
              </div>
            </div>

            <div className="p-6">
              {activeTab === "activity" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold mb-4">Activity Logs</h3>
                  {activityLogs?.length > 0 ? (
                    <div className="space-y-3">
                      {activityLogs?.map((log: any) => (
                        <div key={log._id} className="bg-muted/30 rounded-lg p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${log.status?.toLowerCase() === "success" ? "bg-[#1F56A3]/10 text-[#1F56A3]" : "bg-[#BA2C2C]/10 text-[#BA2C2C]"
                                  }`}>
                                  {log.status}
                                </span>
                                <span className="text-sm text-muted-foreground">{log.module}</span>
                                <span className="text-sm text-muted-foreground">• {
                                  log.activityType === 'AGENT_CREATED' ? 'Agent Created' :
                                    log.activityType === 'compliance_accepted' ? 'Compliance Accepted' :
                                      log.activityType.charAt(0).toUpperCase() + log.activityType.slice(1)
                                }</span>
                              </div>
                              <p className="text-sm font-medium text-foreground mb-1">{log.description}</p>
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
                    <div className="text-center py-8">
                      <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No recent activity found</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "entries" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold mb-4">Recent DNC Entries</h3>
                  {dncEntries?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-4 font-medium text-sm">Name</th>
                            <th className="text-left py-3 px-4 font-medium text-sm">Phone</th>
                            <th className="text-left py-3 px-4 font-medium text-sm">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-sm">Created</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dncEntries?.map((entry: any) => (
                            <tr key={entry.id} className="border-b hover:bg-muted/30">
                              <td className="py-3 px-4">
                                <div className="font-medium">
                                  {entry.consumer_first_name} {entry.consumer_last_name}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-mono text-sm">{entry.phone_1}</div>
                              </td>
                              <td className="py-3 px-4">
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${entry.status === "active" ? "bg-[#1F56A3]/10 text-[#1F56A3]" :
                                  entry.status === "inactive" ? "bg-[#FFC20E]/10 text-[#FFC20E]" :
                                    entry.status === "removed" ? "bg-[#BA2C2C]/10 text-[#BA2C2C]" :
                                      "bg-[#7A7B7B]/10 text-[#7A7B7B]"
                                  }`}>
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
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No DNC entries found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleEditAgent}
              className="flex-1 bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
            >
              <Edit className="w-5 h-5" />
              Edit Agent
            </button>
            <button
              onClick={handleStatusToggle}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg ${agent.is_active
                ? "bg-gradient-to-r from-[#BA2C2C] to-[#192B42] text-white hover:from-[#BA2C2C]/90 hover:to-[#192B42]/90"
                : "bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white hover:from-[#1F56A3]/90 hover:to-[#192B42]/90"
                }`}
            >
              {agent.is_active ? (
                <><UserX className="w-5 h-5" /> Deactivate</>
              ) : (
                <><UserCheck className="w-5 h-5" /> Activate</>
              )}
            </button>
          </div>
        </div>
      </DashboardLayout>

      {/* Confirmation Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${confirmDialog.action === "deactivate" ? "bg-red-100" : "bg-green-100"
                }`}>
                {confirmDialog.action === "deactivate" ? (
                  <UserX className={`w-6 h-6 text-red-600`} />
                ) : (
                  <UserCheck className={`w-6 h-6 text-green-600`} />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {confirmDialog.action === "deactivate" ? "Deactivate Agent" : "Activate Agent"}
                </h3>
                <p className="text-gray-600 text-sm">
                  Are you sure you want to {confirmDialog.action} <strong>{confirmDialog.agentName}</strong>?
                  {confirmDialog.action === "deactivate"
                    ? " This will prevent them from accessing the system."
                    : " This will allow them to access the system."
                  }
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCancelStatusChange}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatusChange}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${confirmDialog.action === "deactivate"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-green-600 text-white hover:bg-green-700"
                  }`}
              >
                {confirmDialog.action === "deactivate" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}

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
