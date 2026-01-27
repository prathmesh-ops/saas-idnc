"use client";

import React, { useState, useEffect } from "react";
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
import api from "@/services/api";
import { StatCard } from "@/components/admin/stat-card";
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

  const { hasPermission, permissions } = usePermissions();

  // Check if user has any permissions at all
  useEffect(() => {
    const checkPermissions = () => {
      // Don't check if permissions are still loading
      if (Object.keys(permissions).length === 0) {
        return;
      }
      
      const hasAnyPermission = Object.values(permissions).some(
        module => Object.values(module).some(perm => perm === true)
      );
      
      if (!hasAnyPermission) {
        router.push('/dnc/agent/no-access');
      }
    };
    
    checkPermissions();
  }, [permissions, router]);

  useEffect(() => {
    // checkTermsAcceptance();
    fetchDashboardData();

    // Get user name from local storage
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        const name = user.first_name || user.agent_name || user.name || "Agent";
        setUserName(name);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, [currentPage]); // Remove dateFilter dependency

  // Reset current page when search query changes
  useEffect(() => {
    if (searchQuery !== "") {
      setCurrentPage(1);
    }
  }, [searchQuery]);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchDashboardData();
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
    fetchDashboardData();
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const checkTermsAcceptance = async () => {
    try {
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

  const fetchDashboardData = async () => {
    setLoading(true);
    setStatsLoading(true);
    setActivitiesLoading(true);
    setComplianceLoading(true);

    try {
      // Fetch dashboard summary
      const summaryResponse = await api.get(`/dnc/agent/dashboard/summary`);
      if (summaryResponse.data) {
        setStats(summaryResponse.data);
      }
      setStatsLoading(false);

      // Fetch recent activities
      const activitiesResponse = await api.get(
        `/dnc/agent/recent-activity?page=${currentPage}&limit=10${
          searchQuery ? `&search=${searchQuery}` : ""
        }`
      );
      if (activitiesResponse.data) {
        setRecentActivities(activitiesResponse.data.activities || []);
        if (activitiesResponse.data.pagination) {
          setTotalPages(activitiesResponse.data.pagination.totalPages || 1);
        }
      }
      setActivitiesLoading(false);

      // Fetch compliance banner
      // const complianceResponse = await api.get(`/dnc/agent/compliance-banner`);
      // if (complianceResponse.data) {
      //   setComplianceBanner(complianceResponse.data);
      // }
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
      subtitle="Track your performance and compliance"
      activeView="dashboard"
    >
      <div className="bg-gradient-to-br from-[#F8FAFC] to-white min-h-[100vh-100px] p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
        {/* Compliance Reminder Banner */}
        {!complianceLoading && complianceBanner && (
          <div
            className={`rounded-xl p-4 sm:p-6 border shadow-md ${
              complianceBanner.pendingCompliance
                ? "bg-[#BA2C2C]/10 border-[#BA2C2C]/30"
                : "bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 border-[#1F56A3]/30"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div
                className={`p-2 rounded-xl ${
                  complianceBanner.pendingCompliance
                    ? "bg-[#BA2C2C]/20"
                    : "bg-[#1F56A3]/20"
                }`}
              >
                <Info
                  className={`h-5 w-5 ${
                    complianceBanner.pendingCompliance
                      ? "text-[#BA2C2C]"
                      : "text-[#1F56A3]"
                  }`}
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-foreground mb-2">
                  {complianceBanner.header}
                </h3>
                {complianceBanner.pendingCompliance &&
                  complianceBanner.warningMessage && (
                    <div className="bg-red-100 border border-red-200 rounded-lg p-3 mb-3">
                      <p className="text-sm text-red-800 font-medium">
                        {complianceBanner.warningMessage}
                      </p>
                    </div>
                  )}
                <ul className="space-y-2 mb-4">
                  {complianceBanner.highlights.map((highlight, index) => (
                    <li
                      key={index}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <ChevronRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      {highlight}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => router.push(complianceBanner.learnMoreUrl)}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Eye className="h-4 w-4" />
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Summary Cards */}
        {statsLoading ? (
          <StatsSkeleton />
        ) : (
          <div className={summaryCardsGridClass}>
            {canSummaryTotalEntriesAdded && (
              <div
                onClick={() => handleCardClick("entries")}
                className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                title="Total phone numbers added to Internal DNC by the agent"
              >
                <div className="relative overflow-hidden bg-gradient-to-br from-[#1F56A3]/10 to-white border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  {/* Decorative gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#1F56A3]/5 to-[#192B42]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                        <Plus className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-[#192B42] mb-1">
                      {stats.totalEntriesAdded.toLocaleString()}
                    </h3>
                    <p className="text-sm font-medium text-[#1F56A3]">
                      Total Entries Added
                    </p>
                    <p className="text-xs text-[#7A7B7B] mt-2">vs last period</p>
                  </div>
                </div>
              </div>
            )}

            {canSummaryNumbersVerified && (
              <div
                onClick={() => handleCardClick("verify")}
                className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                title="Total numbers verified (Internal + National DNC)"
              >
                <div className="relative overflow-hidden bg-gradient-to-br from-[#FFC20E]/10 to-white border border-[#FFC20E]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  {/* Decorative gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FFC20E]/5 to-[#1F56A3]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                        <Search className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-[#192B42] mb-1">
                      {stats.numbersVerified.toLocaleString()}
                    </h3>
                    <p className="text-sm font-medium text-[#FFC20E]">
                      Numbers Verified
                    </p>
                    <p className="text-xs text-[#7A7B7B] mt-2">vs last period</p>
                  </div>
                </div>
              </div>
            )}
            {canSummaryRecentVerifications && (
              <div
                onClick={() => handleCardClick("recent")}
                className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                title="Count of verification actions performed in last 24 hours"
              >
                <div className="relative overflow-hidden bg-gradient-to-br from-[#7A7B7B]/10 to-white border border-[#7A7B7B]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  {/* Decorative gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#7A7B7B]/5 to-[#1F56A3]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-gradient-to-br from-[#7A7B7B] to-[#1F56A3] rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-[#192B42] mb-1">
                      {stats.recentVerifications.toLocaleString()}
                    </h3>
                    <p className="text-sm font-medium text-[#7A7B7B]">
                      Recent Verifications
                    </p>
                    <p className="text-xs text-[#7A7B7B] mt-2">Last 24 hours</p>
                  </div>
                </div>
              </div>
            )}

            {canSummaryActiveEntries && (
              <div
                onClick={() => handleCardClick("active")}
                className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                title="Count of all active records added by agent"
              >
                <div className="relative overflow-hidden bg-gradient-to-br from-[#1F56A3]/10 to-white border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                  {/* Decorative gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#1F56A3]/5 to-[#FFC20E]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#FFC20E] rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                        <CheckCircle className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-[#192B42] mb-1">
                      {stats.totalActiveEntries.toLocaleString()}
                    </h3>
                    <p className="text-sm font-medium text-[#1F56A3]">
                      Active IDNC Entries
                    </p>
                    <p className="text-xs text-[#7A7B7B] mt-2">
                      Currently active
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {/* Quick Actions Panel */}
        {(canQuickVerify || canQuickAdd || canQuickBulkUpload || canQuickMyEntries) && (
          <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-[#FFC20E]/10 to-[#1F56A3]/10 rounded-xl shadow-md">
                <Zap className="w-6 h-6 text-[#FFC20E]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#192B42]">
                  Quick Actions
                </h3>
                <p className="text-sm text-[#7A7B7B]">
                  Common tasks and shortcuts
                </p>
              </div>
            </div>

          <div className={quickActionsGridClass}>
            {canQuickVerify && (
              <Button
                onClick={() => handleQuickAction("verify")}
                className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#FFC20E]/10 to-white hover:from-white hover:to-white border border-[#FFC20E]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                variant="outline"
              >
                <div className="p-3 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                  <Search className="h-5 w-5 text-white" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#FFC20E] transition-colors">
                    Verify Number
                  </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#FFC20E]/80 mt-1">
                    Check against DNC registries
                  </p>
                </div>
                  <ChevronRight className="h-4 w-4 text-[#FFC20E] opacity-0 group-hover:opacity-100 transition-all duration-300" />
              </Button>
            )}
            {canQuickAdd && (
              <Button
                onClick={() => handleQuickAction("add")}
                className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#1F56A3]/10 to-white hover:from-white hover:to-white border border-[#1F56A3]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                variant="outline"
              >
                <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                  <Plus className="h-5 w-5 text-white" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#1F56A3] transition-colors">
                    Add to IDNC
                  </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#1F56A3]/80 mt-1">
                    Add new IDNC entry
                  </p>
                </div>
                  <ChevronRight className="h-4 w-4 text-[#1F56A3] opacity-0 group-hover:opacity-100 transition-all duration-300" />
              </Button>
            )}
            {canQuickBulkUpload && (
              <Button
                onClick={() => handleQuickAction("bulk")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#BA2C2C]/10 to-white hover:from-white hover:to-white border border-[#BA2C2C]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                variant="outline"
              >
                  <div className="p-3 bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                  <Upload className="h-5 w-5 text-white" />
                </div>
                <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#BA2C2C] transition-colors">
                    Bulk Upload
                  </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#BA2C2C]/80 mt-1">
                      Upload CSV file
                  </p>
                </div>
                  <ChevronRight className="h-4 w-4 text-[#BA2C2C] opacity-0 group-hover:opacity-100 transition-all duration-300" />
              </Button>
            )}
            {canQuickMyEntries && (
              <Button
                onClick={() => handleQuickAction("entries")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#7A7B7B]/10 to-white hover:from-white hover:to-white border border-[#7A7B7B]/30 rounded-xl shadow-md hover:shadow-none duration-300 group"
                variant="outline"
              >
                  <div className="p-3 bg-gradient-to-br from-[#7A7B7B] to-[#1F56A3] rounded-xl shadow-sm group-hover:scale-110 duration-300">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#1F56A3]">
                    My Entries
                  </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#1F56A3]/80 mt-1">
                      View all entries
                  </p>
                </div>
                  <ChevronRight className="h-4 w-4 text-[#7A7B7B] opacity-0 group-hover:opacity-100 duration-300" />
              </Button>
            )}
          </div>

          {/* Additional Info */}
        </div>
        )}
        {/* Enhanced Recent Activities Section - Full Width Modern Design */}
        
          <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
            {/* Enhanced Header */}
            <div className="bg-gradient-to-r from-[#1F56A3]/5 to-[#192B42]/5 border-b border-[#1F56A3]/20 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20 rounded-2xl shadow-md relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1F56A3]/5 to-[#192B42]/5 rounded-xl animate-pulse"></div>
                    <Activity className="w-6 h-6 text-[#1F56A3] relative z-10" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-[#192B42] to-[#1F56A3] bg-clip-text text-transparent">
                      Recent Activities
                    </h3>
                    <p className="text-sm text-[#7A7B7B] mt-1">
                      Your latest actions and their results
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#1F56A3]">
                      {recentActivities.length}
                    </p>
                    <p className="text-xs text-[#7A7B7B]">Total Activities</p>
                  </div>
                  <div className="w-px h-12 bg-gradient-to-b from-[#1F56A3]/20 to-transparent"></div>
                </div>
              </div>
            </div>

            <div className="p-6">
              {activitiesLoading ? (
                <ActivitiesSkeleton />
              ) : recentActivities.length === 0 ? (
                <div className="text-center py-16">
                  <div className="p-4 bg-gradient-to-br from-[#F8FAFC] to-white rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-inner border border-[#1F56A3]/20">
                    <Activity className="h-12 w-12 text-[#7A7B7B]/50" />
                  </div>
                  <h4 className="text-xl font-bold text-[#192B42] mb-3">
                    No recent activity yet
                  </h4>
                  <p className="text-sm text-[#7A7B7B] max-w-md mx-auto mb-8">
                    Start by verifying numbers or adding entries to see your
                    activity here.
                  </p>
                  <div className="flex gap-4 justify-center">
                    {hasPermission("dnc_verification", "verify") && (
                      <Button
                        onClick={() => handleQuickAction("verify")}
                        className="gap-3 !px-6 h-18 !py-3 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        <div className="p-2 bg-white/20 rounded-lg">
                          <Search className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold">Verify Number</p>
                          <p className="text-xs opacity-90">
                            Check against DNC registries
                          </p>
                        </div>
                      </Button>
                    )}
                    {hasPermission("dnc_entries", "create") && (
                      <Button
                        onClick={() => handleQuickAction("add")}
                        variant="outline"
                        className="gap-3 !px-6 h-18 !py-3 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        <div className="p-2 bg-white/10 rounded-lg">
                          <Plus className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold">Add New Entry</p>
                          <p className="text-xs opacity-90">
                            Create new IDNC entry
                          </p>
                        </div>
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Enhanced Activity Cards */}
                  {recentActivities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className="group relative bg-gradient-to-r from-white to-[#F8FAFC] border border-[#1F56A3]/10 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 hover:border-[#1F56A3]/25 cursor-pointer overflow-hidden"
                      onClick={() => {
                        console.log("Activity clicked:", activity.id);
                      }}
                    >
                      {/* Activity Header */}
                      <div className="p-5 border-b border-[#1F56A3]/8 bg-gradient-to-r from-[#F8FAFC]/30 to-transparent">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl ${
                                activity.activityType === "add"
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
                                <h4 className="font-bold text-[#192B42] capitalize">
                                  {activity.activityType === "add"
                                    ? "Entry Added"
                                    : activity.activityType === "verify"
                                    ? "Number Verified"
                                    : activity.activityType}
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
                              <p className="font-semibold capitalize">
                                {activity.status}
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
      </div>
    </AgentLayout>
  );
}
