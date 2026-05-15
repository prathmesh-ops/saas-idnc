"use client";

import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  LogOut,
  Menu,
  Activity,
  User,
  FileText,
  CheckCircle,
  Trash2,
  Edit,
  Download,
  Clock,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Users,
  X,
  Calendar,
  BarChart3,
  Filter,
  Search,
  AlertCircle,
  Zap,
  Database,
  Globe,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ArrowDown,
  Eye,
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import {
  GlobalFilter,
  GlobalFilterState,
} from "@/components/admin/global-filter";
import { formatDistanceToNow } from "date-fns";
import { useAppDispatch, useActivityLogsData } from "@/redux/hooks/useRedux";
import {
  fetchActivityLogs,
  exportActivityLogs,
} from "@/redux/actions/adminActions";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "react-toastify";
import { useAdminPermissions } from "@/hooks/useAdminPermissions";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Treemap,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { logout } from "@/store/actions/authActions";

interface ActivityLog {
  _id: string;
  organizationId: number;
  userId: number;
  userName: string;
  userEmail: string;
  userRole: string;
  activityType: string;
  module: string;
  targetType: string;
  targetId: string;
  description: string;
  status: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
  updatedAt: string;
  __v: number;
}

interface ActivityResponse {
  activities: ActivityLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalActivities: number;
    entriesAdded: number;
    entriesRemoved: number;
    verificationsDone: number;
    updates: number;
    logins: number;
    logouts: number;
    compliance: number;
    activeToday?: number;
  };
  peakHours: Array<{
    hour: string;
    count: number;
  }>;
  dailySummary: Array<{
    date: string;
    day: string;
    dayNum: number;
    count: number;
    entriesAdded?: number;
    verificationsDone?: number;
    logins?: number;
  }>;
}

const COLORS = ["#1F56A3", "#FFC20E", "#10B981", "#8B5CF6", "#F59E0B"];

