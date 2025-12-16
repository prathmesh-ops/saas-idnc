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
  Zap
} from "lucide-react";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { Button } from "@/components/ui/button";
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
    activeChangePercent: 0
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [complianceBanner, setComplianceBanner] = useState<ComplianceBanner | null>(null);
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
  }, [dateFilter, searchQuery, currentPage]);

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
      const hasAcceptedTerms = sessionStorage.getItem("user_accepted_all_terms") === "true";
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
      const summaryResponse = await api.get(`/agent/dashboard/summary?dateRange=${dateFilter}`);
      if (summaryResponse.data) {
        setStats(summaryResponse.data);
      }
      setStatsLoading(false);

      // Fetch recent activities
      const activitiesResponse = await api.get(`/agent/recent-activities?page=${currentPage}&limit=10${searchQuery ? `&search=${searchQuery}` : ''}`);
      if (activitiesResponse.data) {
        setRecentActivities(activitiesResponse.data.activities || []);
      }
      setActivitiesLoading(false);

      // Fetch compliance banner
      const complianceResponse = await api.get(`/agent/compliance-banner`);
      if (complianceResponse.data) {
        setComplianceBanner(complianceResponse.data);
      }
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
      hour12: true
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "add":
        return <Plus className="h-4 w-4 text-green-600" />;
      case "verify":
        return <Search className="h-4 w-4 text-blue-600" />;
      case "remove":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const StatsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6">
      {[...Array(5)].map((_, index) => (
        <div key={index} className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-6 animate-pulse">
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
        <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 animate-pulse">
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
      <AgentLayout title="Dashboard" subtitle="Loading your dashboard..." activeView="dashboard">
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
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Compliance Reminder Banner */}
        {!complianceLoading && complianceBanner && (
          <div className={`rounded-xl p-6 border ${
            complianceBanner.pendingCompliance 
              ? "bg-red-50 border-red-200" 
              : "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
          }`}>
            <div className="flex items-start gap-4">
              <div className={`p-2 rounded-xl ${
                complianceBanner.pendingCompliance ? "bg-red-100" : "bg-blue-100"
              }`}>
                <Info className={`h-5 w-5 ${
                  complianceBanner.pendingCompliance ? "text-red-600" : "text-blue-600"
                }`} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-foreground mb-2">
                  {complianceBanner.header}
                </h3>
                {complianceBanner.pendingCompliance && complianceBanner.warningMessage && (
                  <div className="bg-red-100 border border-red-200 rounded-lg p-3 mb-3">
                    <p className="text-sm text-red-800 font-medium">
                      {complianceBanner.warningMessage}
                    </p>
                  </div>
                )}
                <ul className="space-y-2 mb-4">
                  {complianceBanner.highlights.map((highlight, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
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
        <div className="bg-gradient-to-r from-muted/30 via-muted/20 to-transparent border rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl">
                <Filter className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground">Filters</h3>
                <p className="text-xs text-muted-foreground">Filter dashboard data</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDateFilter("7days");
                setSearchQuery("");
              }}
              className="text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Date Range Filter */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                Date Range
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 transition-all"
              >
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Search className="w-3.5 h-3.5" />
                Search Activities
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by name or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 transition-all"
                />
              </div>
            </div>

            {/* Export */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Download className="w-3.5 h-3.5" />
                Export
              </label>
              <Button
                onClick={() => router.push("/dnc/agent/my-entries")}
                variant="outline"
                className="w-full gap-2"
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
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-emerald-100 to-teal-50 dark:from-emerald-900/20 dark:via-emerald-800/20 dark:to-teal-900/20 border border-emerald-200/50 dark:border-emerald-700/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              {/* Decorative gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                    stats.entriesChangePercent >= 0 
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-800/30 dark:text-emerald-300' 
                      : 'bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300'
                  }`}>
                    {stats.entriesChangePercent >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingUp className="w-3 h-3 rotate-180" />
                    )}
                    {Math.abs(stats.entriesChangePercent)}%
                  </div>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">
                  {stats.totalEntriesAdded.toLocaleString()}
                </h3>
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Total Entries Added</p>
                <p className="text-xs text-muted-foreground mt-2">vs last period</p>
              </div>
            </div>
          </div>
          
          <div
            onClick={() => handleCardClick("verify")}
            className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            title="Total numbers verified (Internal + National DNC)"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-50 dark:from-blue-900/20 dark:via-blue-800/20 dark:to-cyan-900/20 border border-blue-200/50 dark:border-blue-700/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              {/* Decorative gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <Search className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                    stats.verifiedChangePercent >= 0 
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-800/30 dark:text-blue-300' 
                      : 'bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300'
                  }`}>
                    {stats.verifiedChangePercent >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingUp className="w-3 h-3 rotate-180" />
                    )}
                    {Math.abs(stats.verifiedChangePercent)}%
                  </div>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">
                  {stats.numbersVerified.toLocaleString()}
                </h3>
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Numbers Verified</p>
                <p className="text-xs text-muted-foreground mt-2">vs last period</p>
              </div>
            </div>
          </div>
          
          <div
            onClick={() => handleCardClick("flagged")}
            className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            title="Count of numbers found in any DNC registry"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 dark:from-orange-900/20 dark:via-orange-800/20 dark:to-red-900/20 border border-orange-200/50 dark:border-orange-700/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              {/* Decorative gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                    stats.flaggedChangePercent >= 0 
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-800/30 dark:text-orange-300' 
                      : 'bg-green-100 text-green-700 dark:bg-green-800/30 dark:text-green-300'
                  }`}>
                    {stats.flaggedChangePercent >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingUp className="w-3 h-3 rotate-180" />
                    )}
                    {Math.abs(stats.flaggedChangePercent)}%
                  </div>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">
                  {stats.flaggedNumbers.toLocaleString()}
                </h3>
                <p className="text-sm font-medium text-orange-700 dark:text-orange-300">Flagged Numbers</p>
                <p className="text-xs text-muted-foreground mt-2">DNC registry matches</p>
              </div>
            </div>
          </div>
          
          <div
            onClick={() => handleCardClick("recent")}
            className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            title="Count of verification actions performed in last 24 hours"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-purple-100 to-indigo-50 dark:from-purple-900/20 dark:via-purple-800/20 dark:to-indigo-900/20 border border-purple-200/50 dark:border-purple-700/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              {/* Decorative gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                    stats.recentChangePercent >= 0 
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-800/30 dark:text-purple-300' 
                      : 'bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300'
                  }`}>
                    {stats.recentChangePercent >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingUp className="w-3 h-3 rotate-180" />
                    )}
                    {Math.abs(stats.recentChangePercent)}%
                  </div>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">
                  {stats.recentVerifications.toLocaleString()}
                </h3>
                <p className="text-sm font-medium text-purple-700 dark:text-purple-300">Recent Verifications</p>
                <p className="text-xs text-muted-foreground mt-2">Last 24 hours</p>
              </div>
            </div>
          </div>
          
          <div
            onClick={() => handleCardClick("active")}
            className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            title="Count of all active records added by agent"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-green-50 via-green-100 to-emerald-50 dark:from-green-900/20 dark:via-green-800/20 dark:to-emerald-900/20 border border-green-200/50 dark:border-green-700/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              {/* Decorative gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                    stats.activeChangePercent >= 0 
                      ? 'bg-green-100 text-green-700 dark:bg-green-800/30 dark:text-green-300' 
                      : 'bg-red-100 text-red-700 dark:bg-red-800/30 dark:text-red-300'
                  }`}>
                    {stats.activeChangePercent >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingUp className="w-3 h-3 rotate-180" />
                    )}
                    {Math.abs(stats.activeChangePercent)}%
                  </div>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">
                  {stats.totalActiveEntries.toLocaleString()}
                </h3>
                <p className="text-sm font-medium text-green-700 dark:text-green-300">Active IDNC Entries</p>
                <p className="text-xs text-muted-foreground mt-2">Currently active</p>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Recent Activities Section and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activities Section */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-card via-card to-card/95 border border-border/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-xl shadow-md">
                    <Activity className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">Recent Activities</h3>
                    <p className="text-sm text-muted-foreground">Your latest actions and their results</p>
                  </div>
                </div>
                <Button
                  onClick={() => router.push("/dnc/agent/my-entries")}
                  variant="outline"
                  size="sm"
                  className="gap-2 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
                >
                  <Eye className="h-4 w-4" />
                  View All
                </Button>
              </div>

              {activitiesLoading ? (
                <ActivitiesSkeleton />
              ) : (
              recentActivities.length === 0 ? (
                <div className="text-center py-16">
                  <div className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center shadow-inner">
                    <Activity className="h-10 w-10 text-muted-foreground/50" />
                  </div>
                  <h4 className="text-lg font-semibold text-foreground mb-2">No recent activity yet</h4>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Start by verifying numbers or adding entries to see your activity here.
                  </p>
                  <div className="flex gap-3 justify-center mt-6">
                    <Button
                      onClick={() => handleQuickAction("verify")}
                      size="sm"
                      className="gap-2"
                    >
                      <Search className="h-4 w-4" />
                      Verify Number
                    </Button>
                    <Button
                      onClick={() => handleQuickAction("add")}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Entry
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentActivities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className={`group relative overflow-hidden bg-gradient-to-r from-muted/40 via-muted/30 to-muted/40 hover:from-muted/60 hover:via-muted/50 hover:to-muted/60 border border-border/30 hover:border-border/60 rounded-xl p-4 transition-all duration-300 cursor-pointer transform hover:scale-[1.02] hover:shadow-md ${
                        index === 0 ? 'ring-2 ring-primary/20 ring-offset-2 ring-offset-background' : ''
                      }`}
                      onClick={() => {
                        console.log("Activity clicked:", activity.id);
                      }}
                    >
                      {/* Activity indicator for newest item */}
                      {index === 0 && (
                        <div className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse" />
                      )}
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg shadow-sm group-hover:shadow-md transition-all duration-300 ${
                            activity.activityType === 'add' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                            activity.activityType === 'verify' ? 'bg-blue-100 dark:bg-blue-900/30' :
                            'bg-red-100 dark:bg-red-900/30'
                          }`}>
                            {getActivityIcon(activity.activityType)}
                          </div>
                          <div className={`p-1.5 rounded-full ${
                            activity.status === 'success' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                          }`}>
                            {getStatusIcon(activity.status)}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                              {activity.consumerName}
                            </p>
                            <span className="text-xs text-muted-foreground/70 whitespace-nowrap flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDate(activity.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded-md inline-block mb-2">
                            {activity.phoneNumber}
                          </p>
                          <p className="text-xs text-muted-foreground leading-relaxed">{activity.summary}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Enhanced Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-3 pt-6 mt-6 border-t border-border/30">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="gap-2 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
                      >
                        <ChevronRight className="h-4 w-4 rotate-180" />
                        Previous
                      </Button>
                      <div className="flex items-center gap-2">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const pageNum = i + 1;
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-8 h-8 p-0 transition-all duration-300 ${
                                currentPage === pageNum ? 'shadow-lg scale-110' : 'hover:bg-primary/10 hover:border-primary/50'
                              }`}
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                        {totalPages > 5 && (
                          <>
                            <span className="text-xs text-muted-foreground">...</span>
                            <Button
                              variant={currentPage === totalPages ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(totalPages)}
                              className={`w-8 h-8 p-0 transition-all duration-300 ${
                                currentPage === totalPages ? 'shadow-lg scale-110' : 'hover:bg-primary/10 hover:border-primary/50'
                              }`}
                            >
                              {totalPages}
                            </Button>
                          </>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="gap-2 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
           </div>

          {/* Quick Actions Panel */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-card via-card to-card/95 border border-border/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-purple-100 via-purple-200 to-indigo-100 dark:from-purple-900/30 dark:via-purple-800/40 dark:to-indigo-900/30 rounded-xl shadow-md">
                  <Zap className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Quick Actions</h3>
                  <p className="text-sm text-muted-foreground">Common tasks and shortcuts</p>
                </div>
              </div>

              <div className="space-y-4">
                <Button
                  onClick={() => handleQuickAction("verify")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-blue-50 via-blue-100 to-cyan-50 hover:from-blue-100 hover:via-blue-200 hover:to-cyan-100 dark:from-blue-900/20 dark:via-blue-800/30 dark:to-cyan-900/20 border border-blue-200/50 dark:border-blue-700/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <Search className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-blue-800 dark:text-blue-200 group-hover:text-blue-900 dark:group-hover:text-blue-100 transition-colors">Verify Number</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Check against DNC registries</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>

                <Button
                  onClick={() => handleQuickAction("add")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-emerald-50 via-emerald-100 to-green-50 hover:from-emerald-100 hover:via-emerald-200 hover:to-green-100 dark:from-emerald-900/20 dark:via-emerald-800/30 dark:to-green-900/20 border border-emerald-200/50 dark:border-emerald-700/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <Plus className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-emerald-800 dark:text-emerald-200 group-hover:text-emerald-900 dark:group-hover:text-emerald-100 transition-colors">Add to IDNC</p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Add new DNC entry</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>

                <Button
                  onClick={() => handleQuickAction("bulk")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-purple-50 via-purple-100 to-indigo-50 hover:from-purple-100 hover:via-purple-200 hover:to-indigo-100 dark:from-purple-900/20 dark:via-purple-800/30 dark:to-indigo-900/20 border border-purple-200/50 dark:border-purple-700/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <Upload className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-purple-800 dark:text-purple-200 group-hover:text-purple-900 dark:group-hover:text-purple-100 transition-colors">Bulk Upload</p>
                    <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">Upload CSV file</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-purple-600 dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>

                <Button
                  onClick={() => handleQuickAction("entries")}
                  className="w-full justify-start gap-4 p-4 h-auto bg-gradient-to-r from-orange-50 via-orange-100 to-amber-50 hover:from-orange-100 hover:via-orange-200 hover:to-amber-100 dark:from-orange-900/20 dark:via-orange-800/30 dark:to-amber-900/20 border border-orange-200/50 dark:border-orange-700/30 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 group"
                  variant="outline"
                >
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-sm text-orange-800 dark:text-orange-200 group-hover:text-orange-900 dark:group-hover:text-orange-100 transition-colors">My Entries</p>
                    <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">View all entries</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-orange-600 dark:text-orange-400 opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </Button>
              </div>

              {/* Additional Info */}
              <div className="mt-6 p-4 bg-gradient-to-r from-muted/50 to-muted/30 border border-border/30 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="h-4 w-4 text-primary" />
                  <p className="text-sm font-medium text-foreground">Pro Tip</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Use keyboard shortcuts to navigate quickly. Press <kbd className="px-1.5 py-0.5 bg-muted border border-border rounded text-xs font-mono">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 bg-muted border border-border rounded text-xs font-mono">K</kbd> to open quick actions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AgentLayout>
  );
}
