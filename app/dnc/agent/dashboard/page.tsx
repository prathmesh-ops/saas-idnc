"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  LogOut,
  Menu,
  Activity,
  Users,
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
  Phone,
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
  Plus,
  Upload,
  Info,
  XCircle,
} from "lucide-react";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-toastify";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";
import { needsPasswordReset } from "@/hooks/usePasswordResetGuard";
import api from "@/services/api";
import StatCard from "@/components/admin/stat-card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { usePermissions } from "@/contexts/PermissionContext";
interface DashboardStats {
  totalEntriesAdded: number;
  numbersVerified: number;
  flaggedNumbers: number;
  recentVerifications: number;
  totalActiveEntries: number;
  entriesChangePercent: number;
  verifiedChangePercent: number;
  flaggedChangePercent: number;
  recentChangePercent: number;
  activeChangePercent: number;
}

interface RecentActivity {
  id: string;
  timestamp: string;
  activityType: "add" | "verify" | "remove";
  consumerName: string;
  phoneNumber: string;
  status: "success" | "failed";
  summary: string;
}

interface ComplianceBanner {
  header: string;
  highlights: string[];
  learnMoreUrl: string;
  pendingCompliance: boolean;
  warningMessage?: string;
}

interface DNCStats {
  total_entries: number;
  active_entries: number;
  total_agents: number;
  compliance_rate: number;
}