// StatCard component from dashboard - exact copy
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
    <div className="relative overflow-hidden bg-card border rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 group">
      {/* Gradient Background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300`}
      ></div>

      {/* Decorative Circle */}
      <div
        className={`absolute -right-4 -top-4 sm:-right-6 sm:-top-6 w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500`}
      ></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3 sm:mb-4">
          <div
            className={`p-2 sm:p-3 bg-gradient-to-br ${gradient} rounded-lg sm:rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}
          >
            <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          {/* {change && (
            <div
              className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-semibold ${
                changePositive
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              }`}
            >
              {changePositive ? (
                <ArrowUp className="w-3 h-3" />
              ) : (
                <ArrowDown className="w-3 h-3" />
              )}
              {change}
            </div>
          )} */}
        </div>
        <div className="space-y-1">
          <h3 className="text-xs sm:text-sm font-medium text-muted-foreground">
            {title}
          </h3>
          <p className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground pt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ActivityLogsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const dispatch = useAppDispatch();
  const { canAccess, isOrgAdmin,isSubAdmin } = useAdminPermissions();
  const {
    activityLogs,
    loading,
    error,
    pagination,
    exportLoading,
    summary,
    peakHours,
    dailySummary,
  } = useActivityLogsData();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false); // Set to false to enable Redux functionality
  const [pageLimit, setPageLimit] = useState(10);
  const [selectedActivity, setSelectedActivity] = useState<ActivityLog | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Collapsible Filters state
  const [filtersCollapsed, setFiltersCollapsed] = useState(true);

  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    search: "",
    startDate: "",
    endDate: "",
    activityType: "", // This will be for activity types (create, update, delete, etc.)
  });

  useEffect(() => {
    if (isOrgAdmin) return;

    // If filter permissions are removed, also clear any previously applied hidden filters
    const next: GlobalFilterState = { ...globalFilters };

    if (!canAccess("dnc_activity", "filter_by_date")) {
      next.startDate = "";
      next.endDate = "";
    }

    if (!canAccess("dnc_activity", "filter_by_user")) {
      next.agentFilter = "all";
    }

    const changed =
      next.startDate !== globalFilters.startDate ||
      next.endDate !== globalFilters.endDate ||
      next.agentFilter !== globalFilters.agentFilter;

    if (changed) {
      setGlobalFilters(next);
    }
  }, [isOrgAdmin, canAccess, globalFilters]);

  useEffect(() => {
    // Allow both org admin and subadmin to access activity page with proper permissions
    if (!isOrgAdmin && !isSubAdmin && !canAccess("dnc_activity", "view")) {
      router.replace("/dnc/admin/no-access");
    }
  }, [isOrgAdmin, isSubAdmin, canAccess, router]);

  // Handle page limit change
  const handlePageLimitChange = (newLimit: string) => {
    const limit = parseInt(newLimit);
    setPageLimit(limit);
    if (pagination) {
      dispatch(
        fetchActivityLogs({
          ...globalFilters,
          page: 1, // Reset to first page when changing limit
          limit,
        })
      );
    }
  };

  // Fetch activity logs on component mount and when filters change
  useEffect(() => {
    const fetchLogs = () => {
      const filters = {
        search: globalFilters.search || undefined,
        startDate: globalFilters.startDate || undefined,
        endDate: globalFilters.endDate || undefined,
        agentFilter:
          globalFilters.agentFilter && globalFilters.agentFilter !== "all"
            ? globalFilters.agentFilter
            : undefined,
        statusFilter:
          globalFilters.statusFilter && globalFilters.statusFilter !== "all"
            ? globalFilters.statusFilter
            : undefined,
        activityType:
          globalFilters.activityType && globalFilters.activityType !== "all"
            ? globalFilters.activityType
            : undefined, // For activity types (create, update, delete, etc.)
        page: 1, // Always reset to page 1 when filters change
        limit: pageLimit,
      };

      dispatch(fetchActivityLogs(filters));
    };

    if (!showComingSoon) {
      fetchLogs();
    }
  }, [dispatch, globalFilters, pageLimit, showComingSoon]); // Remove pagination.page from dependencies

  const activityTypes = [
    { value: "all", label: "All Types" },
    { value: "login", label: "Login" },
    { value: "logout", label: "Logout" },
    { value: "create", label: "Create" },
    { value: "update", label: "Update" },
    // { value: "delete", label: "Delete" },
    { value: "verify", label: "Verify" },
    { value: "compliance", label: "Compliance" },
  ];

  // Remove client-side filtering - use API-filtered data directly
  const displayActivities = activityLogs;
  const availableAgents = useMemo(() => {
    const uniqueUsers = Array.from(
      new Set(displayActivities.map((a) => a.userName))
    );
    return uniqueUsers.map((user, index) => ({
      id: `user_${index}`,
      name: user,
    }));
  }, [displayActivities]);
  // Calculate summary statistics from API summary
  const summaryStats = useMemo(() => {
    if (!summary) {
      return {
        totalActivities: 0,
        entriesAdded: 0,
        entriesRemoved: 0,
        verificationsDone: 0,
        agentsLoggedInToday: 0,
      };
    }

    return {
      totalActivities: summary.totalActivities,
      entriesAdded: summary.entriesAdded,
      entriesRemoved: summary.entriesRemoved,
      verificationsDone: summary.verificationsDone,
      agentsLoggedInToday: summary.activeToday || 0,
    };
  }, [summary]);

  // Use peak hours data from API
  const hourlyActivity = useMemo(() => {
    if (!peakHours || peakHours.length === 0) {
      return Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        count: 0,
        additions: 0,
        verifications: 0,
        total: 0,
      }));
    }

    return peakHours.map((item) => ({
      hour: parseInt(item.hour.split(":")[0]),
      count: item.count,
      additions: Math.floor(item.count * 0.3), // Estimate
      verifications: Math.floor(item.count * 0.2), // Estimate
      total: item.count,
    }));
  }, [peakHours]);

  // Use daily summary data from API
  const dailyActivity = useMemo(() => {
    if (!dailySummary || dailySummary.length === 0) {
      return Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return {
          date: date.toISOString().split('T')[0],
          day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
          entries: 0,
          verifications: 0,
          logins: 0,
          logouts: 0,
          updates: 0,
          deletes: 0,
          compliance: 0,
          total: 0,
        };
      });
    }

    const mappedData = dailySummary.map((item) => ({
      date: item.date,
      day: item.day,
      entries: item.entriesAdded || 0,
      verifications: item.verificationsDone || 0,
      logins: item.logins || 0,
      logouts: item.logouts || 0,
      updates: item.updates || 0,
      deletes: item.deletes || 0,
      compliance: item.compliance || 0,
      total: item.count || 0,
    }));

    return mappedData;
  }, [dailySummary]);

  // Create radar chart data for 3D-style visualization
  const radarData = useMemo(() => {
    if (!summary) return [];

    return [
      { activity: "Logins", value: summary.logins || 0, fullMark: Math.max(summary.logins || 0, 100) },
      { activity: "Entries Added", value: summary.entriesAdded || 0, fullMark: Math.max(summary.entriesAdded || 0, 100) },
      { activity: "Updates", value: summary.updates || 0, fullMark: Math.max(summary.updates || 0, 100) },
      { activity: "Verifications", value: summary.verificationsDone || 0, fullMark: Math.max(summary.verificationsDone || 0, 100) },
      { activity: "Compliance", value: summary.compliance || 0, fullMark: Math.max(summary.compliance || 0, 100) },
      { activity: "Logouts", value: summary.logouts || 0, fullMark: Math.max(summary.logouts || 0, 100) },
    ].filter((item) => item.value > 0);
  }, [summary]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "create":
      case "AGENT_CREATED":
        return FileText;
      case "update":
        return Edit;
      case "delete":
        return Trash2;
      case "verify":
        return CheckCircle;
      case "compliance":
      case "compliance_accepted":
        return Shield;
      case "login":
      case "logout":
        return User;
      default:
        return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "create":
      case "AGENT_CREATED":
        return "text-[#1F56A3] bg-[#1F56A3]/10";
      case "update":
        return "text-[#FFC20E] bg-[#FFC20E]/10";
      case "delete":
        return "text-[#BA2C2C] bg-[#BA2C2C]/10";
      case "verify":
        return "text-[#10B981] bg-[#10B981]/10";
      case "compliance":
      case "compliance_accepted":
        return "text-[#FFC20E] bg-[#FFC20E]/10";
      case "login":
      case "logout":
        return "text-[#7A7B7B] bg-[#7A7B7B]/10";
      default:
        return "text-[#7A7B7B] bg-[#7A7B7B]/10";
    }
  };

  const handleExport = () => {
    if (!isOrgAdmin && !isSubAdmin && !canAccess("dnc_activity", "export")) {
      toast.error("You don't have permission to export activity logs");
      return;
    }

    const filters = {
      search: globalFilters.search || undefined,
      dateRange: globalFilters.dateRange || undefined,
      agentFilter:
        globalFilters.agentFilter !== "all"
          ? globalFilters.agentFilter
          : undefined,
      statusFilter:
        globalFilters.statusFilter !== "all"
          ? globalFilters.statusFilter
          : undefined,
      activityType:
        globalFilters.activityType !== "all"
          ? globalFilters.activityType
          : undefined,
    };

    dispatch(exportActivityLogs(filters));
  };

  const handleViewDetails = (activity: ActivityLog) => {
    setSelectedActivity(activity);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedActivity(null);
  };

  return (
    <>
      <DashboardLayout
        title="Activity Logs"
        subtitle="Monitor system activity"
        sidebar={<AdminSidebar activeView="activity" />}
      >
        <main className="flex-1 overflow-y-auto">
          <div className=" space-y-6">
            {/* Collapsible Global Filter */}
            <div className="bg-card border rounded-2xl shadow-sm">
              {/* Filter Header */}
              <button
                onClick={() => setFiltersCollapsed(!filtersCollapsed)}
                className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-muted/50 transition-colors rounded-t-2xl focus:outline-none"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                    <Filter className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-foreground">Filters & Search</h3>
                    <p className="text-xs text-muted-foreground">
                      {Object.entries(globalFilters).filter(([key, value]) => value && value !== "all").length > 0
                        ? `${Object.entries(globalFilters).filter(([key, value]) => value && value !== "all").length} filters active`
                        : "No filters applied"
                      }
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {Object.entries(globalFilters).filter(([key, value]) => value && value !== "all").length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setGlobalFilters({ search: "", startDate: "", endDate: "", activityType: "" });
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md border border-border hover:bg-muted transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                  <div className="p-1 rounded-md hover:bg-muted transition-colors">
                    {filtersCollapsed ? (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </button>

              {/* Filter Content */}
              <div className={`transition-all duration-300 ease-in-out ${filtersCollapsed ? 'max-h-0 overflow-hidden' : 'max-h-[1000px] overflow-visible'
                }`}>
                <div className="px-4 sm:px-6 pb-4 sm:pb-6" tabIndex={-1}>
                  <GlobalFilter
                    filters={globalFilters}
                    onFiltersChange={setGlobalFilters}
                    showActivityTypeFilter={true}
                    showStatusFilter={false}
                    activityTypeOptions={activityTypes}
                    activityTypeFilterLabel="Activity Type"
                    autoFocus={false}
                    hideHeader={true}
                    showAgentFilter={isOrgAdmin || canAccess("dnc_activity", "filter_by_user")}
                    availableAgents={availableAgents}
                    showDateFilter={isOrgAdmin || canAccess("dnc_activity", "filter_by_date")}
                  />
                </div>
              </div>
              {/* Selected Filters Display */}
              {(globalFilters.search || globalFilters.startDate || globalFilters.endDate || globalFilters.activityType) && (
                <div className="bg-muted/30 border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-foreground">Active Filters</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {globalFilters.search && (
                      <div className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                        <Search className="w-3 h-3" />
                        Search: {globalFilters.search}
                        <button
                          onClick={() => setGlobalFilters({ ...globalFilters, search: "" })}
                          className="ml-1 hover:text-primary/80 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {globalFilters.startDate && (
                      <div className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/10 text-blue-600 rounded-full text-sm">
                        <Calendar className="w-3 h-3" />
                        Start: {globalFilters.startDate}
                        <button
                          onClick={() => setGlobalFilters({ ...globalFilters, startDate: "" })}
                          className="ml-1 hover:text-blue-500/80 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {globalFilters.endDate && (
                      <div className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/10 text-blue-600 rounded-full text-sm">
                        <Calendar className="w-3 h-3" />
                        End: {globalFilters.endDate}
                        <button
                          onClick={() => setGlobalFilters({ ...globalFilters, endDate: "" })}
                          className="ml-1 hover:text-blue-500/80 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {globalFilters.activityType && globalFilters.activityType !== "all" && (
                      <div className="inline-flex items-center gap-1 px-3 py-1 bg-green-500/10 text-green-600 rounded-full text-sm">
                        <Filter className="w-3 h-3" />
                        Type: {activityTypes.find(t => t.value === globalFilters.activityType)?.label || globalFilters.activityType}
                        <button
                          onClick={() => setGlobalFilters({ ...globalFilters, activityType: "" })}
                          className="ml-1 hover:text-green-500/80 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>


            <>
              {/* Summary Statistics - Using StatCard from dashboard with exact credentials */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                <StatCard
                  title="Total Activities"
                  value={summaryStats.totalActivities.toLocaleString()}
                  icon={Activity}
                  gradient="from-[#1F56A3] to-[#192B42]"
                  change="+12%"
                  changePositive={true}
                />
                <StatCard
                  title="Entries Added"
                  value={summaryStats.entriesAdded.toLocaleString()}
                  icon={FileText}
                  gradient="from-[#FFC20E] to-[#1F56A3]"
                  change="+8%"
                  changePositive={true}
                />
                <StatCard
                  title="Verifications Done"
                  value={summaryStats.verificationsDone.toLocaleString()}
                  icon={CheckCircle}
                  gradient="from-[#10B981] to-[#1F56A3]"
                  change="+15%"
                  changePositive={true}
                />
                <StatCard
                  title="Today's Active Agents"
                  value={summaryStats.agentsLoggedInToday.toLocaleString()}
                  icon={Users}
                  gradient="from-[#FFC20E] to-[#BA2C2C]"
                  change="+5%"
                  changePositive={true}
                />
              </div>

              {/* Enhanced Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Enhanced Peak Hours Chart */}
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-slate-800">
                      Peak Hours Activity
                    </h3>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={hourlyActivity}>
                      <defs>
                        <linearGradient
                          id="colorHours"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#3b82f6"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#3b82f6"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="hour"
                        stroke="#64748b"
                        tickFormatter={(value) => `${value}:00`}
                      />
                      <YAxis stroke="#64748b" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #e2e8f0",
                          borderRadius: "8px",
                        }}
                        formatter={(value) => [`${value} activities`, "Total"]}
                        labelFormatter={(label) => `${label}:00`}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#3b82f6"
                        fillOpacity={1}
                        fill="url(#colorHours)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Enhanced Daily Trends Chart */}
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-emerald-800">
                      Daily Trends
                    </h3>
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={dailyActivity}>
                      <defs>
                        <linearGradient
                          id="colorLogins"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#1F56A3"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#1F56A3"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorEntries"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#FFC20E"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#FFC20E"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorVerifications"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#10B981"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#10B981"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                      <XAxis
                        dataKey="day"
                        stroke="#64748b"
                      />
                      <YAxis stroke="#64748b" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #d1fae5",
                          borderRadius: "8px",
                        }}
                        labelFormatter={(label) => label}
                      />
                      <Line
                        type="monotone"
                        dataKey="logins"
                        stroke="#1F56A3"
                        strokeWidth={2}
                        dot={{ fill: "#1F56A3", r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Logins"
                      />
                      <Line
                        type="monotone"
                        dataKey="entries"
                        stroke="#FFC20E"
                        strokeWidth={2}
                        dot={{ fill: "#FFC20E", r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Entries Added"
                      />
                      <Line
                        type="monotone"
                        dataKey="verifications"
                        stroke="#10B981"
                        strokeWidth={2}
                        dot={{ fill: "#10B981", r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Verifications"
                      />
                      <Line
                        type="monotone"
                        dataKey="logouts"
                        stroke="#EF4444"
                        strokeWidth={2}
                        dot={{ fill: "#EF4444", r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Logouts"
                      />
                      <Line
                        type="monotone"
                        dataKey="updates"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        dot={{ fill: "#8B5CF6", r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Updates"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-3 mt-4 text-xs text-emerald-700">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-[#1F56A3] rounded-full" />
                      <span>Logins</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-[#FFC20E] rounded-full" />
                      <span>Entries</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-[#10B981] rounded-full" />
                      <span>Verifications</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-[#EF4444] rounded-full" />
                      <span>Logouts</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-[#8B5CF6] rounded-full" />
                      <span>Updates</span>
                    </div>
                  </div>
                </div>

                {/* Enhanced Activity Distribution */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-purple-800">
                      Activity Distribution
                    </h3>
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <PieChart className="w-4 h-4 text-purple-600" />
                    </div>
                  </div>
                  {summary ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <defs>
                          <linearGradient
                            id="colorLogin"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#1F56A3"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#1F56A3"
                              stopOpacity={0.6}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorEntry"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#FFC20E"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#FFC20E"
                              stopOpacity={0.6}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorVerify"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#10B981"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#10B981"
                              stopOpacity={0.6}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorUpdate"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#8B5CF6"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#8B5CF6"
                              stopOpacity={0.6}
                            />
                          </linearGradient>
                        </defs>
                        <Pie
                          data={(() => {
                            const activityData: Array<{ name: string; value: number; color: string }> = [];
                            const labelMap: Record<string, string> = {
                              logins: "Logins",
                              logouts: "Logouts",
                              entriesAdded: "Entries Added",
                              entriesRemoved: "Entries Removed",
                              verificationsDone: "Verifications",
                              updates: "Updates",
                              compliance: "Compliance",
                            };
                            const colorMap: Record<string, string> = {
                              logins: "#1F56A3",
                              logouts: "#EF4444",
                              entriesAdded: "#FFC20E",
                              entriesRemoved: "#F97316",
                              verificationsDone: "#10B981",
                              updates: "#8B5CF6",
                              compliance: "#F59E0B",
                            };

                            // Dynamically build chart data from summary
                            Object.entries(summary).forEach(([key, value]) => {
                              if (typeof value === 'number' && value > 0 && colorMap[key]) {
                                activityData.push({
                                  name: labelMap[key] || key,
                                  value: value,
                                  color: colorMap[key],
                                });
                              }
                            });

                            return activityData.length > 0 ? activityData : [{
                              name: "No Activity",
                              value: 1,
                              color: "#D1D5DB",
                            }];
                          })()}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {(() => {
                            const activityData: Array<{ name: string; value: number; color: string }> = [];
                            const labelMap: Record<string, string> = {
                              logins: "Logins",
                              logouts: "Logouts",
                              entriesAdded: "Entries Added",
                              entriesRemoved: "Entries Removed",
                              verificationsDone: "Verifications",
                              updates: "Updates",
                              compliance: "Compliance",
                            };
                            const colorMap: Record<string, string> = {
                              logins: "#1F56A3",
                              logouts: "#EF4444",
                              entriesAdded: "#FFC20E",
                              entriesRemoved: "#F97316",
                              verificationsDone: "#10B981",
                              updates: "#8B5CF6",
                              compliance: "#F59E0B",
                            };

                            Object.entries(summary).forEach(([key, value]) => {
                              if (typeof value === 'number' && value > 0 && colorMap[key]) {
                                activityData.push({
                                  name: labelMap[key] || key,
                                  value: value,
                                  color: colorMap[key],
                                });
                              }
                            });

                            return activityData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ));
                          })()}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "rgba(255, 255, 255, 0.95)",
                            border: "1px solid #e9d5ff",
                            borderRadius: "8px",
                          }}
                          formatter={(value) => [`${value}`, "Count"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-purple-600">
                      No data available
                    </div>
                  )}
                  {summary && (
                    <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-purple-700">
                      {(() => {
                        const labelMap: Record<string, string> = {
                          logins: "Logins",
                          logouts: "Logouts",
                          entriesAdded: "Entries Added",
                          entriesRemoved: "Entries Removed",
                          verificationsDone: "Verifications",
                          updates: "Updates",
                          compliance: "Compliance",
                        };
                        const colorMap: Record<string, string> = {
                          logins: "#1F56A3",
                          logouts: "#EF4444",
                          entriesAdded: "#FFC20E",
                          entriesRemoved: "#F97316",
                          verificationsDone: "#10B981",
                          updates: "#8B5CF6",
                          compliance: "#F59E0B",
                        };

                        return Object.entries(summary)
                          .filter(([key, value]) => typeof value === 'number' && value > 0 && colorMap[key])
                          .map(([key, value]) => {
                            return (
                              <div key={key} className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colorMap[key] }} />
                                {labelMap[key] || key}: {value as number}
                              </div>
                            );
                          });
                      })()}
                    </div>
                  )}
                </div>
                {/* Advanced 3D-style Radar Chart */}
                <div className="bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 border border-indigo-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-indigo-800">
                      Activity Radar Analysis
                    </h3>
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <Database className="w-4 h-4 text-indigo-600" />
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={radarData}>
                      <defs>
                        <linearGradient
                          id="colorRadar"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6366f1"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6366f1"
                            stopOpacity={0.2}
                          />
                        </linearGradient>
                      </defs>
                      <PolarGrid stroke="#e0e7ff" />
                      <PolarAngleAxis dataKey="activity" stroke="#6366f1" />
                      <PolarRadiusAxis stroke="#6366f1" />
                      <Radar
                        name="Activity Level"
                        dataKey="value"
                        stroke="#6366f1"
                        fill="url(#colorRadar)"
                        strokeWidth={2}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #e0e7ff",
                          borderRadius: "8px",
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>



              {/* Activity Table */}
              <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b bg-gradient-to-r from-muted/30 to-muted/50">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">Activity Logs</h3>
                    <p className="text-xs text-muted-foreground">Audit trail for recent actions</p>
                  </div>

                  {(isOrgAdmin || canAccess("dnc_activity", "export")) && (
                    <button
                      type="button"
                      onClick={handleExport}
                      disabled={exportLoading}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white hover:opacity-90 transition-opacity disabled:opacity-60"
                    >
                      <Download className={`w-4 h-4 ${exportLoading ? "animate-pulse" : ""}`} />
                      {exportLoading ? "Exporting..." : "Export"}
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="p-16 text-center">
                      <LoadingSpinner
                        size="lg"
                        message="Loading activity logs..."
                      />
                    </div>
                  ) : error ? (
                    <div className="p-16 text-center">
                      <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Activity className="w-10 h-10 text-red-500" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        Unable to load activities
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                        {error}
                      </p>
                      <button
                        onClick={() => dispatch(fetchActivityLogs({}))}
                        className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : displayActivities.length === 0 ? (
                    <div className="p-16 text-center">
                      <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Activity className="w-10 h-10 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        No activities found
                      </h3>
                      <p className="text-sm text-muted-foreground mb-6">
                        Try adjusting your filters or check back later for new
                        activities.
                      </p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                          <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Time
                          </th>
                          <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            User
                          </th>
                          <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Email
                          </th>
                          <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Activity
                          </th>
                          <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Module
                          </th>
                          <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Status
                          </th>
                          <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Type
                          </th>
                          <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayActivities.map(
                          (activity: ActivityLog, index: number) => {
                            const colorStyles = getActivityColor(
                              activity.activityType
                            );
                            const Icon = getActivityIcon(activity.activityType);
                            const timestamp = new Date(activity.createdAt);

                            return (
                              <tr
                                key={activity._id}
                                className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                              >
                                <td className="p-4">
                                  <div className="space-y-1">
                                    <div className="text-xs font-mono text-muted-foreground">
                                      {timestamp.toLocaleTimeString("en-US", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        hour12: true,
                                      })}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(timestamp, {
                                        addSuffix: true,
                                      })}
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center font-semibold text-primary">
                                      {activity.userName
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")
                                        .toUpperCase()
                                        .slice(0, 2)}
                                    </div>
                                    <div>
                                      <div className="font-semibold text-foreground">
                                        {activity.userName}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {activity.userRole}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="text-sm text-muted-foreground">
                                    {activity.userEmail}
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`w-8 h-8 ${colorStyles} rounded-lg flex items-center justify-center flex-shrink-0`}
                                    >
                                      <Icon className="w-4 h-4" />
                                    </div>
                                    <div
                                      className="text-sm text-foreground max-w-xs line-clamp-2"
                                      title={activity.description}
                                    >
                                      {activity.description}
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <span className="text-sm text-muted-foreground uppercase">
                                    {activity.module}
                                  </span>
                                </td>
                                <td className="p-4 text-center">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 uppercase rounded-full text-xs font-bold shadow-sm ${activity.status?.toLowerCase() === "success"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                      }`}
                                  >
                                    {activity.status?.toUpperCase()}
                                  </span>
                                </td>
                                <td className="p-4 text-center">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 uppercase rounded-full text-xs font-bold shadow-sm ${colorStyles}`}
                                  >
                                    {activity.activityType.toUpperCase()}
                                  </span>
                                </td>
                                <td className="p-4 text-center">
                                  <button
                                    onClick={() => handleViewDetails(activity)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-medium transition-colors"
                                  >
                                    <Eye className="w-3 h-3" />
                                    View Details
                                  </button>
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Agent Management Style Pagination */}
                {!loading &&
                  !error &&
                  pagination &&
                  pagination.totalPages > 1 && (
                    <div className="p-5 border-t bg-gradient-to-r from-muted/30 to-muted/50">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="text-sm text-muted-foreground font-medium">
                            Page{" "}
                            <span className="text-foreground font-semibold">
                              {pagination.page}
                            </span>{" "}
                            of{" "}
                            <span className="text-foreground font-semibold">
                              {pagination.totalPages}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground font-medium">
                              Show
                            </span>
                            <Select
                              value={pageLimit.toString()}
                              onValueChange={handlePageLimitChange}
                            >
                              <SelectTrigger className="w-20 h-8 text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="20">20</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                                <SelectItem value="100">100</SelectItem>
                              </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground font-medium">
                              per page
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              dispatch(
                                fetchActivityLogs({
                                  ...globalFilters,
                                  page: 1,
                                  limit: pageLimit,
                                })
                              );
                            }}
                            disabled={pagination.page === 1}
                            className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                          >
                            First
                          </button>
                          <button
                            onClick={() => {
                              dispatch(
                                fetchActivityLogs({
                                  ...globalFilters,
                                  page: Math.max(1, pagination.page - 1),
                                  limit: pageLimit,
                                })
                              );
                            }}
                            disabled={pagination.page === 1}
                            className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            Previous
                          </button>

                          {/* Page numbers */}
                          <div className="hidden sm:flex items-center gap-1">
                            {Array.from(
                              { length: Math.min(5, pagination.totalPages) },
                              (_, i) => {
                                let pageNum;
                                if (pagination.totalPages <= 5) {
                                  pageNum = i + 1;
                                } else if (pagination.page <= 3) {
                                  pageNum = i + 1;
                                } else if (
                                  pagination.page >=
                                  pagination.totalPages - 2
                                ) {
                                  pageNum = pagination.totalPages - 4 + i;
                                } else {
                                  pageNum = pagination.page - 2 + i;
                                }
                                return (
                                  <button
                                    key={pageNum}
                                    onClick={() => {
                                      dispatch(
                                        fetchActivityLogs({
                                          ...globalFilters,
                                          page: pageNum,
                                          limit: pageLimit,
                                        })
                                      );
                                    }}
                                    className={`w-10 h-10 rounded-lg font-semibold transition-all ${pagination.page === pageNum
                                      ? "bg-primary text-primary-foreground shadow-md"
                                      : "hover:bg-muted border"
                                      }`}
                                  >
                                    {pageNum}
                                  </button>
                                );
                              }
                            )}
                          </div>

                          <button
                            onClick={() => {
                              dispatch(
                                fetchActivityLogs({
                                  ...globalFilters,
                                  page: Math.min(
                                    pagination.totalPages,
                                    pagination.page + 1
                                  ),
                                  limit: pageLimit,
                                })
                              );
                            }}
                            disabled={pagination.page === pagination.totalPages}
                            className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            Next
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              dispatch(
                                fetchActivityLogs({
                                  ...globalFilters,
                                  page: pagination.totalPages,
                                  limit: pageLimit,
                                })
                              );
                            }}
                            disabled={pagination.page === pagination.totalPages}
                            className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                          >
                            Last
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            </>
          </div>
        </main>
      </DashboardLayout>

      {/* Activity Details Modal */}
      {showDetailsModal && selectedActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 backdrop-blur-md"
            onClick={handleCloseModal}
          />
          <div className="relative bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/50 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300 slide-in-from-bottom-4">
            {/* Decorative Background Elements */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-50" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-xl" />

            {/* Modal Header */}
            <div className="relative p-8 border-b border-slate-200/50 bg-gradient-to-r from-primary/8 via-primary/5 to-transparent">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`relative w-12 h-12 ${getActivityColor(selectedActivity.activityType)} rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-200`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl" />
                    {React.createElement(getActivityIcon(selectedActivity.activityType), { className: "w-6 h-6 relative z-10" })}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                      Activity Details
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold capitalize">
                        {selectedActivity.activityType}
                      </span>
                      <span className="text-slate-500 text-sm">•</span>
                      <span className="text-slate-600 text-sm uppercase">
                        {selectedActivity.module
                          ?.replace(/_/g, " ")
                          .replace(/\b\w/g, (char) => char.toUpperCase())}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="p-3 hover:bg-slate-200/50 rounded-xl transition-all duration-200 group"
                >
                  <X className="w-5 h-5 text-slate-500 group-hover:text-slate-700 transition-colors" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="relative p-8 space-y-8 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* User Information Card */}
              <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">User Information</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</label>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary">
                          {selectedActivity.userName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900">{selectedActivity.userName}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</label>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <div className="w-8 h-8 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-xs">✉</span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 truncate">{selectedActivity.userEmail}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</label>
                    <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <span className="text-sm font-medium text-purple-700 capitalize">{selectedActivity.userRole}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">User ID</label>
                    <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <span className="text-sm font-mono text-slate-700">{selectedActivity.userId}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Details Card */}
              <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center">
                    <Activity className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Activity Details</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Activity Type</label>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      {React.createElement(getActivityIcon(selectedActivity.activityType), { className: "w-4 h-4 text-primary flex-shrink-0" })}
                      <span className="text-sm font-medium text-primary capitalize">{selectedActivity.activityType}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Module</label>
                    <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <span className="text-sm font-medium text-slate-700 capitalize">{selectedActivity.module}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Type</label>
                    <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <span className="text-sm font-medium text-blue-700 capitalize">{selectedActivity.targetType}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target ID</label>
                    <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <span className="text-sm font-mono text-slate-700">{selectedActivity.targetId}</span>
                    </div>
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</label>
                    <div className="p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <p className="text-sm text-slate-700 leading-relaxed">{selectedActivity.description}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status & Timing Card */}
              <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Status & Timing</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</label>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <div className={`w-2 h-2 rounded-full animate-pulse flex-shrink-0 ${selectedActivity.status === "success"
                        ? "bg-emerald-500"
                        : "bg-red-500"
                        }`} />
                      <span className={`px-3 py-1 rounded-lg border text-sm font-medium capitalize ${selectedActivity.status === "success"
                        ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                        : "text-red-700 bg-red-50 border-red-200"
                        }`}>
                        {selectedActivity.status}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Organization ID</label>
                    <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <span className="text-sm font-medium text-indigo-700">{selectedActivity.organizationId}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Created At</label>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <Calendar className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="text-sm font-medium text-blue-700">
                        {new Date(selectedActivity.createdAt).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</label>
                    <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <Clock className="w-4 h-4 text-slate-600 flex-shrink-0" />
                      <span className="text-sm font-medium text-slate-700">
                        {new Date(selectedActivity.updatedAt).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Technical Details Card */}
              <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
                    <Database className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">Technical Details</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Activity ID</label>
                    <div className="p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <p className="text-xs font-mono text-slate-600 break-all">{selectedActivity._id}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">IP Address</label>
                    <div className="p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                      <p className="text-sm font-medium text-slate-700">{selectedActivity.ipAddress || "Not available"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="relative p-6 border-t border-slate-200/50 bg-gradient-to-r from-slate-50/50 to-transparent">
              <div className="flex justify-end">
                <button
                  onClick={handleCloseModal}
                  className="px-6 py-3 bg-gradient-to-r from-slate-100 to-slate-50 hover:from-slate-200 hover:to-slate-100 text-slate-700 rounded-xl font-medium transition-all duration-200 hover:shadow-md border border-slate-200/50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(ActivityLogsPage);
