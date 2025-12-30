"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Phone,
  Shield,
  Activity,
  TrendingUp,
  FileText,
  Search,
  Plus,
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  Clock,
  Filter,
  RotateCcw,
  ChevronRight,
  Info,
  Download,
  Eye,
  Zap,
  X,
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
  const [dateFilter, setDateFilter] = useState("7days");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [userName, setUserName] = useState<string>("Agent");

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
  }, [dateFilter, currentPage]);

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
      const summaryResponse = await api.get(
        `/dnc/agent/dashboard/summary?dateRange=${dateFilter}`
      );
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
        return <Plus className="h-4 w-4 text-[#1F56A3]" />;
      case "verify":
        return <Search className="h-4 w-4 text-[#1F56A3]" />;
      case "remove":
        return <XCircle className="h-4 w-4 text-[#BA2C2C]" />;
      default:
        return <Activity className="h-4 w-4 text-[#7A7B7B]" />;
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
      <div className="bg-gradient-to-br from-[#F8FAFC] to-white min-h-screen p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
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

        {/* Filters & Search */}
        <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 rounded-xl">
                <Filter className="w-5 h-5 text-[#1F56A3]" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-[#192B42]">
                  Filters
                </h3>
                <p className="text-xs text-[#7A7B7B]">Filter dashboard data</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDateFilter("7days");
                setSearchQuery("");
              }}
              className="text-[#7A7B7B] hover:text-[#1F56A3] hover:bg-[#1F56A3]/10 transition-all"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Date Range Filter */}
            <div className="col-span-2">
              <label className="text-xs font-semibold text-[#1F56A3] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Calendar className="w-3.5 h-3.5 text-[#1F56A3]" />
                Date Range
              </label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-full border-[#1F56A3]/30 hover:border-[#1F56A3]/50 focus:ring-[#1F56A3] focus:border-[#1F56A3] bg-white transition-all">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="90days">Last 90 Days</SelectItem>
                  {/* <SelectItem value="custom">Custom Range</SelectItem> */}
                </SelectContent>
              </Select>
            </div>

            {/* Search */}
            <div className="col-span-2">
              <label className="text-xs font-semibold text-[#1F56A3] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Search className="w-3.5 h-3.5 text-[#1F56A3]" />
                Search Activities
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7B7B]" />
                <input
                  type="text"
                  placeholder="Search by name or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  className="w-full pl-10 pr-20 h-[36px] py-2 border border-[#1F56A3]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F56A3] bg-white hover:border-[#1F56A3]/50 transition-all"
                />
                <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className="p-1.5 text-[#7A7B7B] hover:text-[#BA2C2C] hover:bg-[#BA2C2C]/10 rounded transition-all"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {searchQuery && (
                    <button
                      onClick={handleSearch}
                      className="px-3 py-1.5 bg-[#1F56A3] text-white rounded-full hover:bg-[#1F56A3]/80 text-xs font-medium transition-all"
                      title="Search"
                    >
                      Search
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Export */}
            <div>
              <label className="text-xs font-semibold text-[#1F56A3] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Download className="w-3.5 h-3.5 text-[#1F56A3]" />
                Export
              </label>
              <Button
                onClick={() => toast.warn("This feature will be coming soon")}
                variant="outline"
                className="w-full gap-2 border-[#1F56A3]/30 text-[#1F56A3] hover:bg-[#1F56A3]/10 hover:text-blue-800 hover:border-[#1F56A3]/50"
              >
                <Download className="h-4 w-4" />
                Export Data
              </Button>
            </div>
          </div>
        </div>

        {/* Dashboard Summary Cards */}
        {statsLoading ? (
          <StatsSkeleton />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6">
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
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        stats.entriesChangePercent >= 0
                          ? "bg-[#1F56A3]/10 text-[#1F56A3]"
                          : "bg-[#BA2C2C]/10 text-[#BA2C2C]"
                      }`}
                    >
                      {stats.entriesChangePercent >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingUp className="w-3 h-3 rotate-180" />
                      )}
                      {Math.abs(stats.entriesChangePercent)}%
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
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        stats.verifiedChangePercent >= 0
                          ? "bg-[#FFC20E]/10 text-[#FFC20E]"
                          : "bg-[#BA2C2C]/10 text-[#BA2C2C]"
                      }`}
                    >
                      {stats.verifiedChangePercent >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingUp className="w-3 h-3 rotate-180" />
                      )}
                      {Math.abs(stats.verifiedChangePercent)}%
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

            <div
              onClick={() => handleCardClick("flagged")}
              className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
              title="Count of numbers found in any DNC registry"
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-[#BA2C2C]/10 to-white border border-[#BA2C2C]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                {/* Decorative gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#BA2C2C]/5 to-[#1F56A3]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        stats.flaggedChangePercent >= 0
                          ? "bg-[#BA2C2C]/10 text-[#BA2C2C]"
                          : "bg-[#1F56A3]/10 text-[#1F56A3]"
                      }`}
                    >
                      {stats.flaggedChangePercent >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingUp className="w-3 h-3 rotate-180" />
                      )}
                      {Math.abs(stats.flaggedChangePercent)}%
                    </div>
                  </div>
                  <h3 className="text-2xl lg:text-3xl font-bold text-[#192B42] mb-1">
                    {stats.totalEntriesAdded.toLocaleString()}
                  </h3>
                  <p className="text-sm font-medium text-[#BA2C2C]">
                    Flagged Numbers
                  </p>
                  <p className="text-xs text-[#7A7B7B] mt-2">
                    IDNC registry matches
                  </p>
                </div>
              </div>
            </div>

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
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        stats.recentChangePercent >= 0
                          ? "bg-[#7A7B7B]/10 text-[#7A7B7B]"
                          : "bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300"
                      }`}
                    >
                      {stats.recentChangePercent >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingUp className="w-3 h-3 rotate-180" />
                      )}
                      {Math.abs(stats.recentChangePercent)}%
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
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        stats.activeChangePercent >= 0
                          ? "bg-[#1F56A3]/10 text-[#1F56A3]"
                          : "bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300"
                      }`}
                    >
                      {stats.activeChangePercent >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingUp className="w-3 h-3 rotate-180" />
                      )}
                      {Math.abs(stats.activeChangePercent)}%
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
          </div>
        )}

        {/* Recent Activities Section and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activities Section */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 rounded-xl shadow-md relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1F56A3]/5 to-[#192B42]/5 rounded-xl animate-pulse"></div>
                    <Activity className="w-6 h-6 text-[#1F56A3] relative z-10" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#192B42]">
                      Recent Activities
                    </h3>
                    <p className="text-sm text-[#7A7B7B]">
                      Your latest actions and their results
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-[#7A7B7B] bg-[#F8FAFC] px-3 py-1.5 rounded-full border border-[#1F56A3]/20">
                    {recentActivities.length} activities
                  </div>
                  {/* <Button
                    onClick={() => router.push("/dnc/agent/my-entries")}
                    variant="outline"
                    size="sm"
                    className="gap-2 border-[#1F56A3]/30 text-[#1F56A3] hover:bg-[#1F56A3]/10 hover:border-[#1F56A3]/50 transition-all duration-300"
                  >
                    <Eye className="h-4 w-4" />
                    View All
                  </Button> */}
                </div>
              </div>

              {activitiesLoading ? (
                <ActivitiesSkeleton />
              ) : recentActivities.length === 0 ? (
                <div className="text-center py-16">
                  <div className="p-4 bg-gradient-to-br from-[#F8FAFC] to-white rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center shadow-inner border border-[#1F56A3]/20">
                    <Activity className="h-10 w-10 text-[#7A7B7B]/50" />
                  </div>
                  <h4 className="text-lg font-semibold text-[#192B42] mb-2">
                    No recent activity yet
                  </h4>
                  <p className="text-sm text-[#7A7B7B] max-w-md mx-auto">
                    Start by verifying numbers or adding entries to see your
                    activity here.
                  </p>
                  <div className="flex gap-3 justify-center mt-6">
                    <Button
                      onClick={() => handleQuickAction("verify")}
                      size="sm"
                      className="gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white"
                    >
                      <Search className="h-4 w-4" />
                      Verify Number
                    </Button>
                    <Button
                      onClick={() => handleQuickAction("add")}
                      variant="outline"
                      size="sm"
                      className="gap-2 border-[#FFC20E]/30 text-[#FFC20E] hover:bg-[#FFC20E]/10 hover:border-[#FFC20E]/50"
                    >
                      <Plus className="h-4 w-4" />
                      Add Entry
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#1F56A3] via-[#1F56A3]/50 to-transparent"></div>

                  {recentActivities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className="relative flex items-start gap-6 pb-8 last:pb-0 group cursor-pointer"
                      onClick={() => {
                        console.log("Activity clicked:", activity.id);
                      }}
                    >
                      {/* Timeline Dot */}
                      <div className="relative z-10 flex-shrink-0">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center !text-white justify-center shadow-lg transition-all duration-300 group-hover:scale-110 ${
                            activity.activityType === "add"
                              ? "bg-gradient-to-br from-[#1F56A3] to-[#192B42] !text-white"
                              : activity.activityType === "verify"
                              ? "bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] !text-white"
                              : "bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] !text-white"
                          }`}
                        >
                          {getActivityIcon(activity.activityType)}
                        </div>
                        {index === 0 && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#FFC20E] rounded-full animate-pulse border-2 border-white"></div>
                        )}
                      </div>

                      {/* Activity Content */}
                      <div className="flex-1 min-w-0">
                        <div className="group relative bg-white border border-[#1F56A3]/10 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 hover:border-[#1F56A3]/25">
                          {/* Activity Header */}
                          <div className="px-5 py-4 border-b border-[#1F56A3]/8 bg-gradient-to-r from-[#F8FAFC]/30 to-transparent">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-sm font-semibold text-[#192B42] truncate group-hover:text-[#1F56A3] transition-colors">
                                    {activity.consumerName}
                                  </h3>
                                  <div
                                    className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${
                                      activity.status === "success"
                                        ? "bg-green-50/80 text-green-700 border-green-200"
                                        : "bg-red-50/80 text-red-700 border-red-200"
                                    }`}
                                  >
                                    <div
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        activity.status === "success"
                                          ? "bg-green-500"
                                          : "bg-red-500"
                                      }`}
                                    ></div>
                                    {activity.status === "success"
                                      ? "Success"
                                      : "Failed"}
                                  </div>
                                </div>

                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1.5 text-xs text-[#7A7B7B] bg-white px-2 py-1 rounded-md border border-[#1F56A3]/10">
                                    <Clock className="w-3 h-3 text-[#1F56A3]" />
                                    {formatDate(activity.timestamp)}
                                  </div>
                                  <div
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                                      activity.activityType === "add"
                                        ? "bg-[#1F56A3]/8 text-[#1F56A3] border-[#1F56A3]/15"
                                        : activity.activityType === "verify"
                                        ? "bg-[#FFC20E]/8 text-[#FFC20E] border-[#FFC20E]/15"
                                        : "bg-[#BA2C2C]/8 text-[#BA2C2C] border-[#BA2C2C]/15"
                                    }`}
                                  >
                                    <div
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        activity.activityType === "add"
                                          ? "bg-[#1F56A3]"
                                          : activity.activityType === "verify"
                                          ? "bg-[#FFC20E]"
                                          : "bg-[#BA2C2C]"
                                      }`}
                                    ></div>
                                    {activity.activityType
                                      .charAt(0)
                                      .toUpperCase() +
                                      activity.activityType.slice(1)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Activity Content */}
                          <div className="px-5 py-4 space-y-3">
                            {/* Phone Number */}
                            <div className="flex items-center gap-3 group/item">
                              <div className="flex-shrink-0">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1F56A3]/5 to-[#1F56A3]/10 flex items-center justify-center group-hover/item:scale-105 transition-transform">
                                  <Phone className="w-3.5 h-3.5 text-[#1F56A3]" />
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="bg-gradient-to-r from-white to-[#F8FAFC] px-3 py-2 rounded-lg border border-[#1F56A3]/10 group-hover/item:border-[#1F56A3]/20 transition-colors">
                                  <p className="text-sm font-mono text-[#192B42] font-medium">
                                    {activity.phoneNumber}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Summary */}
                            <div className="flex items-start gap-3 group/item">
                              <div className="flex-shrink-0 mt-0.5">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1F56A3]/5 to-[#1F56A3]/10 flex items-center justify-center group-hover/item:scale-105 transition-transform">
                                  <div className="w-2 h-2 rounded-full bg-[#1F56A3]"></div>
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="bg-gradient-to-r from-white via-[#F8FAFC] to-white p-3 rounded-lg border border-[#1F56A3]/10 group-hover/item:border-[#1F56A3]/20 transition-colors">
                                  <p className="text-sm text-[#7A7B7B] leading-relaxed font-medium">
                                    {activity.summary}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* Quick Actions Panel */}
          <div className="lg:col-span-1">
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

              <div className="space-y-4">
                <Button
                  onClick={() => handleQuickAction("verify")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#FFC20E]/10 to-white hover:from-[#FFC20E]/20 hover:to-white border border-[#FFC20E]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <Search className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#FFC20E] transition-colors">
                      Verify Number
                    </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#FFC20E] mt-1">
                      Check against DNC registries
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#FFC20E] opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>

                <Button
                  onClick={() => handleQuickAction("add")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#1F56A3]/10 to-white hover:from-[#1F56A3]/20 hover:to-white border border-[#1F56A3]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <Plus className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#1F56A3] transition-colors">
                      Add to IDNC
                    </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#1F56A3] mt-1">
                      Add new IDNC entry
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#1F56A3] opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>

                <Button
                  onClick={() => handleQuickAction("bulk")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#BA2C2C]/10 to-white hover:from-[#BA2C2C]/20 hover:to-white border border-[#BA2C2C]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <Upload className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#BA2C2C] transition-colors">
                      Bulk Upload
                    </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#BA2C2C] mt-1">
                      Upload CSV file
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#BA2C2C] opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>

                <Button
                  onClick={() => handleQuickAction("entries")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-[#7A7B7B]/10 to-white hover:from-[#7A7B7B]/20 hover:to-white border border-[#7A7B7B]/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-[#7A7B7B] to-[#1F56A3] rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-[#192B42] group-hover:text-[#7A7B7B] transition-colors">
                      My Entries
                    </p>
                    <p className="text-xs text-[#7A7B7B] group-hover:text-[#7A7B7B] mt-1">
                      View all entries
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#7A7B7B] opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>
              </div>

              {/* Additional Info */}
            </div>
          </div>
        </div>
      </div>
    </AgentLayout>
  );
}
