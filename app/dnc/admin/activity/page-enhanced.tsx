"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Activity, User, FileText, CheckCircle, Trash2, Edit, Download } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { GlobalFilter, GlobalFilterState } from "@/components/admin/global-filter";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";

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
      const search = (globalFilters.search ?? "").toLowerCase();
      const matchesSearch =
        search === "" ||
        activity.user.toLowerCase().includes(search) ||
        activity.action.toLowerCase().includes(search);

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
    // Issue #11: Properly format CSV with escaped quotes and special characters
    const escapeCSV = (value: string) => {
      if (value === null || value === undefined) return '';
      const stringValue = String(value);
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    };

    const csv = [
      ["User", "Action", "Type", "Timestamp", "Details"],
      ...filteredActivities.map((a) => [
        escapeCSV(a.user),
        escapeCSV(a.action),
        escapeCSV(a.type),
        escapeCSV(new Date(a.timestamp).toLocaleString()),
        escapeCSV(a.details || ""),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `activity-logs-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />

      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-shrink-0 hidden sm:block">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl blur-sm opacity-50"></div>
              <div className="relative p-2 md:p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-xl">
                <Activity className="w-5 h-5 md:w-7 md:h-7 text-white" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent truncate">
                Activity Logs
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block">Monitor system activity</p>
            </div>
          </div>
          <button onClick={() => router.push("/dnc/login")} className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center">
            <LogOut className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden max-h-screen md:block flex-shrink-0">
          <AdminSidebar activeView="activity"/>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          <div className="max-w-5xl mx-auto space-y-6">
            <GlobalFilter
              filters={globalFilters}
              onFiltersChange={setGlobalFilters}
              availableAgents={availableAgents}
              statusOptions={activityTypes}
              statusFilterLabel="Activity"
            />

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-foreground">Recent Activity</h2>
                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-[#FFC20E]/10 text-[#FFC20E]">
                  Coming Soon
                </span>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">{filteredActivities.length} activities found</p>
                <button onClick={handleExport} className="bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {groupedActivities.map(([date, logs]) => (
                <div key={date} className="space-y-3">
                  <div className="sticky top-0 bg-background/80 backdrop-blur-sm py-2 z-10">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{date}</h3>
                  </div>
                  <div className="bg-card border rounded-2xl p-4 shadow-lg space-y-3">
                    {logs.map((activity) => {
                      const Icon = getActivityIcon(activity.type);
                      const colorClass = getActivityColor(activity.type);
                      
                      return (
                        <div key={activity.id} className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted transition-colors">
                          <div className={`p-2 rounded-lg ${colorClass}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-foreground">
                                  <span className="font-semibold">{activity.user}</span> {activity.action}
                                </p>
                                {activity.details && (
                                  <p className="text-xs text-muted-foreground mt-1">{activity.details}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${colorClass}`}>
                                  {activity.type}
                                </span>
                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                  {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {filteredActivities.length === 0 && (
                <div className="bg-card border rounded-2xl p-12 text-center">
                  <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No activities found</p>
                </div>
              )}
            </div>
            
            {/* Coming Soon Overlay */}
            <div className="text-center py-12 border-2 border-dashed border-[#1F56A3]/20 rounded-xl bg-gradient-to-br from-[#F8F9FA] to-white mt-4">
              <Activity className="w-16 h-16 text-[#1F56A3]/30 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-[#192B42] mb-2">Activity Monitoring Feature</h4>
              <p className="text-[#7A7B7B] mb-6 max-w-md mx-auto">
                Monitor and track all system activities including user actions, compliance events, and audit trails with advanced filtering and real-time updates.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-[#1F56A3] font-medium">
                <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
                This feature will be available soon
              </div>
            </div>
          </div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-72 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            <AdminSidebar activeView="activity"/>
          </div>
        </div>
      )}
    </div>
  );
}