export default function AgentDashboard() {
  // Enforce compliance check - redirect if pending compliances
  useComplianceGuard();

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState<boolean | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalEntriesAdded: 0,
    numbersVerified: 0,
    flaggedNumbers: 0,
    recentVerifications: 0,
    totalActiveEntries: 0,
    entriesChangePercent: 0,
    verifiedChangePercent: 0,
    flaggedChangePercent: 0,
    recentChangePercent: 0,
    activeChangePercent: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(
    []
  );
  const [complianceBanner, setComplianceBanner] =
    useState<ComplianceBanner | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [userName, setUserName] = useState<string>("Agent");

  const { hasPermission, permissions, loading: permissionsLoading } = usePermissions();

  const canViewDashboard = hasPermission("dnc_dashboard", "view");
  const canViewAnalytics = hasPermission("dnc_dashboard", "view_analytics");

  const canViewActivity =
    hasPermission("dnc_activity", "view") ||
    hasPermission("dnc_activity", "view_own_activity");

  // Check if user has any permissions at all
  // Stable refs so fetchDashboardData always reads current values without being in deps
  const canViewDashboardRef = useRef(canViewDashboard);
  const canViewAnalyticsRef = useRef(canViewAnalytics);
  const canViewActivityRef = useRef(canViewActivity);
  const currentPageRef = useRef(currentPage);
  const searchQueryRef = useRef(searchQuery);
  useEffect(() => { canViewDashboardRef.current = canViewDashboard; }, [canViewDashboard]);
  useEffect(() => { canViewAnalyticsRef.current = canViewAnalytics; }, [canViewAnalytics]);
  useEffect(() => { canViewActivityRef.current = canViewActivity; }, [canViewActivity]);
  useEffect(() => { currentPageRef.current = currentPage; }, [currentPage]);
  useEffect(() => { searchQueryRef.current = searchQuery; }, [searchQuery]);

  // Access check — runs once permissions are ready
  useEffect(() => {
    // Defer permission check to allow initial paint
    const checkTimeout = setTimeout(() => {
      if (permissionsLoading) return;
      const hasAnyPermission = Object.values(permissions || {}).some((modulePerms: any) =>
        Object.values(modulePerms || {}).some((perm) => perm === true)
      );
      if (!hasAnyPermission || !canViewDashboard) {
        router.replace("/dnc/agent/no-access");
      }
    }, 100); // Small delay to allow initial paint

    return () => clearTimeout(checkTimeout);
  }, [permissionsLoading, router, permissions, canViewDashboard]);

  const fetchDashboardData = useCallback(async () => {
    if (!canViewDashboardRef.current) return;
    setLoading(true);
    setStatsLoading(canViewAnalyticsRef.current);
    setActivitiesLoading(canViewActivityRef.current);
    setComplianceLoading(true);

    try {
      const fetches: Promise<any>[] = [];

      if (canViewAnalyticsRef.current) {
        fetches.push(api.get(`/dnc/agent/dashboard/summary`));
      } else {
        fetches.push(Promise.resolve(null));
      }

      if (canViewActivityRef.current) {
        fetches.push(
          api.get(`/dnc/agent/recent-activity?page=${currentPageRef.current}&limit=10${
            searchQueryRef.current ? `&search=${searchQueryRef.current}` : ""
          }`)
        );
      } else {
        fetches.push(Promise.resolve(null));
      }

      const [summaryRes, activitiesRes] = await Promise.all(fetches);

      if (summaryRes?.data) {
        setStats(summaryRes.data);
      }
      setStatsLoading(false);

      if (activitiesRes?.data) {
        setRecentActivities(activitiesRes.data.activities || []);
        setTotalPages(activitiesRes.data.pagination?.totalPages || 1);
      } else {
        setRecentActivities([]);
        setTotalPages(1);
      }
      setActivitiesLoading(false);
      setComplianceLoading(false);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      toast.error("Failed to load dashboard data");
      setStatsLoading(false);
      setActivitiesLoading(false);
      setComplianceLoading(false);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount once permissions ready, and on pagination/search changes
  useEffect(() => {
    if (permissionsLoading) return;
    if (!canViewDashboard) return;

    // Defer data fetch to allow initial paint
    const fetchTimeout = setTimeout(() => {
      fetchDashboardData();

      const userData = localStorage.getItem("user");
      if (userData) {
        try {
          const user = JSON.parse(userData);
          setUserName(user.first_name || user.agent_name || user.name || "Agent");
        } catch {}
      }
    }, 300); // Defer by 300ms to allow initial paint

    return () => clearTimeout(fetchTimeout);
  }, [permissionsLoading, canViewDashboard, currentPage, searchQuery, fetchDashboardData]);

  const handleSearch = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
    setCurrentPage(1);
  }, []);

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const checkTermsAcceptance = async () => {
    try {
      if (needsPasswordReset()) {
        router.replace("/dnc/change-password");
        return;
      }

      // Check if terms were accepted in this session
      const sessionAccepted = sessionStorage.getItem("user_accepted_all_terms");

      if (sessionAccepted === "true") {
        setTermsAccepted(true);
        return;
      }

      // TODO: Call API to check if agent has accepted terms
      // const response = await api.get("/agent/terms-acceptance/status");
      // if (!response.data.accepted) {
      //   router.push("/dnc/agent/terms-acceptance");
      // } else {
      //   setTermsAccepted(true);
      // }

      // For now, always redirect to terms acceptance on first load
      const hasAcceptedTerms =
        sessionStorage.getItem("user_accepted_all_terms") === "true";
      if (!hasAcceptedTerms) {
        router.push("/dnc/agent/terms-acceptance");
      } else {
        setTermsAccepted(true);
      }
    } catch (error) {
      console.error("Error checking terms acceptance:", error);
      // On error, allow access but log the issue
      setTermsAccepted(true);
    }
  };


  const handleCardClick = (cardType: string) => {
    switch (cardType) {
      case "entries":
        router.push("/dnc/agent/my-entries");
        break;
      case "verify":
        router.push("/dnc/agent/verify");
        break;
      case "add":
        router.push("/dnc/agent/add-entry");
        break;
      case "upload":
        router.push("/dnc/agent/add-entry?mode=bulk");
        break;
      default:
        break;
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "verify":
        router.push("/dnc/agent/verify");
        break;
      case "add":
        router.push("/dnc/agent/add-entry");
        break;
      case "bulk":
        router.push("/dnc/agent/add-entry?mode=bulk");
        break;
      case "entries":
        router.push("/dnc/agent/my-entries");
        break;
      default:
        break;
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "add":
        return FileText;
      case "verify":
        return CheckCircle;
      case "remove":
        return Trash2;
      default:
        return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "add":
        return "text-[#1F56A3] bg-[#1F56A3]/10";
      case "verify":
        return "text-[#1F56A3] bg-[#1F56A3]/10";
      case "remove":
        return "text-[#BA2C2C] bg-[#BA2C2C]/10";
      default:
        return "text-[#7A7B7B] bg-[#7A7B7B]/10";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-[#1F56A3]" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-[#BA2C2C]" />;
      default:
        return <Clock className="h-4 w-4 text-[#FFC20E]" />;
    }
  };

  const canQuickVerify = hasPermission("dnc_verification", "verify");
  const canQuickAdd = hasPermission("dnc_entries", "create");
  const canQuickBulkUpload = hasPermission("dnc_entries", "bulk_import");
  const canQuickMyEntries = hasPermission("dnc_entries", "view_own_only");

  const canSummaryTotalEntriesAdded = hasPermission("dnc_entries", "create");
  const canSummaryNumbersVerified =
    hasPermission("dnc_verification", "view_verification_history") ||
    hasPermission("dnc_verification", "view_own_only");
  const canSummaryRecentVerifications = canSummaryNumbersVerified;
  const canSummaryActiveEntries = hasPermission("dnc_entries", "view_own_only");

  const summaryCardsCount = [
    canSummaryTotalEntriesAdded,
    canSummaryNumbersVerified,
    canSummaryRecentVerifications,
    canSummaryActiveEntries,
  ].filter(Boolean).length;

  const summaryCardsGridClass =
    summaryCardsCount >= 4
      ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6"
      : summaryCardsCount === 3
        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6"
        : summaryCardsCount === 2
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 lg:gap-6"
          : "grid grid-cols-1 gap-4 lg:gap-6";

  const quickActionsCount = [
    canQuickVerify,
    canQuickAdd,
    canQuickBulkUpload,
    canQuickMyEntries,
  ].filter(Boolean).length;

  const quickActionsGridClass =
    quickActionsCount >= 4
      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      : quickActionsCount === 3
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        : quickActionsCount === 2
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4"
          : "grid grid-cols-1 gap-4";

  const hasAnySummaryCardPermission = canViewAnalytics && summaryCardsCount > 0;
  const hasAnyQuickAction = quickActionsCount > 0;

  const StatsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6">
      {[...Array(5)].map((_, index) => (
        <div
          key={index}
          className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-6 animate-pulse"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-gray-200 dark:bg-gray-700 rounded-xl w-12 h-12"></div>
            <div className="bg-gray-200 dark:bg-gray-700 rounded-full w-8 h-6"></div>
          </div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-lg mb-2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-3/4"></div>
        </div>
      ))}
    </div>
  );

  const ActivitiesSkeleton = () => (
    <div className="space-y-3">
      {[...Array(5)].map((_, index) => (
        <div
          key={index}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 animate-pulse"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg mb-2 w-3/4"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/2"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <AgentLayout
        title="Dashboard"
        subtitle="Loading your dashboard..."
        activeView="dashboard"
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" message="Loading your dashboard..." />
        </div>
      </AgentLayout>
    );
  }

  return (
    <AgentLayout
      title="Dashboard"
      subtitle="Welcome back! Here's your activity overview"
      activeView="dashboard"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Compliance Reminder Banner */}
        {!complianceLoading && complianceBanner && (
          <div
            className={`rounded-xl p-4 sm:p-6 border shadow-md ${complianceBanner.pendingCompliance
              ? "bg-[#BA2C2C]/10 border-[#BA2C2C]/30"
              : "bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 border-[#1F56A3]/30"
              }`}
          >
            {/* ... */}
          </div>
        )}

        {/* Stats Section */}
        {canViewAnalytics && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Summary
              </h2>
            </div>

            {statsLoading ? (
              <StatsSkeleton />
            ) : !hasAnySummaryCardPermission ? (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No Summary Access
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  You don't have permission to view summary statistics.
                </p>
              </div>
            ) : (
              <div className={summaryCardsGridClass}>
                {canSummaryTotalEntriesAdded && (
                  <StatCard
                    title="Total Entries Added"
                    value={stats.totalEntriesAdded}
                    icon={FileText}
                    gradient="from-[#1F56A3] to-[#192B42]"
                    subtitle="Entries created by you"
                    trend={{ value: stats.entriesChangePercent, isPositive: stats.entriesChangePercent >= 0 }}
                  />
                )}
                {canSummaryNumbersVerified && (
                  <StatCard
                    title="Numbers Verified"
                    value={stats.numbersVerified}
                    icon={CheckCircle}
                    gradient="from-[#FFC20E] to-[#1F56A3]"
                    subtitle="Verification checks"
                    trend={{ value: stats.verifiedChangePercent, isPositive: stats.verifiedChangePercent >= 0 }}
                  />
                )}
                {canSummaryRecentVerifications && (
                  <StatCard
                    title="Recent Verifications"
                    value={stats.recentVerifications}
                    icon={Activity}
                    gradient="from-[#1F56A3] to-[#FFC20E]"
                    subtitle="Last 24 hours"
                    trend={{ value: stats.recentChangePercent, isPositive: stats.recentChangePercent >= 0 }}
                  />
                )}
                {canSummaryActiveEntries && (
                  <StatCard
                    title="Active Entries"
                    value={stats.totalActiveEntries}
                    icon={Database}
                    gradient="from-[#192B42] to-[#1F56A3]"
                    subtitle="Currently active"
                    trend={{ value: stats.activeChangePercent, isPositive: stats.activeChangePercent >= 0 }}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Quick Actions Panel */}
        {hasAnyQuickAction && (
          <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            {/* ... */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-md">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#192B42]">Quick Actions</h3>
                  <p className="text-sm text-[#7A7B7B]">Shortcuts based on your access</p>
                </div>
              </div>
            </div>

            <div className={quickActionsGridClass}>
              {canQuickVerify && (
                <Button
                  onClick={() => handleQuickAction("verify")}
                  className="group h-auto w-full justify-start gap-3 !px-5 !py-4 bg-white hover:bg-[#F8FAFC] text-[#192B42] border border-[#1F56A3]/15 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:text-[#1F56A3]"
                  variant="outline"
                >
                  <div className="p-2.5 bg-[#1F56A3]/10 rounded-xl border border-[#1F56A3]/15 group-hover:bg-[#1F56A3]/15 transition-colors">
                    <Search className="h-5 w-5 text-[#1F56A3]" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Verify Number</p>
                    <p className="text-xs text-[#7A7B7B]">Check against IDNC registries</p>
                  </div>
                </Button>
              )}

              {canQuickAdd && (
                <Button
                  onClick={() => handleQuickAction("add")}
                  className="group h-auto w-full justify-start gap-3 !px-5 !py-4 bg-white hover:bg-[#F8FAFC] text-[#192B42] border border-[#1F56A3]/15 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:text-[#1F56A3]"
                  variant="outline"
                >
                  <div className="p-2.5 bg-[#192B42]/10 rounded-xl border border-[#192B42]/15 group-hover:bg-[#192B42]/15 transition-colors">
                    <Plus className="h-5 w-5 text-[#192B42]" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Add Entry</p>
                    <p className="text-xs text-[#7A7B7B]">Create a new IDNC entry</p>
                  </div>
                </Button>
              )}

              {canQuickBulkUpload && (
                <Button
                  onClick={() => handleQuickAction("bulk")}
                  className="group h-auto w-full justify-start gap-3 !px-5 !py-4 bg-white hover:bg-[#F8FAFC] text-[#192B42] border border-[#1F56A3]/15 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:text-[#1F56A3]"
                  variant="outline"
                >
                  <div className="p-2.5 bg-[#FFC20E]/20 rounded-xl border border-[#FFC20E]/30 group-hover:bg-[#FFC20E]/25 transition-colors">
                    <Upload className="h-5 w-5 text-[#192B42]" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Bulk Upload</p>
                    <p className="text-xs text-[#7A7B7B]">Import entries in one go</p>
                  </div>
                </Button>
              )}

              {canQuickMyEntries && (
                <Button
                  onClick={() => handleQuickAction("entries")}
                  className="group h-auto w-full justify-start gap-3 !px-5 !py-4 bg-white hover:bg-[#F8FAFC] text-[#192B42] border border-[#1F56A3]/15 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:text-[#1F56A3]"
                  variant="outline"
                >
                  <div className="p-2.5 bg-[#1F56A3]/10 rounded-xl border border-[#1F56A3]/15 group-hover:bg-[#1F56A3]/15 transition-colors">
                    <FileText className="h-5 w-5 text-[#1F56A3]" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">My Entries</p>
                    <p className="text-xs text-[#7A7B7B]">View entries you can access</p>
                  </div>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {canViewActivity && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
            </div>
            <div className="p-6">
              {activitiesLoading ? (
                <ActivitiesSkeleton />
              ) : recentActivities.length === 0 ? (
                <div className="text-center py-16">
                  <div className="p-4 bg-gradient-to-br from-[#F8FAFC] to-white rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-inner border border-[#1F56A3]/20">
                    <Activity className="w-12 h-12 text-[#1F56A3]/40" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No Recent Activity
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mx-auto">
                    Your recent activities will appear here once you start using the system.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Enhanced Activity Cards */}
                  {recentActivities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className="group relative bg-gradient-to-r from-white to-[#F8FAFC] border border-[#1F56A3]/10 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 hover:border-[#1F56A3]/25 cursor-pointer overflow-hidden"
                      onClick={() => {
                      }}
                    >
                      {/* Activity Header */}
                      <div className="p-5 border-b border-[#1F56A3]/8 bg-gradient-to-r from-[#F8FAFC]/30 to-transparent">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl ${activity.activityType === "add"
                                ? "bg-gradient-to-br from-[#1F56A3] to-[#192B42] !text-white"
                                : activity.activityType === "verify"
                                  ? "bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] !text-white"
                                  : "bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] !text-white"
                                }`}
                            >
                              {React.createElement(
                                getActivityIcon(activity.activityType),
                                { className: "w-6 h-6 text-white" }
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-bold text-[#192B42] uppercase">
                                  {activity.activityType === "add"
                                    ? "ENTRY ADDED"
                                    : activity.activityType === "verify"
                                      ? "NUMBER VERIFIED"
                                      : activity.activityType.toUpperCase()}
                                </h4>
                                {index === 0 && (
                                  <div className="px-2 py-1 bg-[#FFC20E]/20 text-[#FFC20E] text-xs font-semibold rounded-full border border-[#FFC20E]/30">
                                    Latest
                                  </div>
                                )}
                              </div>
                              <p className="text-sm text-[#7A7B7B]">
                                {new Date(activity.timestamp).toLocaleString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                  }
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Activity Content */}
                      <div className="p-5">
                        <div className="flex flex-row gap-6">
                          {/* Phone Number */}
                          <div className="flex items-center gap-3 flex-1">
                            <div
                              className={`w-8 h-8 ${getActivityColor(
                                activity.activityType
                              )} rounded-lg flex items-center justify-center flex-shrink-0`}
                            >
                              <Phone className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs text-[#7A7B7B] uppercase tracking-wider">
                                Phone Number
                              </p>
                              <p className="font-semibold text-[#192B42]">
                                {activity.phoneNumber}
                              </p>
                            </div>
                          </div>

                          {/* Consumer Info */}
                          <div className="flex items-center gap-3 flex-1">
                            <div
                              className={`w-8 h-8 ${getActivityColor(
                                activity.activityType
                              )} rounded-lg flex items-center justify-center flex-shrink-0`}
                            >
                              <User className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs text-[#7A7B7B] uppercase tracking-wider">
                                Consumer Name
                              </p>
                              <p className="font-semibold text-[#192B42]">
                                {activity.consumerName}
                              </p>
                            </div>
                          </div>

                          {/* Status */}
                          <div className="flex items-center gap-3 flex-1">
                            <div
                              className={`w-8 h-8 ${getActivityColor(
                                activity.activityType
                              )} rounded-lg flex items-center justify-center flex-shrink-0`}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs text-[#7A7B7B] uppercase tracking-wider">
                                Status
                              </p>
                              <p className="font-semibold uppercase">
                                {activity.status.toUpperCase()}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Summary */}
                        <div className="mt-4">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 ${getActivityColor(
                                activity.activityType
                              )} rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5`}
                            >
                              {React.createElement(
                                getActivityIcon(activity.activityType),
                                { className: "w-4 h-4" }
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="text-xs text-[#7A7B7B] uppercase tracking-wider">
                                Summary
                              </p>
                              <p className="text-sm text-[#7A7B7B] mt-1 bg-gradient-to-r from-[#F8FAFC] to-white p-3 rounded-lg border border-[#1F56A3]/10">
                                {activity.summary}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Hover Effect Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-r from-[#1F56A3]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        </div>
    </AgentLayout>
  );
}
