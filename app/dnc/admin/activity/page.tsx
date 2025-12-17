"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Activity, User, FileText, CheckCircle, Trash2, Edit, Download, Clock } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { StatCard } from "@/components/admin/stat-card";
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
  const [showComingSoon, setShowComingSoon] = useState(true); // Default to coming soon
  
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

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const totalActivities = filteredActivities.length;
    const entriesAdded = filteredActivities.filter(a => a.type === "create").length;
    const entriesRemoved = filteredActivities.filter(a => a.type === "delete").length;
    const verificationsDone = filteredActivities.filter(a => a.type === "verify").length;
    const agentsLoggedInToday = filteredActivities.filter(a => 
      a.type === "login" && 
      new Date(a.timestamp).toDateString() === new Date().toDateString()
    ).length;

    return {
      totalActivities,
      entriesAdded,
      entriesRemoved,
      verificationsDone,
      agentsLoggedInToday,
    };
  }, [filteredActivities]);

  // Calculate hourly activity for heatmap
  const hourlyActivity = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    return hours.map(hour => {
      const activitiesInHour = filteredActivities.filter(a => {
        const activityHour = new Date(a.timestamp).getHours();
        return activityHour === hour;
      });
      return {
        hour,
        additions: activitiesInHour.filter(a => a.type === "create").length,
        verifications: activitiesInHour.filter(a => a.type === "verify").length,
        total: activitiesInHour.length,
      };
    });
  }, [filteredActivities]);

  // Calculate daily activity summary
  const dailyActivity = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toDateString();
    });

    return last7Days.map(dateStr => {
      const dayActivities = filteredActivities.filter(a => 
        new Date(a.timestamp).toDateString() === dateStr
      );
      return {
        date: dateStr,
        entries: dayActivities.filter(a => a.type === "create").length,
        verifications: dayActivities.filter(a => a.type === "verify").length,
        logins: dayActivities.filter(a => a.type === "login").length,
      };
    });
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
      case "create": return "text-[#1F56A3] bg-[#1F56A3]/10";
      case "update": return "text-[#FFC20E] bg-[#FFC20E]/10";
      case "delete": return "text-[#BA2C2C] bg-[#BA2C2C]/10";
      case "verify": return "text-[#1F56A3] bg-[#1F56A3]/10";
      case "compliance": return "text-[#FFC20E] bg-[#FFC20E]/10";
      case "login":
      case "logout": return "text-[#7A7B7B] bg-[#7A7B7B]/10";
      default: return "text-[#7A7B7B] bg-[#7A7B7B]/10";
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
          />
        }
      >
        <main className="flex-1 overflow-y-auto">
          <div className=" space-y-6">
            <GlobalFilter
              filters={globalFilters}
              onFiltersChange={setGlobalFilters}
              availableAgents={availableAgents}
              statusOptions={activityTypes}
            />

            {/* Toggle Button */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-foreground">
                  {showComingSoon ? "Activity Monitoring" : "Activity Logs"}
                </h2>
                {showComingSoon && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-[#FFC20E]/10 text-[#FFC20E]">
                    Coming Soon
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowComingSoon(!showComingSoon)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-[#1F56A3]/30 bg-white hover:bg-[#1F56A3]/5 transition-colors flex items-center gap-2"
              >
                {showComingSoon ? (
                  <>
                    <Activity className="w-4 h-4" />
                    Show Current View
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4" />
                    Show Coming Soon
                  </>
                )}
              </button>
            </div>

            {showComingSoon ? (
              /* Coming Soon View */
              <div className="text-center py-12 border-2 border-dashed border-[#1F56A3]/20 rounded-xl bg-gradient-to-br from-[#F8F9FA] to-white">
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
            ) : (
              /* Existing View */
              <>
                {/* Dashboard Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard
                title="Total Activities"
                value={summaryStats.totalActivities}
                icon={Activity}
                gradient="from-[#1F56A3] to-[#192B42]"
                iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20"
                iconColor="text-[#1F56A3]"
              />
              <StatCard
                title="Entries Added"
                value={summaryStats.entriesAdded}
                icon={FileText}
                gradient="from-[#1F56A3] to-[#192B42]"
                iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20"
                iconColor="text-[#1F56A3]"
              />
              <StatCard
                title="Entries Removed"
                value={summaryStats.entriesRemoved}
                icon={Trash2}
                gradient="from-[#BA2C2C] to-[#192B42]"
                iconBg="bg-gradient-to-br from-[#BA2C2C]/20 to-[#192B42]/20"
                iconColor="text-[#BA2C2C]"
              />
              <StatCard
                title="Verifications Done"
                value={summaryStats.verificationsDone}
                icon={CheckCircle}
                gradient="from-[#FFC20E] to-[#1F56A3]"
                iconBg="bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20"
                iconColor="text-[#FFC20E]"
              />
              <StatCard
                title="Agents Logged In Today"
                value={summaryStats.agentsLoggedInToday}
                icon={User}
                gradient="from-[#192B42] to-[#1F56A3]"
                iconBg="bg-gradient-to-br from-[#192B42]/20 to-[#1F56A3]/20"
                iconColor="text-[#192B42]"
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Peak Hours Heatmap */}
              <div className="bg-card border rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Peak Hours Heatmap</h3>
                <div className="space-y-2">
                  {hourlyActivity.map(({ hour, additions, verifications, total }) => {
                    const maxActivity = Math.max(...hourlyActivity.map(h => h.total));
                    const intensity = maxActivity > 0 ? (total / maxActivity) * 100 : 0;
                    return (
                      <div key={hour} className="flex items-center gap-3">
                        <span className="text-sm font-medium w-12">{hour}:00</span>
                        <div className="flex-1 bg-muted rounded-full h-6 relative overflow-hidden">
                          <div 
                            className="absolute left-0 top-0 h-full bg-gradient-to-r from-[#1F56A3] to-[#FFC20E] rounded-full"
                            style={{ width: `${intensity}%` }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center text-xs font-medium">
                            {total > 0 && (
                              <span className={`${
                                intensity > 50 
                                  ? 'text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]' 
                                  : 'text-gray-900 drop-shadow-[0_0_2px_rgba(255,255,255,0.8)]'
                              }`}>
                                {additions}+{verifications}V
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Daily Activity Summary */}
              <div className="bg-card border rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Daily Activity Summary</h3>
                <div className="space-y-3">
                  {dailyActivity.map(({ date, entries, verifications, logins }) => {
                    const dateObj = new Date(date);
                    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                    const maxTotal = Math.max(...dailyActivity.map(d => d.entries + d.verifications + d.logins));
                    const total = entries + verifications + logins;
                    const barWidth = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
                    
                    return (
                      <div key={date} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{dayName}, {dateObj.getDate()}</span>
                          <span className="text-muted-foreground">{total} activities</span>
                        </div>
                        <div className="flex gap-1 h-2">
                          <div 
                            className="bg-[#1F56A3] rounded-sm"
                            style={{ width: `${total > 0 ? (entries / total) * barWidth : 0}%` }}
                            title={`Entries: ${entries}`}
                          />
                          <div 
                            className="bg-[#FFC20E] rounded-sm"
                            style={{ width: `${total > 0 ? (verifications / total) * barWidth : 0}%` }}
                            title={`Verifications: ${verifications}`}
                          />
                          <div 
                            className="bg-[#192B42] rounded-sm"
                            style={{ width: `${total > 0 ? (logins / total) * barWidth : 0}%` }}
                            title={`Logins: ${logins}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-[#1F56A3] rounded-sm" />
                    <span>Entries</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-[#FFC20E] rounded-sm" />
                    <span>Verifications</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-[#192B42] rounded-sm" />
                    <span>Logins</span>
                  </div>
                </div>
              </div>
            </div>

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
                  className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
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
              </>
            )}
          </div>
        </main>
      </DashboardLayout>
    </>
  );
}
