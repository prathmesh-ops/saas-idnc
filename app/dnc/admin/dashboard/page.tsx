"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Users, FileText, Activity, TrendingUp, BarChart3, LineChart as LineChartIcon, PieChart, ArrowUp, ArrowDown, Clock, CheckCircle2, XCircle, AlertCircle, ArrowRight } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../../BrandingContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import api from "@/services/api";
import { toast } from "react-toastify";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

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
    totalAgents: { count: 0, percentChange: 0, trend: 'stable' as 'up' | 'down' | 'stable' },
    dncEntries: { count: 0, percentChange: 0, trend: 'stable' as 'up' | 'down' | 'stable', activeCount: 0, removedCount: 0 },
    activeToday: { count: 0, percentChange: 0, trend: 'stable' as 'up' | 'down' | 'stable' },
    complianceRate: "0%",
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [dncTrendData, setDncTrendData] = useState<any[]>([]);
  const [agentActivityData, setAgentActivityData] = useState<any[]>([]);
  const [agentPerformance, setAgentPerformance] = useState<any[]>([]);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const response = await api.get("/organizations/dashboard/admin");
      
      if (response.success && response.data) {
        // Set statistics
        setStats({
          totalAgents: response.data.statistics?.totalAgents || { count: 0, percentChange: 0, trend: 'stable' },
          dncEntries: response.data.statistics?.dncEntries || { count: 0, percentChange: 0, trend: 'stable', activeCount: 0, removedCount: 0 },
          activeToday: response.data.statistics?.activeToday || { count: 0, percentChange: 0, trend: 'stable' },
          complianceRate: response.data.complianceRate || "0%",
        });

        // Set recent activity
        setRecentActivity(response.data.recentActivity || []);

        // Set agent performance
        setAgentPerformance(response.data.agentPerformance || []);

        // Process DNC registrations chart data
        if (response.data.charts?.dncRegistrations) {
          const { labels, datasets } = response.data.charts.dncRegistrations;
          const chartData = labels.map((label: string, index: number) => ({
            month: label,
            entries: datasets[0]?.data[index] || 0,
            active: datasets[1]?.data[index] || 0,
          }));
          setDncTrendData(chartData);
        }

        // Process agent activity chart data
        if (response.data.charts?.agentActivity) {
          const { labels, datasets } = response.data.charts.agentActivity;
          const chartData = labels.map((label: string, index: number) => {
            const dataPoint: any = { week: label };
            datasets.forEach((dataset: any) => {
              // Use agent name as key, sanitize for object key
              const key = dataset.label.replace(/\s+/g, '_');
              dataPoint[key] = dataset.data[index] || 0;
            });
            return dataPoint;
          });
          setAgentActivityData(chartData);
        }
      }
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
      toast.error("Failed to load dashboard data");
      // Fallback to empty data on error
      setStats({
        totalAgents: { count: 0, percentChange: 0, trend: 'stable' },
        dncEntries: { count: 0, percentChange: 0, trend: 'stable', activeCount: 0, removedCount: 0 },
        activeToday: { count: 0, percentChange: 0, trend: 'stable' },
        complianceRate: "0%",
      });
      setRecentActivity([]);
      setDncTrendData([]);
      setAgentActivityData([]);
      setAgentPerformance([]);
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
          <>
          
          <div className="space-y-6">
            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
                Admin Overview
              </h2>
              <p className="text-muted-foreground">
                Manage agents, DNC entries, and compliance for {tenant?.name}
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div onClick={() => router.push('/dnc/admin/agents')} className="cursor-pointer">
                <StatCard
                  title="Total Agents"
                  value={stats.totalAgents.count}
                  icon={Users}
                  gradient="from-blue-500 to-indigo-600"
                  change={stats.totalAgents.percentChange > 0 ? `+${stats.totalAgents.percentChange}%` : `${stats.totalAgents.percentChange}%`}
                  changePositive={stats.totalAgents.trend === 'up'}
                  subtitle="Active users in system"
                />
              </div>
              <div onClick={() => router.push('/dnc/admin/internal-dnc')} className="cursor-pointer">
                <StatCard
                  title="DNC Entries"
                  value={stats.dncEntries.count}
                  icon={FileText}
                  gradient="from-emerald-500 to-teal-600"
                  change={stats.dncEntries.percentChange > 0 ? `+${stats.dncEntries.percentChange}%` : `${stats.dncEntries.percentChange}%`}
                  changePositive={stats.dncEntries.trend === 'up'}
                  subtitle={`${stats.dncEntries.activeCount} active • ${stats.dncEntries.removedCount} removed`}
                />
              </div>
              <div onClick={() => router.push('/dnc/admin/activity')} className="cursor-pointer">
              <StatCard
                title="Active Today"
                value={stats.activeToday.count}
                icon={Activity}
                gradient="from-purple-500 to-pink-600"
                change={stats.activeToday.percentChange > 0 ? `+${stats.activeToday.percentChange}%` : `${stats.activeToday.percentChange}%`}
                changePositive={stats.activeToday.trend === 'up'}
                subtitle="Currently online"
              />
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              {/* DNC Registrations Trend */}
              <div className="bg-card border rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-xl">
                    <LineChartIcon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">DNC Registrations</h3>
                    <p className="text-xs text-muted-foreground">Monthly trend analysis</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={dncTrendData}>
                    <defs>
                      <linearGradient id="colorEntries" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorVerifications" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                    <YAxis className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="entries" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorEntries)" name="Total Registrations" />
                    <Area type="monotone" dataKey="active" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorVerifications)" name="Active Numbers" />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="flex items-center justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-xs text-muted-foreground">Total Registrations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-xs text-muted-foreground">Active Numbers</span>
                  </div>
                </div>
              </div>

              {/* Agent Activity Trend */}
              <div className="bg-card border rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-purple-200 to-pink-200 rounded-xl">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Agent Activity</h3>
                    <p className="text-xs text-muted-foreground">Weekly engagement metrics</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={agentActivityData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="week" className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                    <YAxis className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                    {agentActivityData.length > 0 && Object.keys(agentActivityData[0])
                      .filter(key => key !== 'week')
                      .map((agentKey, index) => {
                        const colors = ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'];
                        return (
                          <Bar 
                            key={agentKey} 
                            dataKey={agentKey} 
                            fill={colors[index % colors.length]} 
                            name={agentKey.replace(/_/g, ' ')}
                          />
                        );
                      })
                    }
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Agent Performance */}
            {agentPerformance.length > 0 && (
              <div className="mt-6 bg-card border rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-xl">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">Top Agent Performance</h3>
                      <p className="text-xs text-muted-foreground">Agents with most DNC entries</p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push('/dnc/admin/agents')}
                    className="text-xs text-primary hover:text-primary/80 font-medium transition-colors flex items-center gap-1"
                  >
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-muted/30">
                        <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Agent</th>
                        <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Total Entries</th>
                        <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Active</th>
                        <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Removed</th>
                        <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Last Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agentPerformance.slice(0, 5).map((agent: any, index: number) => (
                        <tr key={agent.agentId} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="p-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">{agent.agentName}</p>
                              <p className="text-xs text-muted-foreground">{agent.email}</p>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <span className="inline-flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg font-bold text-blue-700 dark:text-blue-400">
                              {agent.totalEntries}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">
                              {agent.activeEntries}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <span className="text-sm font-medium text-red-600 dark:text-red-400">
                              {agent.removedEntries}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className="text-xs text-muted-foreground">
                              {agent.lastActive ? formatTimestamp(agent.lastActive) : 'Never'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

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
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-orange-200 to-red-200 rounded-xl">
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
                    <p className="text-xs text-muted-foreground">Live system activity feed</p>
                  </div>
                </div>
                <button 
                  onClick={() => router.push('/dnc/admin/activity')}
                  className="text-xs text-primary hover:text-primary/80 font-medium transition-colors cursor-pointer flex items-center gap-1 hover:gap-2 transition-all"
                >
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              {loading ? (
                <div className="text-center py-12">
                  <LoadingSpinner size="md" message="Loading activity..." />
                </div>
              ) : recentActivity.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                    <Activity className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">No recent activity</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {recentActivity.map((activity, index) => (
                    <ActivityListItem
                      key={index}
                      user={activity.userName}
                      action={activity.message}
                      time={formatTimestamp(activity.timestamp)}
                      type={activity.type}
                      module={activity.module}
                      source={activity.source}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          </>
        );
    }
  };

  return (
    <DashboardLayout
      title="Internal DNC Management System"
      subtitle="Compliance & Registry Management"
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
  change,
  changePositive,
  subtitle,
}: {
  title: string;
  value: string | number;
  icon: any;
  gradient: string;
  change?: string;
  changePositive?: boolean;
  subtitle?: string;
}) {
  return (
    <div className="relative overflow-hidden bg-card border rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group">
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300`}></div>
      
      {/* Decorative Circle */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500`}></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 bg-gradient-to-br ${gradient} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {change && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              changePositive 
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {changePositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
              {change}
            </div>
          )}
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground pt-1">{subtitle}</p>
          )}
        </div>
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
      className="relative overflow-hidden bg-card border rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group cursor-pointer hover:border-primary/50 hover:-translate-y-1"
    >
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      {/* Decorative circles */}
      <div className="absolute -right-8 -top-8 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
      
      <div className="relative z-10">
        {/* Icon container */}
        <div className="mb-4 w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-md">
          <span className="text-3xl">{icon}</span>
        </div>
        
        {/* Content */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300 flex items-center gap-2">
            {title}
            <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/50 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
    </div>
  );
}

