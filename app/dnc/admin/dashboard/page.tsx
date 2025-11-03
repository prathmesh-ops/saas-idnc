"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Users, FileText, Activity, TrendingUp } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [activeView, setActiveView] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({
    totalAgents: 0,
    totalEntries: 0,
    activeToday: 0,
    complianceRate: 0,
  });

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      // Fetch agents
      const agentsRes = await fetch("/api/dnc/agents");
      const agentsData = await agentsRes.json();

      // Fetch entries
      const entriesRes = await fetch("/api/dnc/entries");
      const entriesData = await entriesRes.json();

      setStats({
        totalAgents: agentsData.total || 0,
        totalEntries: entriesData.total || 0,
        activeToday: 0,
        complianceRate: 95,
      });
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
    }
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
                value={stats.totalEntries}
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
                value={`${stats.complianceRate}%`}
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
              <div className="space-y-4">
                <ActivityItem
                  user="John Doe"
                  action="Added 5 entries to DNC"
                  time="10 minutes ago"
                />
                <ActivityItem
                  user="Jane Smith"
                  action="Verified 12 phone numbers"
                  time="1 hour ago"
                />
                <ActivityItem
                  user="Mike Johnson"
                  action="Acknowledged TCPA terms"
                  time="2 hours ago"
                />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative background accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />

      {/* Fixed Header */}
      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            {/* Mobile menu trigger */}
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
                WEST USA
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block">
                IDNC System Management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-6 flex-shrink-0">
            <div className="hidden lg:flex items-center gap-3 px-3 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm text-gray-600">Admin</span>
            </div>
            <button
              onClick={() => router.push("/login")}
              className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center"
            >
              <LogOut className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with Fixed Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block flex-shrink-0">
          <AdminSidebar activeView={activeView} onViewChange={setActiveView} />
        </div>
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          {renderContent()}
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
              activeView={activeView}
              onViewChange={(view) => {
                setActiveView(view);
                setMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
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
}: {
  user: string;
  action: string;
  time: string;
}) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted transition-colors">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-200 to-indigo-200 flex items-center justify-center flex-shrink-0">
        <Activity className="w-5 h-5 text-blue-600" />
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
