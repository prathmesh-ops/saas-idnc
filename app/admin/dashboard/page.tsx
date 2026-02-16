"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Building2, Users, Activity, TrendingUp, Eye, Loader2, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SlideOutPanel } from "@/components/admin/SlideOutPanel";
import { fetchDashboardData } from "@/store/actions/dashboardActions";
import { RootState, AppDispatch } from "@/store";
import { toast } from "react-toastify";
import Image from "next/image";
import Head from "next/head";
import { generateDashboardSchema } from "@/lib/jsonld";

// Helper function to format time ago
const formatTimeAgo = (timestamp: string) => {
  const now = new Date();
  const past = new Date(timestamp);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
};

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [selectedPanel, setSelectedPanel] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, loading, error } = useSelector(
    (state: RootState) => state.dashboard
  );

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      await dispatch(fetchDashboardData());
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast.error("Failed to load dashboard data");
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await dispatch(fetchDashboardData());
      toast.success("Dashboard refreshed successfully");
    } catch (error) {
      toast.error("Failed to refresh dashboard");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Get data from API
  const statistics = data?.statistics;
  const organizations = data?.organizations || [];
  const recentActivity = data?.recentActivity || [];

  // Update metrics with real data from API
  const updatedMetrics = [
    {
      id: "organizations",
      title: "Total Organizations",
      value: statistics?.totalOrganizations?.count?.toString() || "0",
      change: `${(statistics?.totalOrganizations?.percentChange || 0) >= 0 ? '+' : ''}${statistics?.totalOrganizations?.percentChange || 0}%`,
      icon: Building2,
      color: "text-primary",
    },
    {
      id: "users",
      title: "Total Agents",
      value: statistics?.totalAgents?.count?.toString() || "0",
      change: `${(statistics?.totalAgents?.percentChange || 0) >= 0 ? '+' : ''}${statistics?.totalAgents?.percentChange || 0}%`,
      icon: Users,
      color: "text-success",
    },
    {
      id: "activity",
      title: "IDNC Numbers",
      value: statistics?.idncNumbers?.count?.toString() || "0",
      change: `${(statistics?.idncNumbers?.percentChange || 0) >= 0 ? '+' : ''}${statistics?.idncNumbers?.percentChange || 0}%`,
      icon: Activity,
      color: "text-warning",
    },
    {
      id: "growth",
      title: "Active Organizations",
      value: statistics?.activeOrganizations?.count?.toString() || "0",
      change: `${(statistics?.activeOrganizations?.percentChange || 0) >= 0 ? '+' : ''}${statistics?.activeOrganizations?.percentChange || 0}%`,
      icon: TrendingUp,
      color: "text-accent",
    },
  ];

  // Generate JSON-LD schemas for dashboard
  const dashboardSchemas = generateDashboardSchema(
    'https://idnc.onpointsoft.com',
    'super-admin'
  );

  return (
    <>
      <Head>
        {dashboardSchemas.map((schema, index) => (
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
        <div className="relative space-y-8 p-8">
          {/* Premium Header with Glassmorphism */}
          <div className="relative rounded-3xl border border-white/20 bg-white/10 dark:bg-black/10 backdrop-blur-xl p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-4">
                  <div className="p-2 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-600/20 dark:from-primary/30 dark:to-purple-600/30 backdrop-blur-sm">
                    <TrendingUp className="h-10 w-10 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-medium text-muted-foreground tracking-wider leading-relaxed">
                      Dashboard
                    </h1>
                    <p className="text-muted-foreground text-lg font-medium">Welcome back! Here's what's happening with your platform.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Premium Metrics Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {updatedMetrics.map((metric, index) => {
              const colorMap: Record<string, { from: string; to: string; text: string; shadow: string }> = {
                'text-primary': { from: 'from-blue-500/5', to: 'to-blue-600/5', text: 'text-blue-600 dark:text-blue-400', shadow: 'group-hover:shadow-blue-500/50' },
                'text-success': { from: 'from-emerald-500/5', to: 'to-emerald-600/5', text: 'text-emerald-600 dark:text-emerald-400', shadow: 'group-hover:shadow-emerald-500/50' },
                'text-warning': { from: 'from-orange-500/5', to: 'to-orange-600/5', text: 'text-orange-600 dark:text-orange-400', shadow: 'group-hover:shadow-orange-500/50' },
                'text-accent': { from: 'from-purple-500/5', to: 'to-purple-600/5', text: 'text-purple-600 dark:text-purple-400', shadow: 'group-hover:shadow-purple-500/50' },
              };
              const colors = colorMap[metric.color] || colorMap['text-primary'];

              return (
                <Card
                  key={metric.id}
                  className={`group relative overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl hover:scale-110 hover:-translate-y-2 border-2 border-gray-200 hover:border-${metric.color.split('-')[1]}-500/50 bg-gradient-to-br ${colors.from} via-card to-card dark:${colors.from.replace('/5', '/10')} dark:via-card dark:to-card/80 backdrop-blur-sm`}
                  onClick={() => setSelectedPanel(metric.id)}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-${metric.color.split('-')[1]}-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="flex flex-row items-center justify-between pb-4 relative z-10">
                    <CardTitle className={`text-sm font-bold text-muted-foreground group-hover:${colors.text} transition-colors uppercase tracking-wider`}>
                      {metric.title}
                    </CardTitle>
                    <div className={`p-4 rounded-2xl bg-gradient-to-br from-${metric.color.split('-')[1]}-500/20 to-${metric.color.split('-')[1]}-600/10 dark:from-${metric.color.split('-')[1]}-500/30 dark:to-${metric.color.split('-')[1]}-600/20 transition-all shadow-lg ${colors.shadow}`}>
                      <metric.icon className={`h-7 w-7 ${colors.text} group-hover:scale-105 transition-all duration-500`} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 relative z-10">
                    <div className={`text-5xl font-black text-foreground tracking-tighter group-hover:${colors.text} transition-colors`}>{metric.value}</div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${metric.change.startsWith('+')
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : metric.change.startsWith('-')
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                        {metric.change}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">from last month</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Top Organizations */}
            <Card className="border-2 border-white/20 bg-white/10 dark:bg-black/10 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden hover:border-primary/30 transition-all">
              <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-purple-500/5 dark:from-primary/10 dark:to-purple-500/10">
                <CardTitle className="flex items-center justify-between text-xl">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-purple-400">Top Organizations</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/admin/organizations')}
                    className="hover:bg-primary/10 dark:hover:bg-primary/20"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : error ? (
                  <div className="text-center py-8 text-destructive">
                    <p>Error loading organizations</p>
                    <p className="text-sm text-muted-foreground">{error}</p>
                  </div>
                ) : organizations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No organizations found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {organizations.slice(0, 5).map((org, index) => (
                      <div
                        key={org.id}
                        className="group flex items-center gap-4 rounded-xl border-2 border-border/50 p-4 hover:border-primary/50 dark:hover:border-primary/30 hover:bg-gradient-to-r hover:from-primary/5 hover:to-purple-500/5 dark:hover:from-primary/10 dark:hover:to-purple-500/10 hover:shadow-lg transition-all duration-300 cursor-pointer"
                        onClick={() => router.push(`/admin/organizations/${org.id}`)}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 dark:from-primary/30 dark:to-purple-500/30 group-hover:scale-110 transition-transform">
                          <Building2 className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">{org.organization_name}</p>
                          <p className="text-sm text-muted-foreground truncate">{org.subdomain}.onpointsoft.com</p>
                        </div>
                        <div className="text-right space-y-1">
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Agents</p>
                              <p className="text-sm font-bold text-foreground">{org.agents_count || 0}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Numbers</p>
                              <p className="text-sm font-bold text-foreground">{org.idnc_numbers_count || 0}</p>
                            </div>
                          </div>
                          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase ${org.status === "active"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : org.status === "pending_activation"
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                                : org.status === "suspended"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                            }`}>
                            {org.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="border-2 border-white/20 bg-white/10 dark:bg-black/10 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden hover:border-primary/30 transition-all">
              <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-purple-500/5 dark:from-primary/10 dark:to-purple-500/10">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Activity className="h-5 w-5 text-primary" />
                  <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-purple-400">Recent Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : recentActivity.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No recent activity</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentActivity.map((activity, index) => (
                      <div
                        key={activity.id}
                        className="group flex gap-4 p-3 rounded-xl border-2 border-border/50 hover:border-primary/30 dark:hover:border-primary/20 hover:bg-gradient-to-r hover:from-primary/5 hover:to-purple-500/5 dark:hover:from-primary/10 dark:hover:to-purple-500/10 transition-all duration-300"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 dark:from-primary/30 dark:to-purple-500/30 group-hover:scale-110 transition-transform">
                          <Activity className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            <span className="font-semibold text-primary">{activity.user}</span> {activity.action}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">{activity.details}</p>
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                            {formatTimeAgo(activity.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Slide-out Panel for Organizations List */}
          <SlideOutPanel
            isOpen={selectedPanel === "organizations"}
            onClose={() => setSelectedPanel(null)}
            title="All Organizations"
            width="lg"
          >
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-4">
                {organizations.map((org) => (
                  <div
                    key={org.id}
                    className="rounded-lg border border-border p-6 hover:bg-accent"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{org.organization_name}</h3>
                        <p className="text-sm text-muted-foreground">{org.subdomain}</p>
                        <p className="text-xs text-muted-foreground mt-1">ID: {org.id}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium uppercase ${org.status === "active"
                          ? "bg-success/10 text-success"
                          : org.status === "pending_activation"
                            ? "bg-warning/10 text-warning"
                            : org.status === "suspended"
                              ? "bg-destructive/10 text-destructive"
                              : "bg-muted text-muted-foreground"
                        }`}>
                        {org.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Agents</p>
                        <p className="text-2xl font-bold text-foreground">{org.agents_count || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">IDNC Numbers</p>
                        <p className="text-2xl font-bold text-foreground">{org.idnc_numbers_count || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className="text-sm font-medium text-foreground uppercase">{org.status.replace('_', ' ').toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/admin/organizations/${org.id}`)}
                      >
                        View Details
                      </Button>
                      <Button variant="ghost" size="sm">
                        Settings
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SlideOutPanel>
        </div>
      </div>
    </>
  );
}