function ActivityListItem({
  user,
  action,
  time,
  type,
  module,
  source,
}: {
  user: string;
  action: string;
  time: string;
  type?: string;
  module?: string;
  source?: string;
}) {
  // Clean up action text to be user-friendly
  const cleanAction = (text: string) => {
    return text
      .replace(/_/g, ' ')
      .replace(/n8n/gi, 'System')
      .replace(/webhook/gi, 'API')
      .replace(/\b(\w)/g, (match) => match.toUpperCase());
  };

  // Determine icon and styling based on activity type
  const getActivityStyle = () => {
    switch (type) {
      case "login":
        return { 
          icon: CheckCircle2, 
          bgColor: "bg-blue-500",
          iconColor: "text-white"
        };
      case "create":
      case "bulk_create":
        return { 
          icon: CheckCircle2, 
          bgColor: "bg-emerald-500",
          iconColor: "text-white"
        };
      case "update":
      case "edit":
        return { 
          icon: Activity, 
          bgColor: "bg-amber-500",
          iconColor: "text-white"
        };
      case "delete":
      case "remove":
        return { 
          icon: XCircle, 
          bgColor: "bg-red-500",
          iconColor: "text-white"
        };
      case "activate":
      case "enable":
        return { 
          icon: CheckCircle2, 
          bgColor: "bg-green-500",
          iconColor: "text-white"
        };
      case "deactivate":
      case "disable":
        return { 
          icon: AlertCircle, 
          bgColor: "bg-orange-500",
          iconColor: "text-white"
        };
      default:
        return { 
          icon: Activity, 
          bgColor: "bg-blue-500",
          iconColor: "text-white"
        };
    }
  };

  const style = getActivityStyle();
  const IconComponent = style.icon;

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors duration-200 group cursor-pointer">
      {/* Icon */}
      <div className={`w-10 h-10 rounded-full ${style.bgColor} flex items-center justify-center flex-shrink-0 shadow-sm`}>
        <IconComponent className={`w-5 h-5 ${style.iconColor}`} />
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Timestamp */}
        <div className="text-xs text-muted-foreground mb-1 font-medium">
          {time}
        </div>
        
        {/* Action/Title */}
        <div className="text-sm font-semibold text-foreground mb-0.5 leading-snug">
          {cleanAction(action)}
        </div>
        
        {/* Category/Module */}
        <div className="text-xs text-muted-foreground">
          {user} {module && `• ${module}`}
        </div>
        
        {/* Additional metadata or source */}
        {source && (
          <div className="text-xs text-muted-foreground mt-1">
            {source}
          </div>
        )}
      </div>
    </div>
  );
}
