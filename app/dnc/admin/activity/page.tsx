"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Activity, User, FileText, CheckCircle, Trash2, Edit, Download, Clock } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { GlobalFilter, GlobalFilterState } from "@/components/admin/global-filter";
import { formatDistanceToNow } from "date-fns";

interface ActivityLog {
  id: string;
  user: string;
  action: string;
  type: "create" | "update" | "delete" | "verify" | "compliance" | "login" | "logout";
  timestamp: string;
  details?: string;
}

const mockActivities: ActivityLog[] = [
  { id: "1", user: "John Doe", action: "Added 5 entries to DNC", type: "create", timestamp: new Date(Date.now() - 600000).toISOString(), details: "Bulk import from CSV" },
  { id: "2", user: "Jane Smith", action: "Verified 12 phone numbers", type: "verify", timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: "3", user: "Mike Johnson", action: "Acknowledged TCPA terms", type: "compliance", timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: "4", user: "Sarah Wilson", action: "Deleted DNC entry", type: "delete", timestamp: new Date(Date.now() - 10800000).toISOString(), details: "Phone: (555) 123-4567" },
  { id: "5", user: "Tom Brown", action: "Updated agent profile", type: "update", timestamp: new Date(Date.now() - 18000000).toISOString() },
  { id: "6", user: "Emily Davis", action: "Logged in to system", type: "login", timestamp: new Date(Date.now() - 21600000).toISOString() },
  { id: "7", user: "David Lee", action: "Added DNC entry", type: "create", timestamp: new Date(Date.now() - 43200000).toISOString(), details: "Consumer: Emma Martinez" },
  { id: "8", user: "Lisa Anderson", action: "Verified phone number", type: "verify", timestamp: new Date(Date.now() - 86400000).toISOString() },
];

export default function ActivityLogsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activities] = useState<ActivityLog[]>(mockActivities);
  
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    search: "",
    dateRange: "7days",
    agentFilter: "all",
    statusFilter: "all",
  });

  const availableAgents = useMemo(() => {
    const uniqueUsers = Array.from(new Set(activities.map((a) => a.user)));
    return uniqueUsers.map((user, index) => ({ id: `user_${index}`, name: user }));
  }, [activities]);

  const activityTypes = [
    { value: "all", label: "All Types" },
    { value: "create", label: "Create" },
    { value: "update", label: "Update" },
    { value: "delete", label: "Delete" },
    { value: "verify", label: "Verify" },
    { value: "compliance", label: "Compliance" },
    { value: "login", label: "Login" },
    { value: "logout", label: "Logout" },
  ];

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const matchesSearch =
        globalFilters.search === "" ||
        activity.user.toLowerCase().includes(globalFilters.search.toLowerCase()) ||
        activity.action.toLowerCase().includes(globalFilters.search.toLowerCase());

      const matchesAgent =
        globalFilters.agentFilter === "all" || activity.user === globalFilters.agentFilter;

      const matchesType =
        globalFilters.statusFilter === "all" || activity.type === globalFilters.statusFilter;

      let matchesDateRange = true;
      if (globalFilters.dateRange !== "all") {
        const days = globalFilters.dateRange === "7days" ? 7 : globalFilters.dateRange === "30days" ? 30 : 90;
        const cutoffDate = new Date(Date.now() - days * 86400000);
        matchesDateRange = new Date(activity.timestamp) > cutoffDate;
      }

      return matchesSearch && matchesAgent && matchesType && matchesDateRange;
    });
  }, [activities, globalFilters]);

  const groupedActivities = useMemo(() => {
    const groups: Record<string, ActivityLog[]> = {};
    
    filteredActivities.forEach((activity) => {
      const date = new Date(activity.timestamp).toLocaleDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(activity);
    });
    
    return Object.entries(groups).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime());
  }, [filteredActivities]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "create": return FileText;
      case "update": return Edit;
      case "delete": return Trash2;
      case "verify": return CheckCircle;
      case "compliance": return Shield;
      case "login":
      case "logout": return User;
      default: return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "create": return "text-green-600 bg-green-50";
      case "update": return "text-blue-600 bg-blue-50";
      case "delete": return "text-red-600 bg-red-50";
      case "verify": return "text-purple-600 bg-purple-50";
      case "compliance": return "text-orange-600 bg-orange-50";
      case "login":
      case "logout": return "text-gray-600 bg-gray-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const handleExport = () => {
    const csv = [
      ["User", "Action", "Type", "Timestamp", "Details"],
      ...filteredActivities.map((a) => [
        a.user,
        a.action,
        a.type,
        new Date(a.timestamp).toLocaleString(),
        a.details || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `activity-logs-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  return (
    <>
      <DashboardLayout
        title="Activity Logs"
        subtitle="Monitor system activity"
        sidebar={
          <AdminSidebar
            activeView="activity"
            onViewChange={(view) => router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`)}
          />
        }
      >
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-6">
            <GlobalFilter
              filters={globalFilters}
              onFiltersChange={setGlobalFilters}
              availableAgents={availableAgents}
              statusOptions={activityTypes}
            />

            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-1 flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <Activity className="w-6 h-6 text-primary" />
                    </div>
                    Recent Activity
                  </h2>
                  <p className="text-sm text-muted-foreground ml-14">
                    {filteredActivities.length} activities found
                  </p>
                </div>
                <button 
                  onClick={handleExport} 
                  className="bg-gradient-to-r from-orange-600 to-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
                >
                  <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="bg-card border rounded-2xl shadow-xl overflow-hidden">
              {filteredActivities.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Activity className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No activities found</h3>
                  <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredActivities.map((activity) => {
                    const colorStyles = getActivityColor(activity.type);
                    const Icon = getActivityIcon(activity.type);
                    const timestamp = new Date(activity.timestamp);

                    return (
                      <div 
                        key={activity.id} 
                        className="flex items-start gap-4 p-4 hover:bg-primary/5 transition-all duration-200 group"
                      >
                        {/* Icon */}
                        <div className={`w-10 h-10 ${colorStyles} rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}>
                          <Icon className="w-5 h-5" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          {/* Time */}
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono text-muted-foreground">
                              {timestamp.toLocaleTimeString('en-US', { 
                                hour: '2-digit', 
                                minute: '2-digit',
                                hour12: false 
                              })}
                            </span>
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(timestamp, { addSuffix: true })}
                            </span>
                          </div>

                          {/* Title */}
                          <p className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                            {activity.action}
                          </p>

                          {/* Subtitle */}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <User className="w-3.5 h-3.5" />
                            <span>{activity.user}</span>
                          </div>

                          {/* Details */}
                          {activity.details && (
                            <p className="text-xs text-muted-foreground mt-2 pl-5">
                              {activity.details}
                            </p>
                          )}
                        </div>

                        {/* Type Badge */}
                        <div className="flex-shrink-0">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${colorStyles}`}>
                            {activity.type}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      </DashboardLayout>
    </>
  );
}
