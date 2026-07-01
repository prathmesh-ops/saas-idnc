"use client";

import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Shield, LogOut, Menu, Users, FileText, Activity, TrendingUp, BarChart3, LineChart as LineChartIcon, PieChart, ArrowUp, ArrowDown, Clock, CheckCircle2, XCircle, AlertCircle, ArrowRight, Search, Calendar, RotateCcw, Database, Settings, UserPlus, UserMinus, Edit3, Trash2 } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../../BrandingContext";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDashboardStats, useAppDispatch } from "@/redux/hooks/useRedux";
import { fetchAdminStats } from "@/redux/actions/adminActions";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { useAdminPermissions } from "@/hooks/useAdminPermissions";

// Lazy load heavy chart components to improve initial load
const LineChart = dynamic(() => import("recharts").then(mod => ({ default: mod.LineChart })), { ssr: false });
const Line = dynamic(() => import("recharts").then(mod => ({ default: mod.Line })), { ssr: false });
const AreaChart = dynamic(() => import("recharts").then(mod => ({ default: mod.AreaChart })), { ssr: false });
const Area = dynamic(() => import("recharts").then(mod => ({ default: mod.Area })), { ssr: false });
const BarChart = dynamic(() => import("recharts").then(mod => ({ default: mod.BarChart })), { ssr: false });
const Bar = dynamic(() => import("recharts").then(mod => ({ default: mod.Bar })), { ssr: false });
const XAxis = dynamic(() => import("recharts").then(mod => ({ default: mod.XAxis })), { ssr: false });
const YAxis = dynamic(() => import("recharts").then(mod => ({ default: mod.YAxis })), { ssr: false });
const CartesianGrid = dynamic(() => import("recharts").then(mod => ({ default: mod.CartesianGrid })), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then(mod => ({ default: mod.Tooltip })), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then(mod => ({ default: mod.ResponsiveContainer })), { ssr: false });
const Legend = dynamic(() => import("recharts").then(mod => ({ default: mod.Legend })), { ssr: false });

interface RecentActivity {
  type: string;
  module: string;
  message: string;
  userName: string;
  timestamp: string;
  source: string;
}

