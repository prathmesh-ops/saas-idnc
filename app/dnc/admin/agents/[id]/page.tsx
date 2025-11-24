"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
import { toast } from "react-toastify";
import { formatDistanceToNow, format } from "date-fns";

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
  total_entries?: number;
  last_activity?: string;
}

export default function AgentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const agentId = params?.id as string;
  
  const [agent, setAgent] = useState<AgentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("agents");

  useEffect(() => {
    if (agentId) {
      fetchAgentDetails();
    }
  }, [agentId]);

  const fetchAgentDetails = async () => {
    try {
      setLoading(true);
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const response = await dncAgentsService.getAgentById(parseInt(agentId));
      //@ts-ignore
      setAgent(response.data);
    } catch (error: any) {
      console.error("Failed to fetch agent details:", error);
      toast.error("Failed to load agent details");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async () => {
    if (!agent) return;

    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const data:any={
status:agent.is_active ? "inactive" : "active"
      }
      if (agent.is_active) {
        await dncAgentsService.deactivateAgent(parseInt(agentId),data);
        toast.success("Agent deactivated successfully");
      } else {
        await dncAgentsService.activateAgent(parseInt(agentId),data);
        toast.success("Agent activated successfully");
      }

      await fetchAgentDetails();
    } catch (error: any) {
      console.error("Failed to update agent status:", error);
      toast.error(error.message || "Failed to update agent status");
    }
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "agents") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };
console.log(agent,"agent");
  if (loading) {
    return (
      <DashboardLayout
        title="Agent Details"
        subtitle="Loading agent information"
        sidebar={<AdminSidebar activeView={activeView} onViewChange={handleViewChange} />}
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
        sidebar={<AdminSidebar activeView={activeView} onViewChange={handleViewChange} />}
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
    <DashboardLayout
      title="Agent Details"
      subtitle={fullName}
      sidebar={<AdminSidebar activeView={activeView} onViewChange={handleViewChange} />}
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
                  {agent.first_name?.charAt(0)}{agent.last_name?.charAt(0)}
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-2">{fullName}</h1>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold ${
                      agent.is_active
                        ? "bg-green-500/80 text-green-100"
                        : "bg-gray-500/80 text-gray-100"
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${
                        agent.is_active ? "bg-green-800" : "bg-gray-800"
                      }`}></div>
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
                  onClick={() => router.push(`/dnc/admin/agents?edit=${agentId}`)}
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
                  title={agent.is_active ? "Deactivate Agent" : "Activate Agent"}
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
                <p className="text-lg font-semibold">{agent.phone || "Not provided"}</p>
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
                <label className="text-sm font-medium text-muted-foreground">Agent ID</label>
                <p className="text-lg font-semibold font-mono">#{agent.id}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Created At
                </label>
                <p className="text-lg font-semibold">
                  {/* {format(new Date(agent.created_at), "MMM dd, yyyy")} */}
                </p>
                <p className="text-xs text-muted-foreground">
                  {/* {formatDistanceToNow(new Date(agent.created_at), { addSuffix: true })} */}
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Last Updated
                </label>
                <p className="text-lg font-semibold">
                  {/* {format(new Date(agent.updated_at), "MMM dd, yyyy")} */}
                </p>
                <p className="text-xs text-muted-foreground">
                  {/* {formatDistanceToNow(new Date(agent.updated_at), { addSuffix: true })} */}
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
                  {agent.total_entries || 0}
                </p>
                <p className="text-sm text-muted-foreground">Total Entries</p>
              </div>
              <div className="bg-card border rounded-xl p-6 text-center">
                <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                <p className="text-lg font-bold text-foreground mb-1">
                  {agent.last_activity
                    ? formatDistanceToNow(new Date(agent.last_activity), { addSuffix: true })
                    : "No activity"}
                </p>
                <p className="text-sm text-muted-foreground">Last Activity</p>
              </div>
              <div className="bg-card border rounded-xl p-6 text-center">
                {agent.is_active ? (
                  <>
                    <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-3" />
                    <p className="text-lg font-bold text-green-600 mb-1">Active</p>
                    <p className="text-sm text-muted-foreground">Account Status</p>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                    <p className="text-lg font-bold text-gray-600 mb-1">Inactive</p>
                    <p className="text-sm text-muted-foreground">Account Status</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => router.push(`/dnc/admin/agents?edit=${agentId}`)}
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
  );
}
