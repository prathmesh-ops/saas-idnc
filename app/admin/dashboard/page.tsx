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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your platform activity</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {updatedMetrics.map((metric) => (
          <Card
            key={metric.id}
            className="cursor-pointer transition-shadow hover:shadow-lg"
            onClick={() => setSelectedPanel(metric.id)}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <metric.icon className={`h-5 w-5 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{metric.value}</div>
              <p className={`text-xs ${metric.change.startsWith('+') ? 'text-success' : metric.change.startsWith('-') ? 'text-destructive' : 'text-muted-foreground'}`}>
                {metric.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Organizations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Organizations</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedPanel("organizations")}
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
              <div className="space-y-4">
                {organizations.slice(0, 5).map((org) => (
                  <div
                    key={org.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-accent/20 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => router.push(`/admin/organizations/${org.id}`)}
                  >
                    {/* <div>
                      <Image src={org.logo_url || '/placeholder.png'} alt={org.organization_name} width={50} height={50} />
                    </div> */}
                    <div className="flex-1">
                      <p className="font-medium text-primary hover:underline">{org.organization_name}</p>
                      <p className="text-sm text-muted-foreground">{org.subdomain}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">{org.agents_count || 0} agents</p>
                      <p className="text-xs text-muted-foreground">{org.idnc_numbers_count || 0} numbers</p>
                      <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                        org.status === "active" 
                          ? "bg-success/10 text-success" 
                          : org.status === "pending_activation"
                          ? "bg-warning/10 text-warning"
                          : org.status === "suspended"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {org.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <Activity className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{activity.user}</span> {activity.action}
                    </p>
                    <p className="text-sm text-muted-foreground">{activity.details}</p>
                    <p className="text-xs text-muted-foreground">{formatTimeAgo(activity.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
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
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                    org.status === "active" 
                      ? "bg-success/10 text-success" 
                      : org.status === "pending_activation"
                      ? "bg-warning/10 text-warning"
                      : org.status === "suspended"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {org.status.replace('_', ' ')}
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
                    <p className="text-sm font-medium text-foreground capitalize">{org.status.replace('_', ' ')}</p>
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
  );
}