// Helper function to get activity styling for table
const getActivityStyleForType = (type?: string) => {
  switch (type) {
    case "login":
      return {
        icon: CheckCircle2,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
    case "create":
    case "bulk_create":
      return {
        icon: CheckCircle2,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
    case "update":
    case "edit":
      return {
        icon: Edit3,
        bgColor: "bg-[#FFC20E]",
        iconColor: "text-white",
        badgeColor: "bg-amber-100 text-amber-800"
      };
    case "delete":
    case "remove":
      return {
        icon: Trash2,
        bgColor: "bg-[#BA2C2C]",
        iconColor: "text-white",
        badgeColor: "bg-red-100 text-red-800"
      };
    case "activate":
    case "enable":
      return {
        icon: CheckCircle2,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
    case "deactivate":
    case "disable":
      return {
        icon: AlertCircle,
        bgColor: "bg-[#FFC20E]",
        iconColor: "text-white",
        badgeColor: "bg-amber-100 text-amber-800"
      };
    case "upload":
      return {
        icon: Database,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
    case "settings":
      return {
        icon: Settings,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
    case "user_add":
      return {
        icon: UserPlus,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
    case "user_remove":
      return {
        icon: UserMinus,
        bgColor: "bg-[#BA2C2C]",
        iconColor: "text-white",
        badgeColor: "bg-red-100 text-red-800"
      };
    default:
      return {
        icon: Activity,
        bgColor: "bg-[#1F56A3]",
        iconColor: "text-white",
        badgeColor: "bg-blue-100 text-blue-800"
      };
  }
};

function AdminDashboardPage() {
  const router = useRouter();
  const { branding } = useBranding();
  const dispatch = useAppDispatch();
  const { canAccess, isOrgAdmin, isSubAdmin } = useAdminPermissions();

  // Use Redux state
  const {
    statistics,
    recentActivity,
    agentPerformance,
    dncTrendData,
    agentActivityData,
    loading,
    error
  } = useDashboardStats();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Defer permission check to allow initial paint and permissions to load
    const checkTimeout = setTimeout(() => {
      // Allow both org admin and subadmin to access dashboard without permission check
      // Other roles need explicit permission
      if (!isOrgAdmin && !isSubAdmin && !canAccess("dnc_dashboard", "view")) {
        router.replace("/dnc/admin/no-access");
      }
    }, 500); // Increased delay to allow permissions to load

    return () => clearTimeout(checkTimeout);
  }, [isOrgAdmin, isSubAdmin, canAccess, router]);

  // Issue #23: Add dashboard filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("7days");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Set initial date range to last 7 days and fetch stats
  useEffect(() => {
    // Set initial date range to last 7 days
    const today = new Date();
    const initialEndDate = today.toISOString().split('T')[0];
    const initialStartDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      .toISOString().split('T')[0];

    setStartDate(initialStartDate);
    setEndDate(initialEndDate);
    setDateRange("7days"); // Set initial date range to match

    // Defer stats fetch to allow initial paint
    const fetchTimeout = setTimeout(() => {
      const filters = {
        startDate: initialStartDate,
        endDate: initialEndDate,
        search: searchQuery
      };
      dispatch(fetchAdminStats(filters));
    }, 300); // Defer by 300ms to allow initial paint

    return () => clearTimeout(fetchTimeout);
  }, []); // Remove searchQuery dependency to avoid duplicate calls

  // Auto-refresh recent activity - remove console log


  // Process agent activity data for chart - memoize for performance
  const processedAgentActivityData = useMemo(() => {
    if (!agentActivityData) return [];

    // Handle different data structures
    if (Array.isArray(agentActivityData)) {
      return agentActivityData;
    }

    // If it's an object with weeks and datasets (new format)
    const activityData = agentActivityData as any;
    if (activityData.weeks && activityData.datasets) {
      // Sort datasets by agent name alphabetically and capitalize names
      const sortedDatasets = [...activityData.datasets].sort((a: any, b: any) =>
        a.label.localeCompare(b.label)
      ).map((dataset: any) => ({
        ...dataset,
        label: dataset.label?.charAt(0)?.toUpperCase() + dataset.label?.slice(1)?.toLowerCase()
      }));

      return activityData.weeks.map((week: any, index: number) => {
        const dataPoint: any = {
          week: week.label,
          startDate: week.startDate,
          endDate: week.endDate
        };

        sortedDatasets.forEach((dataset: any) => {
          dataPoint[dataset.label] = dataset.data[index];
        });

        return dataPoint;
      });
    }

    return [];
  }, [agentActivityData]);

  // Fetch stats when filters change (excluding initial load) - add debouncing
  useEffect(() => {
    // Only run if dates are already set (to avoid duplicate initial call)
    if (startDate && endDate) {
      const debounceTimer = setTimeout(() => {
        const filters = {
          startDate,
          endDate,
          search: searchQuery
        };
        dispatch(fetchAdminStats(filters));
      }, 500); // 500ms debounce

      return () => clearTimeout(debounceTimer);
    }
  }, [dispatch, startDate, endDate, searchQuery]);

  const handleDateRangeChange = (value: string) => {
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    let start = new Date();
    let end = today;

    switch (value) {
      case "7days":
        start.setDate(today.getDate() - 7);
        start.setHours(0, 0, 0, 0); // Start of 7th day ago
        break;
      case "30days":
        start.setDate(today.getDate() - 30);
        start.setHours(0, 0, 0, 0); // Start of 30th day ago
        break;
      case "90days":
        start.setDate(today.getDate() - 90);
        start.setHours(0, 0, 0, 0); // Start of 90th day ago
        break;
      case "custom":
        // For custom, don't set dates - let user pick
        setStartDate("");
        setEndDate("");
        setDateRange(value);
        return;
      default:
        return;
    }

    // Format dates as YYYY-MM-DD for API
    const formatDate = (date: Date) => {
      return date.toISOString().split('T')[0];
    };

    setStartDate(formatDate(start));
    setEndDate(formatDate(end));
    setDateRange(value);
  };

  const handleRefresh = useCallback(() => {
    const filters = {
      startDate,
      endDate,
      search: searchQuery
    };
    dispatch(fetchAdminStats());
  }, [startDate, endDate, searchQuery, dispatch]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setDateRange("7days");
    setStartDate("");
    setEndDate("");
  }, []);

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

  // Show loading state while fetching data
  if (loading || !statistics) {
    return <AdminPageLoader message="Loading dashboard..." />;
  }

  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-2">
                Admin Overview
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Manage agents, IDNC entries, and compliance for West USA
              </p>
            </div>

            {/* Issue #23: Dashboard Header Filters */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {/* Search */}
              {/* <div className="relative flex-shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary w-32 sm:w-40 md:w-48"
                />
              </div> */}

              {/* Date Range */}
              {/* <Select value={dateRange} onValueChange={handleDateRangeChange}>
                <SelectTrigger className="w-[180px] bg-white">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="90days">Last 90 Days</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select> */}

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                className="p-2 border rounded-lg hover:bg-muted transition-colors"
                title="Refresh Dashboard"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Custom Date Range (shown when custom is selected) */}
          {dateRange === "custom" && (
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2 sm:gap-3 mb-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      // Trigger API call if both dates are set
                      if (endDate) {
                        const filters = {
                          startDate: e.target.value,
                          endDate,
                          search: searchQuery
                        };
                        dispatch(fetchAdminStats(filters));
                      }
                    }}
                    className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary flex-1 sm:flex-none"
                  />
                </div>
                <span className="text-muted-foreground text-sm flex-shrink-0">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    // Trigger API call if both dates are set
                    if (startDate) {
                      const filters = {
                        startDate,
                        endDate: e.target.value,
                        search: searchQuery
                      };
                      dispatch(fetchAdminStats(filters));
                    }
                  }}
                  className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary flex-1 sm:flex-none"
                />
              </div>
              <button
                onClick={handleResetFilters}
                className="px-3 py-2 text-sm border rounded-lg hover:bg-muted transition-colors w-full sm:w-auto"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {/* Total Agents - Show if user can read agents */}
          {canAccess('dnc_agents', 'read') && (
            <div
              onClick={() => router.push('/dnc/admin/agents')}
              className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  router.push('/dnc/admin/agents');
                }
              }}
            >
              <StatCard
                title="Total Agents"
                value={statistics?.totalAgents.activeCount}
                icon={Users}
                gradient="from-[#1F56A3] to-[#192B42]"
                change={statistics?.totalAgents.percentChange > 0 ? `+${statistics?.totalAgents.percentChange}%` : `${statistics?.totalAgents.percentChange}%`}
                changePositive={statistics?.totalAgents.trend === 'up'}
                subtitle="Active users in system"
              />
            </div>
          )}

          {/* IDNC Entries - Show if user can view internal registry */}
          {canAccess('dnc_internal_registry', 'view') && (
            <div
              onClick={() => router.push('/dnc/admin/internal-dnc')}
              className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  router.push('/dnc/admin/internal-dnc');
                }
              }}
            >
              <StatCard
                title="IDNC Entries"
                value={statistics?.dncEntries.count}
                icon={FileText}
                gradient="from-[#1F56A3] to-[#192B42]"
                change={statistics?.dncEntries.percentChange > 0 ? `+${statistics?.dncEntries.percentChange}%` : `${statistics?.dncEntries.percentChange}%`}
                changePositive={statistics?.dncEntries.trend === 'up'}
                subtitle={`${statistics?.dncEntries.activeCount} ACTIVE • ${statistics?.dncEntries.count - statistics?.dncEntries.activeCount} INACTIVE`}
              />
            </div>
          )}

          {/* Today's Active Agents - Show if user can view activity */}
          {canAccess('dnc_activity', 'view') && (
            <div
              onClick={() => router.push('/dnc/admin/activity')}
              className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  router.push('/dnc/admin/activity');
                }
              }}
            >
              <StatCard
                title="Today's Active Agents"
                value={statistics?.activeToday.count}
                icon={Activity}
                gradient="from-[#FFC20E] to-[#1F56A3]"
                change={statistics?.activeToday.percentChange > 0 ? `+${statistics?.activeToday.percentChange}%` : `${statistics?.activeToday.percentChange}%`}
                changePositive={statistics?.activeToday.trend === 'up'}
                subtitle="Active agents"
              />
            </div>
          )}

          {/* Compliance Rate - Show if user can view dashboard analytics */}
          {canAccess('dnc_dashboard', 'view_analytics') && (
            <div
              className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  // Add navigation for compliance rate if needed
                }
              }}
            >
              <StatCard
                title="Compliance Rate"
                value={`${statistics?.complianceRate?.percentage || 0}%`}
                icon={Shield}
                gradient="from-[#BA2C2C] to-[#192B42]"
                subtitle="System compliance"
              />
            </div>
          )}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8">
          {/* DNC Registrations Trend - Show if user can view reports */}
          {canAccess('dnc_dashboard', 'view_reports') && (
            <div className="bg-card border rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <div className="p-2 bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20 rounded-lg sm:rounded-xl">
                  <LineChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#1F56A3]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground">IDNC Registrations</h3>
                  <p className="text-xs text-muted-foreground">Monthly trend analysis</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240} minHeight={200}>
                <AreaChart data={dncTrendData}>
                  <defs>
                    <linearGradient id="colorEntries" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1F56A3" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1F56A3" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorVerifications" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFC20E" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FFC20E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                  <YAxis className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area type="monotone" dataKey="entries" stroke="#1F56A3" strokeWidth={2} fillOpacity={1} fill="url(#colorEntries)" name="Total Registrations" />
                  <Area type="monotone" dataKey="active" stroke="#FFC20E" strokeWidth={2} fillOpacity={1} fill="url(#colorVerifications)" name="Active Numbers" />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#1F56A3]"></div>
                  <span className="text-xs text-muted-foreground">Total Registrations</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#FFC20E]"></div>
                  <span className="text-xs text-muted-foreground">Active Numbers</span>
                </div>
              </div>
            </div>
          )}

          {/* Agent Activity Trend - Show if user can view analytics */}
          {canAccess('dnc_dashboard', 'view_analytics') && (
            <div className="bg-card border rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <div className="p-2 bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20 rounded-lg sm:rounded-xl">
                  <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFC20E]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground">Top 5 Agent Performance</h3>
                  <p className="text-xs text-muted-foreground">Weekly entries added by top performers</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240} minHeight={200}>
                <BarChart data={processedAgentActivityData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="week" className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                  <YAxis className="text-xs" tick={{ fill: 'currentColor', className: 'fill-muted-foreground' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                    content={({ active, label, payload }) => {
                      if (active && payload && payload.length) {
                        const dataPoint = payload[0].payload;

                        return (
                          <div className="p-2 bg-white">
                            <p className="font-semibold text-foreground mb-2">{label}</p>
                            {dataPoint && dataPoint.startDate && dataPoint.endDate ? (
                              <p className="text-xs text-muted-foreground">
                                {new Date(dataPoint.startDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })} - {new Date(dataPoint.endDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground">No date range available</p>
                            )}
                            <div className="mt-2 space-y-1">
                              {payload.map((entry: any, index: number) => (
                                <p key={index} className="text-xs" style={{ color: entry.color }}>
                                  {entry.name}: {entry.value}
                                </p>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend />
                  {processedAgentActivityData?.length > 0 && Object.keys(processedAgentActivityData[0])
                    .filter(key => key !== 'week' && key !== 'startDate' && key !== 'endDate')
                    .map((agentKey, index) => {
                      const colors = ['#1F56A3', '#FFC20E', '#192B42', '#BA2C2C', '#7A7B7B'];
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
          )}
        </div>

        {/* Top Agent Performance - Show if user can read agents */}
        {canAccess('dnc_agents', 'read') && agentPerformance?.length > 0 && (
          <div className="mt-6 bg-card border rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20 rounded-xl">
                  <Users className="w-5 h-5 text-[#1F56A3]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Top Agent Performance</h3>
                  <p className="text-xs text-muted-foreground">Agents with most IDNC entries</p>
                </div>
              </div>
              <button
                onClick={() => router.push('/dnc/admin/agents')}
                className="text-xs text-primary hover:text-primary/80 font-medium transition-colors flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded px-2 py-1"
                tabIndex={0}
              >
                View All <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left p-2 sm:p-3 text-xs font-semibold text-muted-foreground">Agent</th>
                      <th className="text-center p-2 sm:p-3 text-xs font-semibold text-muted-foreground">Total Entries</th>
                      <th className="text-center p-2 sm:p-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">Active</th>
                      <th className="text-center p-2 sm:p-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">Removed</th>
                      <th className="text-left p-2 sm:p-3 text-xs font-semibold text-muted-foreground hidden lg:table-cell">Last Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agentPerformance?.slice(0, 5).map((agent: any, index: number) => (
                      <tr key={agent.agentId} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="p-2 sm:p-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">{agent.agentName?.charAt(0)?.toUpperCase() + agent.agentName?.slice(1)?.toLowerCase()}</p>
                            <p className="text-xs text-muted-foreground">{agent.email}</p>
                          </div>
                        </td>
                        <td className="p-2 sm:p-3 text-center">
                          <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-[#1F56A3]/10 dark:bg-[#1F56A3]/30 rounded-lg font-bold text-sm sm:text-base text-[#1F56A3] dark:text-[#1F56A3]">
                            {agent.totalEntries}
                          </span>
                        </td>


                        <td className="p-2 sm:p-3 text-center hidden sm:table-cell">
                          <span className="text-sm font-medium text-[#FFC20E] dark:text-[#FFC20E]">
                            {agent.activeEntries}
                          </span>
                        </td>
                        <td className="p-2 sm:p-3 text-center hidden md:table-cell">
                          <span className="text-sm font-medium text-[#BA2C2C] dark:text-[#BA2C2C]">
                            {agent.removedEntries}
                          </span>
                        </td>
                        <td className="p-2 sm:p-3 hidden lg:table-cell">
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
          </div>
        )}

        {/* Recent Activity */}
        {canAccess('dnc_activity', 'view') && (
          <div className="mt-8 bg-card border rounded-2xl shadow-lg overflow-hidden">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b bg-gradient-to-r from-muted/30 to-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-[#FFC20E]/20 to-[#BA2C2C]/20 rounded-xl">
                  <Clock className="w-5 h-5 text-[#FFC20E]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
                  <p className="text-xs text-muted-foreground">Live system activity feed</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => dispatch(fetchAdminStats())}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-primary/10 to-primary/5 text-primary hover:from-primary hover:to-primary hover:text-primary-foreground border border-primary/20 hover:border-primary transition-all duration-200 rounded-lg text-xs font-semibold shadow-sm hover:shadow-md"
                  disabled={loading}
                >
                  <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  onClick={() => router.push('/dnc/admin/activity')}
                  className="text-xs text-primary hover:text-primary/80 font-medium transition-colors cursor-pointer flex items-center gap-1 rounded px-2 py-1"
                  tabIndex={0}
                >
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="text-center py-8">
                  <LoadingSpinner size="md" message="Loading activity..." />
                </div>
              ) : recentActivity?.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                    <Activity className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No recent activity</p>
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
                        Activity
                      </th>
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Module
                      </th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Type
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivity?.map((activity: any, index: number) => {
                      const style = getActivityStyleForType(activity.type);
                      const IconComponent = style.icon;
                      const timestamp = new Date(activity.timestamp);

                      return (
                        <tr
                          key={index}
                          className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                        >
                          <td className="p-4">
                            <div className="space-y-1">
                              <div className="text-xs font-mono text-muted-foreground">
                                {formatTimestamp(activity.timestamp)}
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
                                  ? activity.userName
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)
                                  : "SY"}
                              </div>
                              <div>
                                <div className="font-semibold text-foreground">
                                  {activity.userName || "System"}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {activity.source || "System"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 ${style.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}
                              >
                                <IconComponent className={`w-4 h-4 ${style.iconColor}`} />
                              </div>
                              <div
                                className="text-sm text-foreground max-w-xs line-clamp-2"
                                title={activity.message}
                              >
                                {activity.message}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-sm text-muted-foreground uppercase">
                              {activity.module
                                ?.replace(/_/g, " ")
                                .replace(/\b\w/g, (char: string) => char.toUpperCase()) || "System"}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${style.badgeColor}`}
                            >
                              {activity.type || "unknown"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </>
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
    <div className="relative overflow-hidden bg-card border rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 group">
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300`}></div>

      {/* Decorative Circle */}
      <div className={`absolute -right-4 -top-4 sm:-right-6 sm:-top-6 w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500`}></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3 sm:mb-4">
          <div className={`p-2 sm:p-3 bg-gradient-to-br ${gradient} rounded-lg sm:rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          {/* {change && (
            <div className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-semibold ${
              changePositive 
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {changePositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
              {change}
            </div>
          )} */}
        </div>
        <div className="space-y-1">
          <h3 className="text-xs sm:text-sm font-medium text-muted-foreground">{title}</h3>
          <p className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground pt-1">{subtitle}</p>
          )}
        </div>
      </div>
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
          bgColor: "bg-[#1F56A3]",
          iconColor: "text-white"
        };
      case "create":
      case "bulk_create":
        return {
          icon: CheckCircle2,
          bgColor: "bg-[#1F56A3]",
          iconColor: "text-white"
        };
      case "update":
      case "edit":
        return {
          icon: Activity,
          bgColor: "bg-[#FFC20E]",
          iconColor: "text-white"
        };
      case "delete":
      case "remove":
        return {
          icon: XCircle,
          bgColor: "bg-[#BA2C2C]",
          iconColor: "text-white"
        };
      case "activate":
      case "enable":
        return {
          icon: CheckCircle2,
          bgColor: "bg-[#1F56A3]",
          iconColor: "text-white"
        };
      case "deactivate":
      case "disable":
        return {
          icon: AlertCircle,
          bgColor: "bg-[#FFC20E]",
          iconColor: "text-white"
        };
      default:
        return {
          icon: Activity,
          bgColor: "bg-[#1F56A3]",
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

// Memoize the component to prevent unnecessary re-renders
export default memo(AdminDashboardPage);
