"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Users, FileText, Activity, TrendingUp } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../../BrandingContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import api from "@/services/api";
import { toast } from "react-toastify";

interface RecentActivity {
  type: string;
  module: string;
  message: string;
  userName: string;
  timestamp: string;
  source: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const { branding } = useBranding();
  const [activeView, setActiveView] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAgents: 0,
    dncEntries: 0,
    activeToday: 0,
    complianceRate: "0%",
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const response = await api.get("/organizations/dashboard/admin");
      
      if (response.success && response.data) {
        setStats({
          totalAgents: response.data.totalAgents || 0,
          dncEntries: response.data.dncEntries || 0,
          activeToday: response.data.activeToday || 0,
          complianceRate: response.data.complianceRate || "0%",
        });
        setRecentActivity(response.data.recentActivity || []);
      }
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
      toast.error("Failed to load dashboard data");
      // Fallback to empty data on error
      setStats({
        totalAgents: 0,
        dncEntries: 0,
        activeToday: 0,
        complianceRate: "0%",
      });
      setRecentActivity([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const renderContent = () => {
    switch (activeView) {
      case "agents":
        router.push("/dnc/admin/agents");
        return null;
      case "internal-dnc":
        router.push("/dnc/admin/internal-dnc");
        return null;
      case "activity":
        router.push("/dnc/admin/activity");
        return null;
      case "compliance-terms":
        router.push("/dnc/admin/compliance-terms");
        return null;
      case "settings":
        router.push("/dnc/admin/settings");
        return null;
      case "overview":
      default:
        return (
          <div className="space-y-6">
            <div className="mb-8">
              <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">
                Admin Overview
              </h2>
              <p className="text-muted-foreground">
                Manage agents, DNC entries, and compliance for {tenant?.name}
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Agents"
                value={stats.totalAgents}
                icon={Users}
                gradient="from-blue-500 to-indigo-600"
                iconBg="bg-gradient-to-br from-blue-200 to-indigo-200"
                iconColor="text-blue-600"
              />
              <StatCard
                title="DNC Entries"
                value={stats.dncEntries}
                icon={FileText}
                gradient="from-emerald-500 to-teal-600"
                iconBg="bg-gradient-to-br from-emerald-200 to-teal-200"
                iconColor="text-emerald-600"
              />
              <StatCard
                title="Active Today"
                value={stats.activeToday}
                icon={Activity}
                gradient="from-purple-500 to-pink-600"
                iconBg="bg-gradient-to-br from-purple-200 to-pink-200"
                iconColor="text-purple-600"
              />
              <StatCard
                title="Compliance Rate"
                value={stats.complianceRate}
                icon={TrendingUp}
                gradient="from-orange-500 to-red-600"
                iconBg="bg-gradient-to-br from-orange-200 to-red-200"
                iconColor="text-orange-600"
              />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <ActionCard
                title="Manage Agents"
                description="Add, edit, or remove agents from the system"
                onClick={() => setActiveView("agents")}
                icon="👥"
              />
              <ActionCard
                title="View DNC Registry"
                description="Browse and manage internal DNC entries"
                onClick={() => setActiveView("internal-dnc")}
                icon="📋"
              />
              <ActionCard
                title="Activity Logs"
                description="Monitor system activity and agent actions"
                onClick={() => setActiveView("activity")}
                icon="📊"
              />
            </div>

            {/* Recent Activity */}
            <div className="mt-8 bg-card border rounded-2xl p-6 shadow-lg">
              <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="text-sm text-muted-foreground mt-2">Loading activity...</p>
                </div>
              ) : recentActivity.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No recent activity</p>
              ) : (
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <ActivityItem
                      key={index}
                      user={activity.userName}
                      action={activity.message}
                      time={formatTimestamp(activity.timestamp)}
                      type={activity.type}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="IDNC System Management"
      sidebar={<AdminSidebar activeView={activeView} onViewChange={setActiveView} />}
    >
      {renderContent()}
    </DashboardLayout>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  gradient,
  iconBg,
  iconColor,
}: {
  title: string;
  value: string | number;
  icon: any;
  gradient: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="bg-card border rounded-2xl p-6 hover:shadow-xl transition-all duration-300 relative overflow-hidden group">
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
      ></div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 ${iconBg} rounded-xl shadow-md group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>
        </div>
        <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
        <p className="text-3xl font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}

function ActionCard({
  title,
  description,
  onClick,
  icon,
}: {
  title: string;
  description: string;
  onClick: () => void;
  icon: string;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-card border rounded-2xl p-6 hover:shadow-lg transition-all hover:border-primary group cursor-pointer"
    >
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function ActivityItem({
  user,
  action,
  time,
  type,
}: {
  user: string;
  action: string;
  time: string;
  type?: string;
}) {
  // Determine icon and color based on activity type
  const getActivityStyle = () => {
    switch (type) {
      case "login":
        return { bg: "from-green-200 to-emerald-200", color: "text-green-600" };
      case "create":
      case "bulk_create":
        return { bg: "from-blue-200 to-indigo-200", color: "text-blue-600" };
      case "update":
        return { bg: "from-yellow-200 to-orange-200", color: "text-yellow-600" };
      case "delete":
        return { bg: "from-red-200 to-pink-200", color: "text-red-600" };
      default:
        return { bg: "from-blue-200 to-indigo-200", color: "text-blue-600" };
    }
  };

  const style = getActivityStyle();

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted transition-colors">
      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${style.bg} flex items-center justify-center flex-shrink-0`}>
        <Activity className={`w-5 h-5 ${style.color}`} />
      </div>
      <div className="flex-1">
        <p className="text-sm text-foreground">
          <span className="font-semibold">{user}</span> {action}
        </p>
        <p className="text-xs text-muted-foreground">{time}</p>
      </div>
    </div>
  );
}
