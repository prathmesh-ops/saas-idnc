"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import api from "@/services/api";
import {
  Shield, FileCheck, Plus, Eye, History, Users,
  Clock, AlertCircle, CheckCircle2, Edit, Archive, Trash2,
  ExternalLink, Calendar, User, ChevronDown, ChevronUp,
  X, Save, FileText, Link as LinkIcon, ArrowUpDown, Download, Loader2, Filter,
  Search, GripVertical, ArrowUpDown as ArrowUpDownIcon, Info,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import StatCard from "@/components/admin/stat-card";
import { Input } from "@/components/ui/input";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { toast } from "react-toastify";
import { RootState, AppDispatch } from "@/store";
import {
  clearComplianceMessages,
  ComplianceTerm as ReduxComplianceTerm
} from "@/store/actions/complianceActions";
import {
  fetchComplianceTerms,
  createComplianceTerm,
  updateComplianceTerm,
  deleteComplianceTerm,
  fetchVersionHistory,
  publishComplianceTerm,
} from "@/store/thunks/complianceThunks";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";

// Compliance Document Interface
interface ComplianceTerm {
  id: string;
  title: string;
  type: "TCPA" | "National DNC" | "Internal DNC" | "Other";
  version: string;
  description: string;
  keyPoints: string[];
  referenceUrl?: string;
  effectiveDate: string;
  status: "Active" | "Archived";
  lastUpdated: string;
  modifiedBy: string;
  createdAt: string;
}

// Version History Interface
interface ComplianceVersion {
  id: string;
  complianceId: string;
  version: string;
  effectiveDate: string;
  status: "Active" | "Archived";
  lastUpdated: string;
  modifiedBy: string;
  description: string;
}

// Agent Acceptance Log Interface
interface ComplianceAcceptanceLog {
  id: string;
  agentName: string;
  email: string;
  complianceId: string;
  complianceType: string;
  version: string;
  acceptedOn: string;
  ipAddress: string;
  status: "Accepted" | "Pending";
}

// Mock Compliance Terms
// const mockComplianceTerms: ComplianceTerm[] = [
//   {
//     id: "ct1",
//     title: "TCPA Compliance",
//     type: "TCPA",
//     version: "2.1",
//     description: "<p>Federal law regulating telemarketing communications and automated telephone equipment.</p><p>This compliance ensures all agents understand and follow TCPA regulations for consumer protection.</p>",
//     keyPoints: [
//       "Obtain prior express written consent before making calls",
//       "Maintain internal Do Not Call lists",
//       "Honor opt-out requests immediately",
//       "Comply with call time restrictions (8 AM - 9 PM local time)"
//     ],
//     referenceUrl: "https://www.fcc.gov/tcpa",
//     effectiveDate: "2024-02-01",
//     status: "Active",
//     lastUpdated: new Date(Date.now() - 2592000000).toISOString(),
//     modifiedBy: "Admin User",
//     createdAt: "2024-01-15"
//   },
//   {
//     id: "ct2",
//     title: "National DNC Registry Compliance",
//     type: "National DNC",
//     version: "1.5",
//     description: "<p>National-level Do Not Call policy and regulatory terms.</p><p>Agents must verify phone numbers against the National DNC Registry before initiating contact.</p>",
//     keyPoints: [
//       "Scrub calling lists against National DNC Registry every 31 days",
//       "Maintain proper documentation of DNC checks",
//       "Train agents on DNC compliance procedures",
//       "Implement technical safeguards to prevent violations"
//     ],
//     referenceUrl: "https://www.donotcall.gov",
//     effectiveDate: "2024-01-10",
//     status: "Active",
//     lastUpdated: new Date(Date.now() - 7776000000).toISOString(),
//     modifiedBy: "Compliance Team",
//     createdAt: "2023-12-01"
//   },
//   {
//     id: "ct3",
//     title: "Internal DNC Policy",
//     type: "Internal DNC",
//     version: "1.0",
//     description: "<p>Organization-specific internal Do Not Call policy.</p><p>Supplementary guidelines beyond federal requirements to maintain customer satisfaction.</p>",
//     keyPoints: [
//       "Honor customer requests to be added to internal DNC list",
//       "Review and update internal DNC list weekly",
//       "Escalate DNC violations to management immediately",
//       "Conduct quarterly audits of DNC compliance"
//     ],
//     effectiveDate: "2024-01-01",
//     status: "Active",
//     lastUpdated: new Date(Date.now() - 5184000000).toISOString(),
//     modifiedBy: "Operations Manager",
//     createdAt: "2023-11-20"
//   }
// ];

// Mock Version History
// const mockVersionHistory: ComplianceVersion[] = [
//   { id: "v1", complianceId: "ct1", version: "2.1", effectiveDate: "2024-02-01", status: "Active", lastUpdated: new Date(Date.now() - 2592000000).toISOString(), modifiedBy: "Admin User", description: "Updated TCPA guidelines for 2024" },
//   { id: "v2", complianceId: "ct1", version: "2.0", effectiveDate: "2023-06-15", status: "Archived", lastUpdated: "2023-06-15T10:00:00Z", modifiedBy: "Compliance Team", description: "Major revision with new consent requirements" },
//   { id: "v3", complianceId: "ct2", version: "1.5", effectiveDate: "2024-01-10", status: "Active", lastUpdated: new Date(Date.now() - 7776000000).toISOString(), modifiedBy: "Compliance Team", description: "Added DNC scrubbing frequency requirements" },
//   { id: "v4", complianceId: "ct2", version: "1.0", effectiveDate: "2023-01-01", status: "Archived", lastUpdated: "2023-01-01T10:00:00Z", modifiedBy: "Legal Team", description: "Initial DNC compliance documentation" },
// ];

// Mock Agent Acceptance Logs
// const mockAcceptanceLogs: ComplianceAcceptanceLog[] = [
//   { id: "log1", agentName: "John Doe", email: "john@example.com", complianceId: "ct1", complianceType: "TCPA", version: "2.1", acceptedOn: new Date(Date.now() - 86400000).toISOString(), ipAddress: "192.168.1.100", status: "Accepted" },
//   { id: "log2", agentName: "Jane Smith", email: "jane@example.com", complianceId: "ct2", complianceType: "National DNC", version: "1.5", acceptedOn: new Date(Date.now() - 172800000).toISOString(), ipAddress: "192.168.1.101", status: "Accepted" },
//   { id: "log3", agentName: "Mike Johnson", email: "mike@example.com", complianceId: "ct1", complianceType: "TCPA", version: "2.1", acceptedOn: new Date(Date.now() - 259200000).toISOString(), ipAddress: "192.168.1.102", status: "Pending" },
//   { id: "log4", agentName: "Sarah Wilson", email: "sarah@example.com", complianceId: "ct3", complianceType: "Internal DNC", version: "1.0", acceptedOn: new Date(Date.now() - 604800000).toISOString(), ipAddress: "192.168.1.103", status: "Accepted" },
//   { id: "log5", agentName: "Tom Brown", email: "tom@example.com", complianceId: "ct2", complianceType: "National DNC", version: "1.5", acceptedOn: new Date(Date.now() - 1209600000).toISOString(), ipAddress: "192.168.1.104", status: "Accepted" },
// ];

export default function ComplianceManagementPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { tenant } = useTenant();

  // Redux state
  const complianceState = useSelector((state: RootState) => state.compliance || {});
  const {
    items: reduxComplianceTerms = [],
    versionHistory: reduxVersionHistory = [],
    loading: reduxLoading = false,
    error: reduxError = null,
    successMessage: reduxSuccessMessage = null
  } = complianceState;

  // Local state management
  const [activeTab, setActiveTab] = useState<"list" | "history" | "logs">("list");
  const [complianceTerms, setComplianceTerms] = useState<ComplianceTerm[]>([]);
  const [versionHistory, setVersionHistory] = useState<ComplianceVersion[]>([]);
  const [acceptanceLogs, setAcceptanceLogs] = useState<ComplianceAcceptanceLog[]>([]);

  // Collapsible Agent Logs state
  const [agentLogsCollapsed, setAgentLogsCollapsed] = useState(false);
  const [userAcceptanceHistory, setUserAcceptanceHistory] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [acceptanceHistoryPagination, setAcceptanceHistoryPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });
  const [isLoadingAcceptanceHistory, setIsLoadingAcceptanceHistory] = useState(false);
  const [isLoadingActivityLogs, setIsLoadingActivityLogs] = useState(false);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [logDetailsModalOpen, setLogDetailsModalOpen] = useState(false);

  // Ordering state
  const [isOrderingMode, setIsOrderingMode] = useState(false);
  const [orderedTerms, setOrderedTerms] = useState<ComplianceTerm[]>([]);
  const [draggedItem, setDraggedItem] = useState<ComplianceTerm | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isUpdatingOrder, setIsUpdatingOrder] = useState(false);

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState<keyof ComplianceTerm | "">("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Acceptance logs filters
  const [logFilters, setLogFilters] = useState({
    dateRange: "",
    startDate: "",
    endDate: "",
  });

  // Modal states
  const [addEditModalOpen, setAddEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedComplianceLocal, setSelectedComplianceLocal] = useState<ComplianceTerm | null>(null);
  const [editingCompliance, setEditingCompliance] = useState<Partial<ComplianceTerm> | null>(null);
  const [archiveConfirm, setArchiveConfirm] = useState<string | null>(null);
  const [activateConfirm, setActivateConfirm] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  // Form state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  // Ref for auto-focus
  const titleInputRef = useRef<HTMLInputElement>(null);
  const versionInputRef = useRef<HTMLInputElement>(null);
  const descriptionInputRef = useRef<HTMLDivElement | null>(null);
  const referenceUrlInputRef = useRef<HTMLInputElement>(null);
  const effectiveDateInputRef = useRef<HTMLInputElement>(null);

  // Fetch compliance terms on mount
  useEffect(() => {
    dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);
    // dispatch(fetchVersionHistory() as any);
  }, [dispatch]);

  useEffect(() => {
    if (!reduxLoading && !hasLoaded) {
      setHasLoaded(true);
    }
  }, [reduxLoading, hasLoaded]);

  // Fetch acceptance logs on component mount and when logs tab is active
  useEffect(() => {
    // fetchAcceptanceLogs();
    fetchUserAcceptanceHistory(1, 20, logFilters);
    fetchActivityLogs(); // Initialize activity logs on mount
  }, []);

  useEffect(() => {
    if (activeTab === "logs") {
      // fetchAcceptanceLogs();
      fetchUserAcceptanceHistory(1, 20, logFilters);
      fetchActivityLogs();
    } else if (activeTab === "history") {
      // dispatch(fetchVersionHistory() as any);
    }
  }, [activeTab, dispatch]);

  // Update activity logs when user acceptance history changes
  useEffect(() => {
    if (userAcceptanceHistory.length > 0) {
      fetchActivityLogs();
    }
  }, [userAcceptanceHistory]);

  // Auto-focus title input when add modal opens
  useEffect(() => {
    if (addEditModalOpen && editingCompliance && !editingCompliance.id && titleInputRef.current) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 100);
    }
  }, [addEditModalOpen, editingCompliance]);

  // Fetch acceptance logs function
  const fetchAcceptanceLogs = async () => {
    try {
      const { default: complianceService } = await import("@/services/complianceService");
      const response = await complianceService.getAcceptanceLogs(1, 50);
      setAcceptanceLogs(response.items || []);
    } catch (error: any) {
      console.error("Failed to fetch acceptance logs:", error);
      toast.error(error.message || "Failed to fetch acceptance logs");
    }
  };

  // Fetch user acceptance history function
  const fetchUserAcceptanceHistory = async (page: number = 1, limit: number = 20, filters?: any) => {
    try {
      setIsLoadingAcceptanceHistory(true);
      const { default: complianceService } = await import("@/services/complianceService");

      // Build query parameters for API
      const params: any = { page, limit };

      if (filters) {
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;
        if (searchTerm) params.search = searchTerm;
      } else if (searchTerm) {
        params.search = searchTerm;
      }

      console.log('API Parameters being sent:', params);

      const response = await complianceService.getAcceptanceLogs(page, limit, params);
      console.log(response, "response1")

      // Handle the new API response structure with pagination
      const responseData = response.data || response;
      const paginationData = response.pagination || {
        page: page,
        limit: limit,
        total: 0,
        totalPages: 1
      };

      console.log('API Response:', response);
      console.log('Response Data:', responseData);
      console.log('Pagination Data:', paginationData);

      // Map the API response to our expected format
      const mappedData = Array.isArray(responseData) ? responseData.map((item: any) => ({
        id: item.acceptance_id,
        agentName: item.user?.full_name || item.user?.first_name || 'Unknown',
        email: item.user?.email || '',
        complianceId: item.compliance?.id || '',
        complianceType: item.compliance?.type || '',
        version: item.acceptance?.version_accepted || '',
        acceptedOn: item.acceptance?.accepted_at || '',
        ipAddress: item.acceptance?.ip_address || '',
        status: "Accepted" // All items from this API are accepted
      })) : [];

      console.log('Mapped Data:', mappedData);

      setUserAcceptanceHistory(mappedData);
      const newPagination = {
        page: paginationData.page || page,
        limit: paginationData.limit || limit,
        total: paginationData.total || mappedData.length,
        totalPages: paginationData.totalPages || Math.ceil(mappedData.length / limit)
      };

      console.log('Setting pagination:', newPagination);
      setAcceptanceHistoryPagination(newPagination);
    } catch (error: any) {
      console.error("Failed to fetch user acceptance history:", error);
      // Fallback to mock data if API fails
      setUserAcceptanceHistory([]);
      setAcceptanceHistoryPagination({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
      });

      toast.warning("Using demo data. Unable to connect to compliance service.");
    } finally {
      setIsLoadingAcceptanceHistory(false);
    }
  };

  // Handle pagination for acceptance history
  const handleAcceptanceHistoryPageChange = (newPage: number) => {
    fetchUserAcceptanceHistory(newPage, acceptanceHistoryPagination.limit, logFilters);
  };

  // Handle filter changes
  const handleFilterChange = (filterType: string, value: string) => {
    const newFilters = { ...logFilters, [filterType]: value };
    setLogFilters(newFilters);
    // Reset to first page when filters change
    fetchUserAcceptanceHistory(1, acceptanceHistoryPagination.limit, newFilters);
  };

  // Handle search
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    // Reset to first page when search changes
    fetchUserAcceptanceHistory(1, acceptanceHistoryPagination.limit, { ...logFilters });
  };

  // Reset filters
  const resetFilters = () => {
    const resetFiltersData = {
      dateRange: "",
      startDate: "",
      endDate: "",
      statusFilter: "all",
      complianceTypeFilter: "all",
    };
    setLogFilters(resetFiltersData);
    setSearchTerm("");
    fetchUserAcceptanceHistory(1, acceptanceHistoryPagination.limit, resetFiltersData);
  };
  console.log(userAcceptanceHistory, "userAcceptanceHistory")
  // Fetch activity logs function
  const fetchActivityLogs = async () => {
    try {
      setIsLoadingActivityLogs(true);
      console.log('Fetching activity logs, userAcceptanceHistory length:', userAcceptanceHistory.length);

      let mockActivityLogs: any[] = [];

      // For now, we'll simulate activity logs with user acceptance history
      // In a real implementation, this would call a different API endpoint
      if (userAcceptanceHistory.length > 0) {
        mockActivityLogs = userAcceptanceHistory.map(log => ({
          id: log.id,
          action: log.status === 'Accepted' ? 'Compliance Accepted' : 'Compliance Pending',
          user: log.agentName,
          email: log.email,
          complianceType: log.complianceType,
          version: log.version,
          timestamp: log.acceptedOn,
          ipAddress: log.ipAddress,
          details: `${log.complianceType} v${log.version} ${log.status.toLowerCase()}`
        }));
      } else {
        // Fallback mock data for demonstration
        mockActivityLogs = [
          {
            id: 'activity-1',
            action: 'Compliance Accepted',
            user: 'John Doe',
            email: 'john.doe@example.com',
            complianceType: 'TCPA',
            version: '2.1',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
            ipAddress: '192.168.1.100',
            details: 'TCPA v2.1 accepted'
          },
          {
            id: 'activity-2',
            action: 'Compliance Pending',
            user: 'Jane Smith',
            email: 'jane.smith@example.com',
            complianceType: 'National DNC',
            version: '1.5',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
            ipAddress: '192.168.1.101',
            details: 'National DNC v1.5 pending'
          },
          {
            id: 'activity-3',
            action: 'Compliance Accepted',
            user: 'Mike Johnson',
            email: 'mike.johnson@example.com',
            complianceType: 'Internal DNC',
            version: '1.2',
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
            ipAddress: '192.168.1.102',
            details: 'Internal DNC v1.2 accepted'
          },
          {
            id: 'activity-4',
            action: 'Compliance Accepted',
            user: 'Sarah Wilson',
            email: 'sarah.wilson@example.com',
            complianceType: 'TCPA',
            version: '2.1',
            timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), // 48 hours ago
            ipAddress: '192.168.1.103',
            details: 'TCPA v2.1 accepted'
          }
        ];
      }

      console.log('Generated activity logs:', mockActivityLogs);
      setActivityLogs(mockActivityLogs);
    } catch (error: any) {
      console.error("Failed to fetch activity logs:", error);
      toast.error(error.message || "Failed to fetch activity logs");
    } finally {
      setIsLoadingActivityLogs(false);
    }
  };

  // Update local state when Redux state changes
  useEffect(() => {
    if (reduxComplianceTerms && reduxComplianceTerms?.data?.length > 0) {
      // Map Redux compliance terms to local format
      const mappedTerms: ComplianceTerm[] = reduxComplianceTerms?.data?.map((term: any) => ({
        id: term.id,
        title: term.title,
        type: term.compliance_type as "TCPA" | "National DNC" | "Internal DNC" | "Other",
        version: term.version,
        description: term.description,
        keyPoints: [], // Empty array since key points are commented out
        referenceUrl: term.reference_url,
        effectiveDate: term.effective_date ? new Date(term.effective_date).toISOString().split('T')[0] : "",
        status: term.status === "active" ? "Active" : "Archived",
        lastUpdated: term.updated_at,
        modifiedBy: term.modified_by || "Admin", // Use modified_by as fallback
        createdAt: term.created_at,
      }));
      setComplianceTerms(mappedTerms);
      // Initialize ordered terms based on showArchived setting
      const displayTerms = showArchived ? mappedTerms : mappedTerms.filter(term => term.status === "Active");
      setOrderedTerms(displayTerms);
    }
  }, [reduxComplianceTerms, showArchived]);

  // Clear local error messages when Redux errors are present to prevent duplicates
  useEffect(() => {
    if (reduxError) {
      setErrorMessage("");
    }
    if (reduxSuccessMessage) {
      setSuccessMessage("");
    }
  }, [reduxError, reduxSuccessMessage]);

  // Update version history when Redux state changes
  useEffect(() => {
    if (reduxVersionHistory && reduxVersionHistory.length > 0) {
      // Map Redux version history to local format
      const mappedHistory: ComplianceVersion[] = reduxVersionHistory.map((version: any) => ({
        id: version.id,
        complianceId: version.compliance_id,
        version: version.version,
        effectiveDate: version.effective_date ? new Date(version.effective_date).toISOString().split('T')[0] : "",
        status: version.status === "active" ? "Active" : "Archived",
        lastUpdated: version.updated_at,
        modifiedBy: version.created_by || "Admin",
        description: version.description || "",
      }));
      setVersionHistory(mappedHistory);
    }
  }, [reduxVersionHistory]);


  // Filtered and sorted compliance terms
  const filteredComplianceTerms = useMemo(() => {
    let filtered = complianceTerms.filter((term) =>
      term.title.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      term.type.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      term.version.includes(searchTerm.trim())
    );

    // Filter by archived status
    if (!showArchived) {
      filtered = filtered.filter((term) => term.status === "Active");
    }

    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortColumn as keyof ComplianceTerm];
        const bVal = b[sortColumn as keyof ComplianceTerm];

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortDirection === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return 0;
      });
    }

    return filtered;
  }, [complianceTerms, searchTerm, sortColumn, sortDirection]);



  // Stats calculations - use Redux statistics if available, fallback to local calculation
  const stats = useMemo(() => {
    console.log('Calculating stats, activityLogs length:', activityLogs.length);
    console.log('Pagination state:', acceptanceHistoryPagination);

    // Use statistics from Redux if available
    if (reduxComplianceTerms.statistics) {
      const calculatedStats = {
        totalDocs: reduxComplianceTerms.statistics.total_compliance,
        active: reduxComplianceTerms.statistics.active_compliance,
        archived: reduxComplianceTerms.statistics.archived_compliance,
        acceptanceRate: reduxComplianceTerms.statistics.acceptance_rate,
        // Keep local calculations for logs
        totalLogs: acceptanceLogs.length,
        accepted: acceptanceLogs.filter((l) => l.status === "Accepted").length,
        pending: acceptanceLogs.filter((l) => l.status === "Pending").length,
        totalUserHistory: userAcceptanceHistory.length,
        userAccepted: userAcceptanceHistory.filter((h) => h.status === "Accepted").length,
        userPending: userAcceptanceHistory.filter((h) => h.status === "Pending").length,
        userAcceptanceRate: userAcceptanceHistory.length > 0 ? Math.round((userAcceptanceHistory.filter((h) => h.status === "Accepted").length / userAcceptanceHistory.length) * 100) : 0,
        // Activity logs stats
        totalActivities: activityLogs.length,
        recentActivities: activityLogs.filter(log => {
          const logDate = new Date(log.timestamp);
          const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          return logDate >= twentyFourHoursAgo;
        }).length,
        acceptedActivities: activityLogs.filter(log => log.action === 'Compliance Accepted').length,
        pendingActivities: activityLogs.filter(log => log.action === 'Compliance Pending').length,
        // Pagination stats
        currentPage: acceptanceHistoryPagination.page,
        totalPages: acceptanceHistoryPagination.totalPages,
        totalRecords: acceptanceHistoryPagination.total,
        recordsPerPage: acceptanceHistoryPagination.limit,
      };
      console.log('Calculated stats with Redux:', calculatedStats);
      return calculatedStats;
    }

    // Fallback to local calculation
    const totalDocs = complianceTerms.length;
    const active = complianceTerms.filter((t) => t.status === "Active").length;
    const archived = complianceTerms.filter((t) => t.status === "Archived").length;
    const totalLogs = acceptanceLogs.length;
    const accepted = acceptanceLogs.filter((l) => l.status === "Accepted").length;
    const pending = acceptanceLogs.filter((l) => l.status === "Pending").length;

    // Calculate acceptance rate based on user acceptance history (more accurate)
    const totalUserHistory = userAcceptanceHistory.length;
    const userAccepted = userAcceptanceHistory.filter((h) => h.status === "Accepted").length;
    const userPending = userAcceptanceHistory.filter((h) => h.status === "Pending").length;
    const acceptanceRate = totalUserHistory > 0 ? Math.round((userAccepted / totalUserHistory) * 100) :
      (totalLogs > 0 ? Math.round((accepted / totalLogs) * 100) : 0);

    // Activity logs stats
    const totalActivities = activityLogs.length;
    const recentActivities = activityLogs.filter(log => {
      const logDate = new Date(log.timestamp);
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return logDate >= twentyFourHoursAgo;
    }).length;
    const acceptedActivities = activityLogs.filter(log => log.action === 'Compliance Accepted').length;
    const pendingActivities = activityLogs.filter(log => log.action === 'Compliance Pending').length;

    const calculatedStats = {
      totalDocs,
      active,
      archived,
      totalLogs,
      accepted,
      pending,
      acceptanceRate,
      totalUserHistory,
      userAccepted,
      userPending,
      totalActivities,
      recentActivities,
      acceptedActivities,
      pendingActivities,
      // Pagination stats
      currentPage: acceptanceHistoryPagination.page,
      totalPages: acceptanceHistoryPagination.totalPages,
      totalRecords: acceptanceHistoryPagination.total,
      recordsPerPage: acceptanceHistoryPagination.limit,
    };
    console.log('Calculated stats locally:', calculatedStats);
    console.log('Total Records value:', calculatedStats.totalRecords);
    return calculatedStats;
  }, [complianceState.statistics, complianceTerms, acceptanceLogs, userAcceptanceHistory, activityLogs, acceptanceHistoryPagination]);

  // Handlers
  const handleSort = (column: keyof ComplianceTerm) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handleAddNew = () => {
    setEditingCompliance({
      title: "",
      type: "TCPA",
      version: "",
      description: "",
      keyPoints: [""],
      referenceUrl: "",
      effectiveDate: new Date().toISOString().split('T')[0],
      status: "Active"
    });
    setFormErrors({});
    setAddEditModalOpen(true);
  };

  const handleEdit = (compliance: ComplianceTerm) => {
    router.push(`/dnc/admin/compliance-terms/editor/${compliance.id}`);
  };

  const handleView = (term: ComplianceTerm) => {
    router.push(`/dnc/admin/compliance-terms/${term.id}`);
  };

  const handlePreview = () => {
    if (editingCompliance) {
      setPreviewModalOpen(true);
    }
  };

  const handleArchive = (id: string) => {
    setArchiveConfirm(id);
  };

  const confirmArchive = async () => {
    if (archiveConfirm) {
      try {
        // Use the dedicated archive API endpoint - same as activate pattern
        const { default: complianceService } = await import("@/services/complianceService");
        await complianceService.archive(archiveConfirm);

        // Show success toast
        toast.success("Compliance term archived successfully! Users who haven't accepted will be notified when reactivated.");

        // Refresh list
        dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);
      } catch (error: any) {
        console.error("Failed to archive compliance term:", error);
        toast.error(error.message || "Failed to archive compliance term");
      }
      setArchiveConfirm(null);
    }
  };

  const handleActivate = (id: string) => {
    setActivateConfirm(id);
  };

  const confirmActivate = async () => {
    if (activateConfirm) {
      try {
        // Use the dedicated activate API endpoint
        const { default: complianceService } = await import("@/services/complianceService");
        await complianceService.activate(activateConfirm);

        // Show success toast
        toast.success("Compliance term activated successfully! All users will be notified to accept the terms.");

        // Refresh list
        dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);
      } catch (error: any) {
        console.error("Failed to activate compliance term:", error);
        toast.error(error.message || "Failed to activate compliance term");
      }
      setActivateConfirm(null);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Validate compliance title - should only accept letters and spaces
    if (!editingCompliance?.title?.trim()) {
      errors.title = "Enter Compliance Title";
    } else if (!/^[a-zA-Z\s]+$/.test(editingCompliance.title.trim())) {
      errors.title = "Compliance title should only contain letters and spaces (no numbers or special characters)";
    }

    if (!editingCompliance?.version?.trim()) {
      errors.version = "Version number is required.";
    }
    // Check if description has content (strip HTML tags)
    const descText = editingCompliance?.description?.replace(/<[^>]*>/g, '').trim();
    if (!descText) {
      errors.description = "Enter compliance description.";
    }
    if (editingCompliance?.referenceUrl && editingCompliance.referenceUrl.trim()) {
      try {
        new URL(editingCompliance.referenceUrl);
      } catch {
        errors.referenceUrl = "Enter a valid URL.";
      }
    }
    if (!editingCompliance?.effectiveDate) {
      errors.effectiveDate = "Select a valid effective date.";
    } else if (new Date(editingCompliance.effectiveDate) < new Date()) {
      errors.effectiveDate = "Effective date cannot be in past.";
    }

    setFormErrors(errors);

    // Auto-focus on first error field using refs
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];

      // Focus on the appropriate field based on the error
      switch (firstErrorField) {
        case 'title':
          titleInputRef.current?.focus();
          break;
        case 'version':
          versionInputRef.current?.focus();
          break;
        case 'description':
          descriptionInputRef.current?.focus();
          break;
        case 'referenceUrl':
          referenceUrlInputRef.current?.focus();
          break;
        case 'effectiveDate':
          effectiveDateInputRef.current?.focus();
          break;
        default:
          // Fallback to querySelector if field not found
          const element = document.querySelector(`[name="${firstErrorField}"]`) as HTMLInputElement;
          if (element) {
            element.focus();
          }
      }
    }

    return Object.keys(errors).length === 0;
  };
  const handleSave = async () => {
    if (!validateForm() || !editingCompliance) return;

    const isEdit = editingCompliance.id;

    // Clear previous messages
    setErrorMessage("");

    // Check for duplicate compliance type (only for new compliance, not edits)
    if (!isEdit) {
      const duplicateType = complianceTerms.find(
        t => t.type === editingCompliance.type
      );

      if (duplicateType) {
        setErrorMessage("Compliance type already exists. Please choose a different type.");
        setTimeout(() => setErrorMessage(""), 5000);
        return;
      }
    }

    // Check for duplicate version
    const duplicateVersion = complianceTerms.find(
      t => t.type === editingCompliance.type &&
        t.version === editingCompliance.version &&
        t.id !== editingCompliance.id
    );

    if (duplicateVersion) {
      setErrorMessage("Version already exists for this compliance type.");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    const complianceData = {
      compliance_type: editingCompliance.type!,
      // version: editingCompliance.version!,
      title: editingCompliance.title!,
      description: editingCompliance.description!,
      key_points: [""], // Empty array since key points are commented out
      reference_url: editingCompliance.referenceUrl,
      effective_date: editingCompliance.effectiveDate!,
      // status: editingCompliance.status?.toLowerCase() || "active"
    };

    try {
      if (isEdit) {
        await dispatch(updateComplianceTerm(editingCompliance.id!, complianceData) as any);
      } else {
        await dispatch(createComplianceTerm(complianceData) as any);
      }

      setAddEditModalOpen(false);
      setEditingCompliance(null);
    } catch (error) {
      // Error is handled by Redux state
      console.error("Failed to save compliance:", error);
    }
  };

  const handleExport = () => {
    const csv = [
      ["Agent", "Email", "Compliance Type", "Version", "Accepted On", "IP Address", "Status"],
      ...userAcceptanceHistory.map((log) => [
        log.agentName,
        log.email,
        log.complianceType,
        log.version,
        new Date(log.acceptedOn).toLocaleString(),
        log.ipAddress,
        log.status
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `user-acceptance-history-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, item: ComplianceTerm) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    setDragOverIndex(null);

    if (!draggedItem) return;

    const draggedIndex = orderedTerms.findIndex(item => item.id === draggedItem.id);
    if (draggedIndex === dropIndex) return;

    const newOrderedTerms = [...orderedTerms];
    newOrderedTerms.splice(draggedIndex, 1);
    newOrderedTerms.splice(dropIndex, 0, draggedItem);

    setOrderedTerms(newOrderedTerms);
    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverIndex(null);
  };

  // Toggle ordering mode
  const toggleOrderingMode = () => {
    setIsOrderingMode(!isOrderingMode);
    if (!isOrderingMode) {
      // Reset to original order when entering ordering mode
      // Only include active compliance terms for ordering (archived terms cannot be reordered)
      const activeTerms = complianceTerms.filter(term => term.status === "Active");
      setOrderedTerms(activeTerms);
    }
  };

  // Update order API call
  const updateOrder = async () => {
    setIsUpdatingOrder(true);
    try {
      // Get auth token from localStorage or Redux state
      const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');

      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      // Prepare items for API call - only include active terms (exclude archived)
      const activeOrderedTerms = orderedTerms.filter(term => term.status === "Active");
      const items = activeOrderedTerms.map((term, index) => ({
        id: parseInt(term.id),
        order_no: index + 1
      }));

      await api.put('/compliance/ordering', { items });

      toast.success(`Order updated successfully! ${items.length} active compliance term${items.length !== 1 ? 's' : ''} reordered.`);
      setIsOrderingMode(false);

      // Refresh the compliance terms list
      dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);
    } catch (error: any) {
      console.error('Failed to update order:', error);
      toast.error(error.message || 'Failed to update order');
    } finally {
      setIsUpdatingOrder(false);
    }
  };

  if (reduxLoading && !hasLoaded) {
    return <AdminPageLoader message="Loading compliance terms..." />;
  }

  return (
    <>
      <DashboardLayout
        title="Compliance Management"
        subtitle="Manage TCPA compliance records"
        sidebar={
          <AdminSidebar
            activeView="compliance-terms"
          />
        }
      >
        <main className="flex-1 overflow-y-auto">
          <div className=" space-y-6">
            {/* Header with Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="text-xl sm:text-2xl font-bold text-foreground">Compliance Terms</div>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                  Manage and track compliance documentation
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">


                <button
                  onClick={() => router.push('/dnc/admin/compliance-terms/editor')}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm sm:text-base"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Create New</span>
                  <span className="sm:hidden">New</span>
                </button>
              </div>
            </div>

            {/* Loading Indicator */}
            {reduxLoading && (
              <div className="bg-[#1F56A3]/10 border border-[#1F56A3]/30 text-[#1F56A3] px-4 py-3 rounded-xl flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </div>
            )}

            {/* Success/Error Messages */}
            {(successMessage || reduxSuccessMessage) && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>{successMessage || reduxSuccessMessage}</span>
              </div>
            )}
            {(errorMessage || reduxError) && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <span>{errorMessage || reduxError}</span>
              </div>
            )}



            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              <StatCard
                title="Total Documents"
                value={stats.totalDocs}
                icon={FileCheck}
                gradient="from-[#1F56A3] to-[#192B42]"
              />
              <StatCard
                title="Active"
                value={stats.active}
                icon={CheckCircle2}
                gradient="from-[#1F56A3] to-[#192B42]"
              />
              <StatCard
                title="Archived"
                value={stats.archived}
                icon={Archive}
                gradient="from-[#7A7B7B] to-[#444444]"
              />
              <StatCard
                title="Acceptance Rate"
                value={`${stats.acceptanceRate}%`}
                icon={Shield}
                gradient="from-[#FFC20E] to-[#1F56A3]"
              />
              <StatCard
                title="Total Records"
                value={stats.totalRecords}
                icon={Users}
                gradient="from-[#10B981] to-[#059669]"
              />

            </div>

            {/* Tabs */}
            <div className="bg-card border rounded-2xl shadow-lg overflow-hidden">
              <div className="border-b bg-muted/50">
                <div className="flex flex-col sm:flex-row">
                  <button
                    onClick={() => setActiveTab("list")}
                    className={`flex-1 px-4 sm:px-6 py-3 sm:py-4 font-semibold transition-colors ${activeTab === "list"
                        ? "bg-white text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <FileCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="text-sm sm:text-base">Compliance List</span>
                    </div>
                  </button>
                  {/* <button
                    onClick={() => setActiveTab("history")}
                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                      activeTab === "history"
                        ? "bg-white text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <History className="w-5 h-5" />
                      <span>Version History</span>
                    </div>
                  </button> */}
                  <button
                    onClick={() => setActiveTab("logs")}
                    className={`flex-1 px-4 sm:px-6 py-3 sm:py-4 font-semibold transition-colors ${activeTab === "logs"
                        ? "bg-white text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="text-sm sm:text-base">Agent Logs</span>
                    </div>
                  </button>
                </div>
              </div>
              <div className="p-6">
                {/* List Tab - Compliance Documents */}
                {activeTab === "list" && (
                  <div className="space-y-4">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                      <div className="relative flex-1 max-w-md lg:max-w-lg w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                        <Input
                          type="text"
                          placeholder="Search compliance terms..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 text-sm sm:text-base"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
                        <label className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-900/30 transition-colors text-sm">
                          <input
                            type="checkbox"
                            checked={showArchived}
                            onChange={(e) => setShowArchived(e.target.checked)}
                            className="rounded"
                          />
                          <span className="text-nowrap">Show Archived</span>
                        </label>
                        {!isOrderingMode ? (
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                              <span className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                                Only active terms can be reordered • Archived items excluded
                              </span>
                            </div>
                            <button
                              onClick={toggleOrderingMode}
                              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 transition-all duration-200 shadow-md text-sm"
                            >
                              <ArrowUpDownIcon className="w-4 h-4" />
                              <span className="hidden sm:inline">Set Order</span>
                              <span className="sm:hidden">Order</span>
                            </button>

                          </div>
                        ) : (
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-2 sm:gap-4 justify-end">
                              <button
                                onClick={updateOrder}
                                disabled={isUpdatingOrder}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                              >
                                {isUpdatingOrder ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="hidden sm:inline">Saving...</span>
                                    <span className="sm:hidden">Save</span>
                                  </>
                                ) : (
                                  <>
                                    <Save className="w-4 h-4" />
                                    <span className="hidden sm:inline">Save Order</span>
                                    <span className="sm:hidden">Save</span>
                                  </>
                                )}
                              </button>
                              <button
                                onClick={toggleOrderingMode}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                              >
                                <X className="w-4 h-4" />
                                Cancel
                              </button>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                              <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                              <span className="text-xs text-emerald-700 dark:text-emerald-300">
                                Drag and drop to reorder • Only active compliance terms • Archived terms excluded
                              </span>
                            </div>
                          </div>
                        )}
                        {/* <button 
                        onClick={handleAddNew}
                        className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
                      >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                        Add Compliance
                      </button> */}
                      </div>
                    </div>

                    <div className="block lg:hidden">
                      {/* Mobile Card Layout */}
                      <div className="space-y-4">
                        {(isOrderingMode ? orderedTerms : filteredComplianceTerms).map((term, index) => (
                          <div
                            key={term.id}
                            className={`bg-card border rounded-xl p-4 transition-all duration-200 ${isOrderingMode
                                ? 'hover:bg-primary/10 cursor-move'
                                : 'hover:bg-primary/5'
                              } ${dragOverIndex === index ? 'bg-primary/20 border-primary' : ''
                              }`}
                            draggable={isOrderingMode}
                            onDragStart={(e) => isOrderingMode && handleDragStart(e, term)}
                            onDragOver={(e) => isOrderingMode && handleDragOver(e, index)}
                            onDragLeave={isOrderingMode ? handleDragLeave : undefined}
                            onDrop={(e) => isOrderingMode && handleDrop(e, index)}
                            onDragEnd={isOrderingMode ? handleDragEnd : undefined}
                          >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full min-w-[2rem] text-center">
                                    {index + 1}
                                  </span>
                                  {isOrderingMode && (
                                    <GripVertical className="w-4 h-4 text-muted-foreground cursor-move" />
                                  )}
                                </div>
                                <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                                  <FileText className="w-4 h-4 text-primary" />
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-1 uppercase rounded-full text-xs font-semibold ${term.status === "Active"
                                    ? "bg-[#1F56A3]/10 text-[#1F56A3]"
                                    : "bg-[#7A7B7B]/10 text-[#7A7B7B]"
                                  }`}
                              >
                                {term.status.toUpperCase()}
                              </span>
                            </div>

                            {/* Content */}
                            <div className="space-y-2">
                              <div>
                                <h3 className="font-semibold text-foreground">{term.title}</h3>
                                <p className="text-xs text-muted-foreground">{term.type}</p>
                              </div>

                              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <span className="font-medium">Version:</span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#1F56A3]/10 text-[#1F56A3]">
                                    {term.version}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  <span>{formatDistanceToNow(new Date(term.lastUpdated), { addSuffix: true })}</span>
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            {!isOrderingMode && (
                              <div className="flex items-center justify-end gap-1 mt-3 pt-3 border-t">
                                <button
                                  onClick={() => handleView(term)}
                                  className="p-2 hover:bg-[#1F56A3]/10 rounded-lg transition-all duration-200"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4 text-[#1F56A3]" />
                                </button>
                                <button
                                  onClick={() => handleEdit(term)}
                                  className="p-2 hover:bg-[#1F56A3]/10 rounded-lg transition-all duration-200"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4 text-[#1F56A3]" />
                                </button>
                                {term.status === "Active" && (
                                  <button
                                    onClick={() => handleArchive(term.id)}
                                    className="p-2 hover:bg-[#FFC20E]/10 rounded-lg transition-all duration-200"
                                    title="Archive"
                                  >
                                    <Archive className="w-4 h-4 text-orange-600" />
                                  </button>
                                )}
                                {term.status === "Archived" && (
                                  <button
                                    onClick={() => handleActivate(term.id)}
                                    className="p-2 hover:bg-emerald-50 rounded-lg transition-all duration-200"
                                    title="Activate"
                                  >
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="hidden lg:block overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                            <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground w-12">
                              <div className="flex items-center gap-2">
                                <span>#</span>
                              </div>
                            </th>
                            {isOrderingMode && (
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground w-12">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="w-4 h-4" />
                                  <span>Order</span>
                                </div>
                              </th>
                            )}
                            <th
                              onClick={() => !isOrderingMode && handleSort("title")}
                              className={`text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground ${!isOrderingMode ? 'cursor-pointer hover:text-foreground transition-colors group' : ''}`}
                            >
                              <div className="flex items-center gap-2">
                                <span>Compliance Title</span>
                                {!isOrderingMode && <ArrowUpDown className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                              </div>
                            </th>
                            <th
                              onClick={() => !isOrderingMode && handleSort("version")}
                              className={`text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground ${!isOrderingMode ? 'cursor-pointer hover:text-foreground transition-colors group' : ''}`}
                            >
                              <div className="flex items-center gap-2">
                                <span>Version</span>
                                {!isOrderingMode && <ArrowUpDown className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                              </div>
                            </th>
                            {/* <th 
                              onClick={() => !isOrderingMode && handleSort("effectiveDate")}
                              className={`text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground ${!isOrderingMode ? 'cursor-pointer hover:text-foreground transition-colors group' : ''}`}
                            >
                              <div className="flex items-center gap-2">
                                <span>Effective Date</span>
                                {!isOrderingMode && <ArrowUpDown className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                              </div>
                            </th> */}
                            <th
                              onClick={() => !isOrderingMode && handleSort("lastUpdated")}
                              className={`text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground ${!isOrderingMode ? 'cursor-pointer hover:text-foreground transition-colors group' : ''}`}
                            >
                              <div className="flex items-center gap-2">
                                <span>Last Updated</span>
                                {!isOrderingMode && <ArrowUpDown className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />}
                              </div>
                            </th>
                            <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Status</th>
                            {!isOrderingMode && <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Actions</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {(isOrderingMode ? orderedTerms : filteredComplianceTerms).map((term, index) => (
                            <tr
                              key={term.id}
                              className={`border-b last:border-0 transition-all duration-200 group ${isOrderingMode
                                  ? 'hover:bg-primary/10 cursor-move'
                                  : 'hover:bg-primary/5'
                                } ${dragOverIndex === index ? 'bg-primary/20 border-primary' : ''
                                }`}
                              draggable={isOrderingMode}
                              onDragStart={(e) => isOrderingMode && handleDragStart(e, term)}
                              onDragOver={(e) => isOrderingMode && handleDragOver(e, index)}
                              onDragLeave={isOrderingMode ? handleDragLeave : undefined}
                              onDrop={(e) => isOrderingMode && handleDrop(e, index)}
                              onDragEnd={isOrderingMode ? handleDragEnd : undefined}
                            >
                              <td className="p-4">
                                <div className="flex items-center justify-center">
                                  <span className="text-sm font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full min-w-[2rem] text-center">
                                    {index + 1}
                                  </span>
                                </div>
                              </td>
                              {isOrderingMode && (
                                <td className="p-4">
                                  <div className="flex items-center gap-2">
                                    <GripVertical className="w-5 h-5 text-muted-foreground cursor-move" />
                                    <span className="text-sm font-medium text-muted-foreground">{index + 1}</span>
                                  </div>
                                </td>
                              )}
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center">
                                    <FileText className="w-5 h-5 text-primary" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{term.title}</p>
                                    <p className="text-xs text-muted-foreground">{term.type}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#1F56A3]/10 text-[#1F56A3] dark:bg-[#1F56A3]/30 dark:text-[#1F56A3]">
                                  {term.version}
                                </span>
                              </td>
                              {/* <td className="p-4">
                                <div className="flex items-center gap-2 text-sm">
                                  <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                                  <span>{new Date(term.effectiveDate).toLocaleDateString()}</span>
                                </div>
                              </td> */}
                              <td className="p-4">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{formatDistanceToNow(new Date(term.lastUpdated), { addSuffix: true })}</span>
                                </div>
                              </td>
                              <td className="p-4 text-center">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 uppercase rounded-full text-xs font-semibold shadow-sm ${term.status === "Active"
                                      ? "bg-[#1F56A3]/10 text-[#1F56A3] dark:bg-[#1F56A3]/30 dark:text-[#1F56A3]"
                                      : "bg-[#7A7B7B]/10 text-[#7A7B7B] dark:bg-[#7A7B7B]/30 dark:text-[#7A7B7B]"
                                    }`}
                                >
                                  <div className={`w-1.5 h-1.5 rounded-full ${term.status === "Active" ? "bg-[#1F56A3]" : "bg-[#7A7B7B]"
                                    }`}></div>
                                  {term.status.toUpperCase()}
                                </span>
                              </td>
                              {!isOrderingMode && (
                                <td className="p-4">
                                  <div className="flex items-center justify-center gap-1">
                                    <button
                                      onClick={() => handleView(term)}
                                      className="p-2 hover:bg-[#1F56A3]/10 dark:hover:bg-[#1F56A3]/30 rounded-lg transition-all duration-200 group/btn"
                                      title="View Details"
                                    >
                                      <Eye className="w-4 h-4 text-[#1F56A3] group-hover/btn:scale-110 transition-transform" />
                                    </button>
                                    <button
                                      onClick={() => handleEdit(term)}
                                      className="p-2 hover:bg-[#1F56A3]/10 dark:hover:bg-[#1F56A3]/30 rounded-lg transition-all duration-200 group/btn"
                                      title="Edit"
                                    >
                                      <Edit className="w-4 h-4 text-[#1F56A3] group-hover/btn:scale-110 transition-transform" />
                                    </button>
                                    {term.status === "Active" && (
                                      <button
                                        onClick={() => handleArchive(term.id)}
                                        className="p-2 hover:bg-[#FFC20E]/10 dark:hover:bg-[#FFC20E]/30 rounded-lg transition-all duration-200 group/btn"
                                        title="Archive"
                                      >
                                        <Archive className="w-4 h-4 text-orange-600 group-hover/btn:scale-110 transition-transform" />
                                      </button>
                                    )}
                                    {term.status === "Archived" && (
                                      <button
                                        onClick={() => handleActivate(term.id)}
                                        className="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                                        title="Activate"
                                      >
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Version History Tab */}
                {activeTab === "history" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <History className="w-5 h-5 text-primary" />
                        Version History
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold bg-[#FFC20E]/10 text-[#FFC20E]">
                          Coming Soon
                        </span>
                        <p className="text-sm text-muted-foreground">{versionHistory.length} versions</p>
                      </div>
                    </div>

                    {/* Original Version History Content */}
                    <div className="space-y-3">
                      {versionHistory.map((version) => {
                        const compliance = complianceTerms.find(t => t.id === version.complianceId);
                        return (
                          <div key={version.id} className="bg-card border rounded-xl p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${version.status === "Active" ? "bg-emerald-500" : "bg-gray-400"
                                      }`}></div>
                                    <p className="font-bold text-lg">Version {version.version}</p>
                                  </div>
                                  <span
                                    className={`text-xs px-3 py-1 uppercase rounded-full font-semibold ${version.status === "Active"
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                        : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                                      }`}
                                  >
                                    {version.status.toUpperCase()}
                                  </span>
                                </div>

                                <p className="text-sm font-medium text-foreground mb-1">{compliance?.title}</p>
                                <p className="text-sm text-muted-foreground mb-3">{version.description}</p>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>Effective: {new Date(version.effectiveDate).toLocaleDateString()}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5" />
                                    <span>By: {version.modifiedBy}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{formatDistanceToNow(new Date(version.lastUpdated), { addSuffix: true })}</span>
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => {
                                  const comp = complianceTerms.find(t => t.id === version.complianceId);
                                  if (comp) handleView(comp);
                                }}
                                className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                title="View Full Document"
                              >
                                <Eye className="w-4 h-4 text-primary" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Coming Soon Overlay */}
                    <div className="text-center py-12 border-2 border-dashed border-[#1F56A3]/20 rounded-xl bg-gradient-to-br from-[#F8F9FA] to-white mt-4">
                      <History className="w-16 h-16 text-[#1F56A3]/30 mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-[#192B42] mb-2">Version History Feature</h4>
                      <p className="text-[#7A7B7B] mb-6 max-w-md mx-auto">
                        Track and manage different versions of compliance terms, including changes, effective dates, and modification history.
                      </p>
                      <div className="flex items-center justify-center gap-2 text-sm text-[#1F56A3] font-medium">
                        <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
                        This feature will be available soon
                      </div>
                    </div>
                  </div>
                )}

                {/* Agent Logs Tab */}
                {activeTab === "logs" && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <Users className="w-5 h-5 text-primary" />
                          User Acceptance History
                        </h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-sm text-muted-foreground">
                          Page {acceptanceHistoryPagination.page} of {acceptanceHistoryPagination.totalPages} • {acceptanceHistoryPagination.total} total records
                        </p>
                        <button
                          onClick={handleExport}
                          className="bg-gradient-to-r from-emerald-600 to-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
                        >
                          <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
                          Export Logs
                        </button>
                      </div>
                    </div>

                    {/* Loading Indicator */}
                    {(isLoadingAcceptanceHistory || isLoadingActivityLogs) && (
                      <div className="bg-[#1F56A3]/10 border border-[#1F56A3]/30 text-[#1F56A3] px-4 py-3 rounded-xl flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{isLoadingAcceptanceHistory ? "Loading acceptance history..." : "Loading activity logs..."}</span>
                      </div>
                    )}

                    {/* Collapsible Filters for Acceptance History */}
                    <div className="bg-card border rounded-2xl shadow-sm">
                      {/* Filter Header */}
                      <button
                        onClick={() => setAgentLogsCollapsed(!agentLogsCollapsed)}
                        className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-muted/50 transition-colors rounded-t-2xl focus:outline-none"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                            <Filter className="w-5 h-5 text-primary" />
                          </div>
                          <div className="text-left">
                            <h3 className="text-lg font-semibold text-foreground">Filter History</h3>
                            <p className="text-xs text-muted-foreground">
                              {Object.entries(logFilters).filter(([key, value]) => value).length > 0 || searchTerm
                                ? `${Object.entries(logFilters).filter(([key, value]) => value).length + (searchTerm ? 1 : 0)} filters active`
                                : "No filters applied"
                              }
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {(Object.entries(logFilters).filter(([key, value]) => value).length > 0 || searchTerm) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                resetFilters();
                              }}
                              className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md border border-border hover:bg-muted transition-colors"
                            >
                              Clear All
                            </button>
                          )}
                          <div className="p-1 rounded-md hover:bg-muted transition-colors">
                            {agentLogsCollapsed ? (
                              <ChevronDown className="w-5 h-5 text-muted-foreground" />
                            ) : (
                              <ChevronUp className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      </button>

                      {/* Filter Content */}
                      <div className={`transition-all duration-300 ease-in-out ${agentLogsCollapsed ? 'max-h-0 overflow-hidden' : 'max-h-[1000px] overflow-visible'
                        }`}>
                        <div className="px-4 sm:px-6 pb-4 sm:pb-6 bg-gradient-to-r from-muted/30 via-muted/20 to-transparent">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Search */}
                            <div className="space-y-2">
                              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <Search className="w-3.5 h-3.5" />
                                Search
                              </label>
                              <Input
                                type="text"
                                placeholder="Search by agent name or email..."
                                value={searchTerm}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                Start Date
                              </label>
                              <input
                                type="date"
                                value={logFilters.startDate || ""}
                                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                max={new Date().toISOString().split("T")[0]}
                                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 transition-all"
                              />
                            </div>

                            {/* End Date */}
                            <div className="space-y-2">
                              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                End Date
                              </label>
                              <input
                                type="date"
                                value={logFilters.endDate || ""}
                                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                min={logFilters.startDate || undefined}
                                max={new Date().toISOString().split("T")[0]}
                                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 transition-all"
                              />
                            </div>
                          </div>

                          {/* <div className="flex justify-end mt-4">
                            <button
                              onClick={resetFilters}
                              className="text-muted-foreground border border-blue-400 bg-blue-400/10 hover:text-blue-400 hover:bg-blue-400/10 transition-all px-4 py-2 rounded-lg text-sm"
                            >
                              Reset Filters
                            </button>
                          </div> */}
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gradient-to-r from-primary/5 via-primary/2 to-muted/30 border-b border-border">
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Agent</th>
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Compliance</th>
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Version</th>
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Accepted On</th>
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">IP Address</th>
                              <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Status</th>
                              <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {userAcceptanceHistory.length > 0 ? (
                              userAcceptanceHistory.map((log: any, index: number) => (
                                <tr key={log.id} className="border-b border-border/50 last:border-b-0 hover:bg-primary/3 transition-all duration-200 group">
                                  <td className="p-4">
                                    <div className="flex items-center gap-3">
                                      <div className="relative">
                                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center font-semibold text-primary shadow-sm border border-primary/10">
                                          {log.agentName.split(' ').map((n: any) => n[0]).join('').toUpperCase()}
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-background"></div>
                                      </div>
                                      <div className="flex-1">
                                        <p className="font-semibold text-foreground text-sm">{log.agentName}</p>
                                        <p className="text-xs text-muted-foreground font-medium">{log.email}</p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-xl flex items-center justify-center border border-blue-500/20">
                                        <Shield className="w-5 h-5 text-blue-600" />
                                      </div>
                                      <div>
                                        <span className="text-sm font-semibold text-foreground">{log.complianceType}</span>
                                        <div className="text-xs text-muted-foreground mt-0.5">Compliance</div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center gap-2">
                                      <div className="px-3 py-1.5 bg-gradient-to-r from-violet-500/10 to-purple-500/5 rounded-lg border border-violet-500/20">
                                        <span className="text-sm font-bold text-violet-700 dark:text-violet-400">v{log.version}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-muted-foreground" />
                                        <span className="text-sm font-semibold text-foreground">
                                          {new Date(log.acceptedOn).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                          })}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                                        <span className="text-xs text-muted-foreground font-medium">
                                          {new Date(log.acceptedOn).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                          })}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                      <span className="text-sm font-mono text-foreground font-medium">{log.ipAddress}</span>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-500/10 to-green-500/5 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                        {log.status}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center justify-center">
                                      <button
                                        onClick={() => {
                                          setSelectedLog(log);
                                          setLogDetailsModalOpen(true);
                                        }}
                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-primary/10 to-primary/5 text-primary hover:from-primary hover:to-primary hover:text-primary-foreground border border-primary/20 hover:border-primary transition-all duration-200 shadow-sm hover:shadow-md group"
                                      >
                                        <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                        View Details
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan={7} className="p-12 text-center">
                                  <div className="flex flex-col items-center gap-6">
                                    <div className="w-20 h-20 bg-gradient-to-br from-muted/30 to-muted/10 rounded-2xl flex items-center justify-center border border-border/50">
                                      <Users className="w-10 h-10 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-2">
                                      <h3 className="text-xl font-bold text-foreground">No Acceptance History Found</h3>
                                      <p className="text-muted-foreground max-w-md mx-auto">
                                        No agent acceptance records match your current filters. Try adjusting your search criteria or date range.
                                      </p>
                                    </div>
                                    <button
                                      onClick={resetFilters}
                                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl font-semibold hover:shadow-lg transition-all"
                                    >
                                      <Filter className="w-4 h-4" />
                                      Clear Filters
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Pagination Controls */}
                    {acceptanceHistoryPagination.totalPages > 1 && (
                      <div className="p-5 border-t bg-gradient-to-r from-muted/30 to-muted/50">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="text-sm text-muted-foreground font-medium">
                            Page{" "}
                            <span className="text-foreground font-semibold">
                              {acceptanceHistoryPagination.page}
                            </span>{" "}
                            of{" "}
                            <span className="text-foreground font-semibold">
                              {acceptanceHistoryPagination.totalPages}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleAcceptanceHistoryPageChange(1)}
                              disabled={acceptanceHistoryPagination.page === 1}
                              className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            >
                              First
                            </button>
                            <button
                              onClick={() =>
                                handleAcceptanceHistoryPageChange(
                                  Math.max(1, acceptanceHistoryPagination.page - 1)
                                )
                              }
                              disabled={acceptanceHistoryPagination.page === 1}
                              className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                              <ChevronLeft className="w-4 h-4" />
                              Previous
                            </button>

                            {/* Page numbers */}
                            <div className="hidden sm:flex items-center gap-1">
                              {Array.from(
                                { length: Math.min(5, acceptanceHistoryPagination.totalPages) },
                                (_, i) => {
                                  let pageNum;
                                  if (acceptanceHistoryPagination.totalPages <= 5) {
                                    pageNum = i + 1;
                                  } else if (acceptanceHistoryPagination.page <= 3) {
                                    pageNum = i + 1;
                                  } else if (acceptanceHistoryPagination.page >= acceptanceHistoryPagination.totalPages - 2) {
                                    pageNum = acceptanceHistoryPagination.totalPages - 4 + i;
                                  } else {
                                    pageNum = acceptanceHistoryPagination.page - 2 + i;
                                  }
                                  return (
                                    <button
                                      key={pageNum}
                                      onClick={() => handleAcceptanceHistoryPageChange(pageNum)}
                                      className={`w-10 h-10 rounded-lg font-semibold transition-all ${acceptanceHistoryPagination.page === pageNum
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
                              onClick={() =>
                                handleAcceptanceHistoryPageChange(
                                  Math.min(acceptanceHistoryPagination.totalPages, acceptanceHistoryPagination.page + 1)
                                )
                              }
                              disabled={acceptanceHistoryPagination.page === acceptanceHistoryPagination.totalPages}
                              className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                              Next
                              <ChevronRight className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleAcceptanceHistoryPageChange(acceptanceHistoryPagination.totalPages)}
                              disabled={acceptanceHistoryPagination.page === acceptanceHistoryPagination.totalPages}
                              className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                            >
                              Last
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                )}
              </div>
            </div>
          </div>
        </main>
      </DashboardLayout>

      {/* View Compliance Modal */}
      {viewModalOpen && selectedComplianceLocal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl p-6 max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-foreground flex items-center gap-3">
                  <FileText className="w-7 h-7 text-primary" />
                  {selectedComplianceLocal.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{selectedComplianceLocal.type} • Version {selectedComplianceLocal.version}</p>
              </div>
              <button
                onClick={() => {
                  setViewModalOpen(false);
                  setSelectedComplianceLocal(null);
                }}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-xl">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Status</p>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${selectedComplianceLocal.status === "Active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-gray-100 text-gray-700"
                    }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${selectedComplianceLocal.status === "Active" ? "bg-emerald-500" : "bg-gray-500"
                      }`}></div>
                    {selectedComplianceLocal.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Effective Date</p>
                  <p className="font-semibold text-foreground">{new Date(selectedComplianceLocal.effectiveDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Last Updated</p>
                  <p className="font-semibold text-foreground">{formatDistanceToNow(new Date(selectedComplianceLocal.lastUpdated), { addSuffix: true })}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Modified By</p>
                  <p className="font-semibold text-foreground">{selectedComplianceLocal.modifiedBy}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-foreground mb-3">Description</h4>
                <div
                  className="prose prose-sm max-w-none text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: selectedComplianceLocal.description }}
                />
              </div>

              {selectedComplianceLocal.keyPoints && selectedComplianceLocal.keyPoints.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground mb-3">Key Points</h4>
                  <ul className="space-y-2">
                    {selectedComplianceLocal.keyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedComplianceLocal.referenceUrl && (
                <div>
                  <h4 className="font-semibold text-foreground mb-3">Reference</h4>
                  <a
                    href={selectedComplianceLocal.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{selectedComplianceLocal.referenceUrl}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mt-6 pt-6 border-t">
              <div className="flex gap-3">
                {selectedComplianceLocal.status === "Active" ? (
                  <button
                    onClick={() => {
                      handleArchive(selectedComplianceLocal.id);
                      setViewModalOpen(false);
                      setSelectedComplianceLocal(null);
                    }}
                    className="px-6 py-2 border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-xl font-semibold transition-colors flex items-center gap-2"
                  >
                    <Archive className="w-4 h-4" />
                    Archive
                  </button>
                ) : (
                  <button
                    onClick={async () => {
                      await handleActivate(selectedComplianceLocal.id);
                      setViewModalOpen(false);
                      setSelectedComplianceLocal(null);
                    }}
                    className="px-6 py-2 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl font-semibold transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Activate
                  </button>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setViewModalOpen(false);
                    setSelectedComplianceLocal(null);
                  }}
                  className="px-6 py-2 border rounded-xl font-semibold hover:bg-muted transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleEdit(selectedComplianceLocal);
                    setViewModalOpen(false);
                  }}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Log Details Modal */}
      {logDetailsModalOpen && selectedLog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-foreground flex items-center gap-3">
                  <Eye className="w-7 h-7 text-primary" />
                  Acceptance Log Details
                </h3>
                <p className="text-sm text-muted-foreground mt-1">Detailed information about this compliance acceptance</p>
              </div>
              <button
                onClick={() => {
                  setLogDetailsModalOpen(false);
                  setSelectedLog(null);
                }}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Agent Information */}
              <div className="bg-muted/30 rounded-xl p-4">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Agent Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Name</p>
                    <p className="font-semibold text-foreground">{selectedLog.agentName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Email</p>
                    <p className="font-semibold text-foreground">{selectedLog.email}</p>
                  </div>
                </div>
              </div>

              {/* Compliance Information */}
              <div className="bg-muted/30 rounded-xl p-4">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  Compliance Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Compliance Type</p>
                    <p className="font-semibold text-foreground">{selectedLog.complianceType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Version Accepted</p>
                    <p className="font-semibold text-foreground font-mono">{selectedLog.version}</p>
                  </div>
                </div>
              </div>

              {/* Acceptance Details */}
              <div className="bg-muted/30 rounded-xl p-4">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  Acceptance Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Accepted On</p>
                    <p className="font-semibold text-foreground">
                      {new Date(selectedLog.acceptedOn).toLocaleDateString()} at {new Date(selectedLog.acceptedOn).toLocaleTimeString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">IP Address</p>
                    <p className="font-semibold text-foreground font-mono">{selectedLog.ipAddress}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Status</p>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 uppercase rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                      {selectedLog.status.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Acceptance ID</p>
                    <p className="font-semibold text-foreground font-mono">{selectedLog.id}</p>
                  </div>
                </div>
              </div>

              {/* Timestamp Information */}
              <div className="bg-muted/30 rounded-xl p-4">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Timestamp Information
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Full Date & Time:</span>
                    <span className="text-sm font-mono text-foreground">
                      {new Date(selectedLog.acceptedOn).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Relative Time:</span>
                    <span className="text-sm text-foreground">
                      {formatDistanceToNow(new Date(selectedLog.acceptedOn), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
              <button
                onClick={() => {
                  setLogDetailsModalOpen(false);
                  setSelectedLog(null);
                }}
                className="px-6 py-2 border rounded-xl font-semibold hover:bg-muted transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Compliance Modal */}
      {addEditModalOpen && editingCompliance && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl p-6 max-w-4xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <h3 className="text-2xl font-bold text-foreground">
                {editingCompliance.id ? "Edit Compliance" : "Add New Compliance"}
              </h3>
              <button
                onClick={() => {
                  setAddEditModalOpen(false);
                  setEditingCompliance(null);
                  setFormErrors({});
                }}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Compliance Type */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Compliance Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={editingCompliance.type || "TCPA"}
                  onChange={(e) => setEditingCompliance({ ...editingCompliance, type: e.target.value as any })}
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                >
                  <option value="TCPA">TCPA (Telephone Consumer Protection Act)</option>
                  <option value="National DNC">National DNC Registry Compliance</option>
                  <option value="Internal DNC">Internal DNC Policy</option>
                  <option value="Other">Other</option>
                </select>
                {formErrors.type && <p className="text-red-500 text-xs mt-1">{formErrors.type}</p>}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Compliance Title <span className="text-red-500">*</span>
                </label>
                <Input
                  ref={titleInputRef}
                  name="title"
                  value={editingCompliance.title || ""}
                  onChange={(e) => {
                    // Remove special characters, allow only letters and spaces
                    const filteredValue = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                    setEditingCompliance({ ...editingCompliance, title: filteredValue });
                  }}
                  placeholder="e.g., TCPA Compliance"
                  className="w-full"
                />
                {formErrors.title && <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>}
              </div>

              {/* Version & Effective Date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Version Number <span className="text-red-500">*</span>
                  </label>
                  <Input
                    ref={versionInputRef}
                    name="version"
                    value={editingCompliance.version || ""}
                    onChange={(e) => setEditingCompliance({ ...editingCompliance, version: e.target.value })}
                    placeholder="e.g., 1.0"
                    className="w-full"
                  />
                  {formErrors.version && <p className="text-red-500 text-xs mt-1">{formErrors.version}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Effective Date <span className="text-red-500">*</span>
                  </label>
                  <Input
                    ref={effectiveDateInputRef}
                    name="effectiveDate"
                    type="date"
                    value={editingCompliance.effectiveDate || ""}
                    onChange={(e) => setEditingCompliance({ ...editingCompliance, effectiveDate: e.target.value })}
                    className="w-full"
                  />
                  {formErrors.effectiveDate && <p className="text-red-500 text-xs mt-1">{formErrors.effectiveDate}</p>}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <RichTextEditor
                  ref={descriptionInputRef}
                  value={editingCompliance.description || ""}
                  onChange={(value: any) => setEditingCompliance({ ...editingCompliance, description: value })}
                  placeholder="Enter compliance description..."
                  rows={4}
                  className={formErrors.description ? "border-red-500" : ""}
                />
                {formErrors.description && <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>}
              </div>

              {/* Key Points - Commented out for now */}
              {/* <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Key Points</label>
                {(editingCompliance.keyPoints || [""]).map((point, idx) => (
                  <div key={idx} className="flex items-center gap-2 mb-2">
                    <Input
                      value={point}
                      onChange={(e) => {
                        const newPoints = [...(editingCompliance.keyPoints || [""])];
                        newPoints[idx] = e.target.value;
                        setEditingCompliance({ ...editingCompliance, keyPoints: newPoints });
                      }}
                      placeholder={`Key point ${idx + 1}`}
                      className="flex-1"
                    />
                    {idx > 0 && (
                      <button
                        onClick={() => {
                          const newPoints = editingCompliance.keyPoints?.filter((_, i) => i !== idx);
                          setEditingCompliance({ ...editingCompliance, keyPoints: newPoints });
                        }}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newPoints = [...(editingCompliance.keyPoints || [""]), ""];
                    setEditingCompliance({ ...editingCompliance, keyPoints: newPoints });
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Key Point
                </button>
              </div> */}

              {/* Reference URL */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Reference URL</label>
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-muted-foreground" />
                  <Input
                    ref={referenceUrlInputRef}
                    type="url"
                    name="referenceUrl"
                    value={editingCompliance.referenceUrl || ""}
                    onChange={(e) => setEditingCompliance({ ...editingCompliance, referenceUrl: e.target.value })}
                    placeholder="https://example.com/compliance"
                    className="flex-1"
                  />
                </div>
                {formErrors.referenceUrl && <p className="text-red-500 text-xs mt-1">{formErrors.referenceUrl}</p>}
              </div>

              {/* Status */}
              {/* <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Status</label>
                <select
                  value={editingCompliance.status || "Active"}
                  onChange={(e) => setEditingCompliance({ ...editingCompliance, status: e.target.value as any })}
                  className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                >
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div> */}
            </div>

            <div className="flex justify-between items-center gap-3 mt-6 pt-6 border-t">
              <button
                onClick={handlePreview}
                className="px-6 py-2 border border-primary text-primary rounded-xl font-semibold hover:bg-primary/10 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Preview
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setAddEditModalOpen(false);
                    setEditingCompliance(null);
                    setFormErrors({});
                  }}
                  className="px-6 py-2 border rounded-xl font-semibold hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Compliance
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewModalOpen && editingCompliance && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <h3 className="text-2xl font-bold text-foreground">Preview</h3>
              <button
                onClick={() => setPreviewModalOpen(false)}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6 border rounded-xl p-6 bg-muted/20">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">{editingCompliance.title}</h2>
                <p className="text-sm text-muted-foreground">Version {editingCompliance.version}</p>
              </div>

              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: editingCompliance.description || "" }}
              />

              {editingCompliance.keyPoints && editingCompliance.keyPoints.filter(p => p.trim()).length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground mb-3">Key Requirements:</h4>
                  <ul className="space-y-2">
                    {editingCompliance.keyPoints.filter(p => p.trim()).map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {editingCompliance.referenceUrl && (
                <div className="pt-4 border-t">
                  <a
                    href={editingCompliance.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Learn more about this compliance requirement
                  </a>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setPreviewModalOpen(false)}
                className="px-6 py-2 border rounded-xl font-semibold hover:bg-muted transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Archive Confirmation Dialog */}
      {archiveConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                <Archive className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground mb-2">Archive Compliance Term?</h3>
                <p className="text-sm text-muted-foreground">
                  This compliance term will be archived and removed from the active list. You can reactivate it anytime.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setArchiveConfirm(null)}
                className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmArchive}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center gap-2"
              >
                <Archive className="w-4 h-4" />
                Archive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Activate Confirmation Dialog */}
      {activateConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-xl w-full mx-4 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-primary/80 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Activate Compliance Term?</h3>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="bg-muted/50 border border-muted rounded-xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 bg-primary/20 rounded-full flex-shrink-0 mt-0.5">
                    <AlertCircle className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1">
                      Important Action
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Activating this compliance term will immediately notify all users who haven't accepted it yet.
                    </p>
                  </div>
                </div>
              </div>

              {/* Effects Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-primary/10 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground text-sm">User Notifications</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    All agents and sub-admins will receive immediate notifications to accept the terms
                  </p>
                </div>

                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-primary/10 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground text-sm">Access Control</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Users must accept before accessing dashboard and performing actions
                  </p>
                </div>

                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-primary/10 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground text-sm">Popup Notifications</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Popup will appear on next login requiring acknowledgment
                  </p>
                </div>

                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-primary/10 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground text-sm">Compliance Tracking</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Acceptance logged with IP address and timestamp for records
                  </p>
                </div>
              </div>

              {/* Tip Box */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 bg-primary/10 rounded-full flex-shrink-0 mt-0.5">
                    <AlertCircle className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground mb-1 text-sm">
                      💡 Pro Tip
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Ensure the compliance term content is finalized before activating. Users will see the current version when they accept.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="bg-muted/30 px-6 py-4 border-t border-border">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setActivateConfirm(null)}
                  className="px-5 py-2.5 border border-border bg-background text-foreground rounded-lg font-semibold hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmActivate}
                  className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Activate & Notify Users
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
