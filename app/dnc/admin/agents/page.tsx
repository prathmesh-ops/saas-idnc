//@ts-nocheck
"use client";

import { useState, useEffect, useMemo, useCallback, memo, lazy, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Eye,
  Edit,
  UserX,
  UserCheck,
  Users,
  Activity,
  TrendingUp,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Upload,
  Download,
  FileSpreadsheet,
  X,
  XCircle,
  ChevronDown,
  ChevronUp,
  Settings,
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import StatCard from "@/components/admin/stat-card";
import {
  GlobalFilter,
  GlobalFilterState,
} from "@/components/admin/global-filter";
import {
  AgentFormValues,
  emptyAgentValues,
} from "@/components/admin/agent-sidebar";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import { AIInsightsButton } from "@/components/admin/ai-insights-button";
import { AIInsightsSheet } from "@/components/admin/ai-insights-sheet";
import { AgentAIInsights } from "@/components/admin/agent-ai-insights";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppDispatch, useDashboardStats } from "@/redux/hooks/useRedux";
import { fetchAdminStats } from "@/redux/actions/adminActions";
import { useAdminPermissions } from "@/hooks/useAdminPermissions";
// Import service statically since it's used on every page load
import dncAgentsService from "@/services/dncAgentsService";

// Dynamic imports for heavy components
const AgentSidebar = lazy(() => import("@/components/admin/agent-sidebar").then(m => ({ default: m.AgentSidebar })));

interface Agent {
  id: string;
  agent_id: string;
  agent_name: string;
  email: string;
  phone?: string;
  dnc_count: number;
  last_activity: string;
  status?: "active" | "inactive";
  compliance_accepted: boolean;
  created_at: string;
  updated_at: string;
}

function AgentManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);

  // Defer useSearchParams usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  const { tenant } = useTenant();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAgents, setTotalAgents] = useState(0);
  const {
    statistics,
    recentActivity,
    agentPerformance,
    dncTrendData,
    agentActivityData,
    error,
  } = useDashboardStats();
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">(
    "add"
  );
  const [editValues, setEditValues] = useState<AgentFormValues | undefined>(
    undefined
  );
  const [preserveFormValues, setPreserveFormValues] = useState<
    AgentFormValues | undefined
  >(undefined);
  const [pageLimit, setPageLimit] = useState(10);

  // Dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [agentToUpdate, setAgentToUpdate] = useState<Agent | null>(null);
  const [statusAction, setStatusAction] = useState<"activate" | "deactivate">(
    "deactivate"
  );

  // AI Insights state
  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);
  const { canAccess } = useAdminPermissions();

  // Collapsible Filters state
  const [filtersCollapsed, setFiltersCollapsed] = useState(true);

  // Bulk Import state
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [csvPreview, setCsvPreview] = useState<Array<any>>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [importResults, setImportResults] = useState<{
    total: number;
    successful: number;
    failed: number;
    duplicates: number;
    successList?: Array<{ email: string; agentName: string }>;
    failedList?: Array<{ email: string; agentName: string; reason: string }>;
    duplicatesList?: Array<{
      email: string;
      agentName: string;
      reason: string;
    }>;
  } | null>(null);
  const dispatch = useAppDispatch();
  const [loadingModal, setLoadingModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  // Filter state - Initialize from URL params or defaults
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>(() => {
    // Try to restore filters from URL params
    const search = searchParams.get("search") || "";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";
    const agentFilter = searchParams.get("agentFilter") || "all";
    const statusFilter = searchParams.get("statusFilter") || "all";

    return {
      search,
      startDate,
      endDate,
      agentFilter,
      statusFilter,
    };
  });

  const fetchAgents = useCallback(async () => {
    try {
      setLoading(true);
      // Build filter params for API
      const filterParams = {
        search: globalFilters.search || undefined,
        status:
          globalFilters.statusFilter !== "all"
            ? globalFilters.statusFilter
            : undefined,
        startDate: globalFilters.startDate || undefined,
        endDate: globalFilters.endDate || undefined,
        agentId:
          globalFilters.agentFilter !== "all"
            ? globalFilters.agentFilter
            : undefined,
      };

      const response = await dncAgentsService.getAgents(
        currentPage,
        pageLimit,
        filterParams
      );

      // Map API response to component interface
      const mappedAgents: Agent[] = (response.data || []).map((agent: any) => ({
        id: agent.id.toString(),
        agent_id: agent.id,
        agent_name: `${agent.first_name} ${agent.last_name}`,
        email: agent.email,
        phone: agent.phone || "-",
        dnc_count: agent.dnc_count || 0,
        last_activity: agent.updated_at,
        status: (agent.is_active ? "active" : "inactive") as
          | "active"
          | "inactive",
        compliance_accepted: agent.compliance_completed, // API doesn't provide this yet
        created_at: agent.created_at,
        updated_at: agent.updated_at,
      }));

      setAgents(mappedAgents);
      setTotalPages(response.pagination.totalPages);
      setTotalAgents(response.pagination.total);
    } catch (error) {
      toast.error("Failed to load agents");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageLimit, globalFilters.search, globalFilters.statusFilter, globalFilters.startDate, globalFilters.endDate, globalFilters.agentFilter]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    // Only add non-default filter values to URL
    if (globalFilters.search) params.set("search", globalFilters.search);
    if (globalFilters.startDate)
      params.set("startDate", globalFilters.startDate);
    if (globalFilters.endDate) params.set("endDate", globalFilters.endDate);
    if (globalFilters.agentFilter && globalFilters.agentFilter !== "all")
      params.set("agentFilter", globalFilters.agentFilter);
    if (globalFilters.statusFilter && globalFilters.statusFilter !== "all")
      params.set("statusFilter", globalFilters.statusFilter);

    // Update URL without causing page reload
    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }, [globalFilters]);

  // Trigger data load on mount, page change, limit change, and filter changes
  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  // Defer non-critical stats fetch to after initial render for faster page load
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchAdminStats());
    }, 0);
    return () => clearTimeout(timer);
  }, [dispatch]);
  
  // Handlers with useCallback to prevent unnecessary re-renders
  const handleAddAgent = useCallback(() => {
    setEditValues(emptyAgentValues);
    setSidebarMode("add");
    setSidebarOpen(true);
  }, []);

  const handlePageLimitChange = useCallback((newLimit: string) => {
    setPageLimit(parseInt(newLimit));
    setCurrentPage(1); // Reset to first page when changing page limit
  }, []);

  const handleViewAgent = useCallback((agent: Agent) => {
    setEditValues({
      id: agent.id,
      agent_name: agent.agent_name,
      email: agent.email,
      phone: agent.phone,
      status: agent.status || "active",
    });
    setSidebarMode("view");
    setSidebarOpen(true);
  }, []);

  const handleEditAgent = useCallback((agent: Agent) => {
    setEditValues({
      id: agent.id,
      agent_name: agent.agent_name,
      email: agent.email,
      phone: agent.phone,
      status: agent.status || "active",
    });
    setSidebarMode("edit");
    setSidebarOpen(true);
  }, []);

  const handleToggleBulkImport = useCallback(() => {
    setBulkImportOpen(true);
  }, []);

  const handleToggleFilters = useCallback(() => {
    setFiltersCollapsed(prev => !prev);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleFirstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const handleLastPage = useCallback(() => {
    setCurrentPage(totalPages);
  }, [totalPages]);

  // Handle edit parameter from URL
  useEffect(() => {
    const editId = searchParams.get("edit");
    if (editId && agents.length > 0) {
      const agentToEdit = agents.find((agent) => agent.id === editId);
      if (agentToEdit) {
        handleEditAgent(agentToEdit);
        // Clear the edit parameter from URL
        router.replace("/dnc/admin/agents", { scroll: false });
      }
    }
  }, [searchParams, agents, handleEditAgent, router]);
  
  // Debounced filter effect - refetch when filters change
  useEffect(() => {
    // Reset to page 1 when filters change
    setCurrentPage(1);
  }, [globalFilters]);

  // Use overall statistics from API instead of calculating from current page
  const stats = useMemo(() => {
    return {
      totalAgents: statistics?.totalAgents?.count || totalAgents,
      activeAgents: statistics?.totalAgents?.activeCount || 0,
      inactiveAgents: statistics?.totalAgents?.inactiveCount || 0,
      recentActivityCount: statistics?.activeToday?.count || 0,
    };
  }, [statistics, totalAgents]);

  // Agents are now filtered by API, so we just use the agents directly
  const filteredAgents = useMemo(() => {
    return agents;
  }, [agents]);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return !!(
      globalFilters.search ||
      globalFilters.startDate ||
      globalFilters.endDate ||
      (globalFilters.statusFilter && globalFilters.statusFilter !== "all") ||
      (globalFilters.agentFilter && globalFilters.agentFilter !== "all")
    );
  }, [globalFilters]);

  const handleDeactivateAgent = useCallback((agent: Agent) => {
    setAgentToUpdate(agent);
    setStatusAction("deactivate");
    setStatusDialogOpen(true);
  }, []);

  const handleActivateAgent = useCallback((agent: Agent) => {
    setAgentToUpdate(agent);
    setStatusAction("activate");
    setStatusDialogOpen(true);
  }, []);

  const confirmStatusChange = useCallback(async () => {
    setLoadingModal(true);
    if (!agentToUpdate) return;

    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );

      const newStatus = statusAction === "activate";
      const data: any = {
        status: newStatus ? "active" : "inactive",
      };
      // Update agent status - use correct API method
      if (statusAction === "activate") {
        await dncAgentsService.activateAgent(parseInt(agentToUpdate.id), data);
      } else {
        await dncAgentsService.deactivateAgent(
          parseInt(agentToUpdate.id),
          data
        );
      }

      toast.success(
        `Agent ${statusAction === "activate" ? "activated" : "deactivated"
        } successfully`
      );
      await fetchAgents(); // Refresh list

      setStatusDialogOpen(false);
      setAgentToUpdate(null);
    } catch (error: any) {
      toast.error(error.message || `Failed to ${statusAction} agent`);
    }
    setLoadingModal(false);
  }, [agentToUpdate, statusAction, fetchAgents]);

  const handleSaveAgent = useCallback(async (values: AgentFormValues) => {
    setLoadingModal(true);

    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );

      if (sidebarMode === "add") {
        // Create new agent
        await dncAgentsService.createAgent({
          agentName: values.agent_name,
          email: values.email,
          phone: values.phone,
          password: "TempPassword123!", // TODO: Generate or prompt for password
        });

        toast.success("Agent created successfully. Activation email sent.");
        await fetchAgents(); // Refresh list
        setSidebarOpen(false);
        // Clear preserved values on success
        setPreserveFormValues(undefined);
      } else if (sidebarMode === "edit") {
        // Update existing agent
        await dncAgentsService.updateAgent(parseInt(values.id || "0"), {
          agentName: values.agent_name,
          phone: values.phone,
          status: values.status,
        });

        toast.success("Agent updated successfully.");
        await fetchAgents(); // Refresh list
        setSidebarOpen(false);
        // Clear preserved values on success
        setPreserveFormValues(undefined);
      }
    } catch (error: any) {
      // Preserve the form values for retry
      setPreserveFormValues(values);

      // Handle specific error messages
      let errorMessage = "Failed to save agent";
      let fieldError = null;

      // Extract error message from different possible formats
      let errorMsg = error.message;
      if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else if (error.data?.message) {
        errorMsg = error.data.message;
      }


      if (errorMsg) {
        if (
          errorMsg.toLowerCase().includes("email already exists") ||
          errorMsg.toLowerCase().includes("duplicate")
        ) {
          errorMessage = "Email already exists";
          fieldError = { email: "This email is already registered" };
        } else if (
          errorMsg.toLowerCase().includes("email") &&
          errorMsg.toLowerCase().includes("invalid")
        ) {
          errorMessage = "Please enter a valid email format.";
          fieldError = { email: "Please enter a valid email format" };
        } else {
          errorMessage = errorMsg;
        }
      }

      // If there's a field error (like email duplicate), don't close sidebar and set the error
      if (fieldError) {
        // Ensure sidebar stays open
        setSidebarOpen(true);
        // Set the error in the AgentSidebar component with a small delay to ensure it's processed
        setTimeout(() => {
          const event = new CustomEvent("agentFormError", {
            detail: fieldError,
          });
          window.dispatchEvent(event);
        }, 100);
      } else {
        // For other errors, close sidebar and show toast
        toast.error(errorMessage);
        setSidebarOpen(false);
        setPreserveFormValues(undefined);
      }
    }
    setLoadingModal(false);
  }, [sidebarMode, fetchAgents]);


  const handleFileSelect = useCallback(async (file: File) => {
    setImportFile(file);
    setShowPreview(false);
    setCsvPreview([]);
    setImportResults(null);

    // Validate file type - only CSV supported for JSON import
    const fileExtension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (fileExtension !== ".csv") {
      toast.error(
        "Please upload a CSV file. Excel files are not supported for this import method."
      );
      setImportFile(null);
      return;
    }

    // Parse CSV for preview
    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const parsedData = await dncAgentsService.parseCSVFile(file);

      if (parsedData.length === 0) {
        toast.error("No valid data found in CSV file");
        setImportFile(null);
        return;
      }

      setCsvPreview(parsedData.slice(0, 5)); // Show first 5 rows
      setShowPreview(true);
      toast.success(`Found ${parsedData.length} agents in CSV file`);
    } catch (error: any) {
      toast.error(error.message || "Failed to parse CSV file");
      setImportFile(null);
    }
  }, []);

  const handleBulkImport = useCallback(async () => {
    if (!importFile) {
      toast.error("Please select a file to import");
      return;
    }

    if (csvPreview.length === 0) {
      toast.error("No valid data found in the file");
      return;
    }

    try {
      setImporting(true);
      setImportResults(null);

      // Parse the entire CSV file to get all agents
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const allAgents = await dncAgentsService.parseCSVFile(importFile);

      // Send as JSON array instead of file
      const response = await dncAgentsService.bulkImportAgents(allAgents);

      if (response.success) {
        const { summary, results } = response;

        // Set import results with detailed lists
        setImportResults({
          total: summary.total,
          successful: summary.successful,
          failed: summary.failed,
          duplicates: summary.duplicates,
          successList: results.success,
          failedList: results.failed,
          duplicatesList: results.duplicates,
        });

        // Show appropriate toast message based on results
        if (summary.successful === summary.total) {
          // All successful
          toast.success(
            `Successfully imported all ${summary.successful} agents!`
          );
          // Close modal after 3 seconds
          setTimeout(() => {
            setBulkImportOpen(false);
            setImportFile(null);
            setCsvPreview([]);
            setShowPreview(false);
            setImportResults(null);
          }, 3000);
        } else if (summary.successful > 0) {
          // Partial success
          const messages = [];
          if (summary.successful > 0)
            messages.push(`${summary.successful} successful`);
          if (summary.failed > 0) messages.push(`${summary.failed} failed`);
          if (summary.duplicates > 0)
            messages.push(`${summary.duplicates} duplicates`);

          toast.warning(
            `Import completed: ${messages.join(", ")}. Check details below.`
          );
        } else if (summary.duplicates === summary.total) {
          // All duplicates
          toast.error(
            `All ${summary.duplicates} agents already exist in the system.`
          );
        } else if (summary.failed === summary.total) {
          // All failed
          toast.error(
            `Failed to import all ${summary.failed} agents. Check details below.`
          );
        } else {
          // Mixed results
          toast.warning(
            `Import completed: ${summary.successful} successful, ${summary.failed} failed, ${summary.duplicates} duplicates.`
          );
        }

        await fetchAgents();
      } else {
        toast.error("Failed to import agents");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to import agents");
    } finally {
      setImporting(false);
    }
  }, [importFile, csvPreview, fetchAgents]);

  const downloadTemplate = useCallback(() => {
    // Create CSV template with multiple examples
    const headers = ["agentName", "email", "phone", "password"];
    const sampleData = [
      [
        "John Doe",
        "john.doe@example.com",
        "+1 (555) 111-2222",
        "SecurePass123!",
      ],
      [
        "Jane Smith",
        "jane.smith@example.com",
        "+1 (555) 333-4444",
        "SecurePass456!",
      ],
      [
        "Bob Johnson",
        "bob.johnson@example.com",
        "+1 (555) 555-6666",
        "SecurePass789!",
      ],
    ];

    const csvContent = [
      headers.join(","),
      ...sampleData.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "agent_import_template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success("Template downloaded successfully!");
  }, []);

  const handleExport = useCallback(async () => {
    try {
      setExporting(true);
      
      // Build filter params for API
      const filterParams = {
        search: globalFilters.search || undefined,
        status:
          globalFilters.statusFilter !== "all"
            ? globalFilters.statusFilter
            : undefined,
        startDate: globalFilters.startDate || undefined,
        endDate: globalFilters.endDate || undefined,
        agentId:
          globalFilters.agentFilter !== "all"
            ? globalFilters.agentFilter
            : undefined,
      };

      // Call API with limit 100 to get data
      const response = await dncAgentsService.getAgents(
        1,
        100,
        filterParams
      );

      if (!response.data || response.data.length === 0) {
        toast.info("No agents to export");
        return;
      }

      // Map API response to component interface
      const agentsForExport: Agent[] = response.data.map((agent: any) => ({
        id: agent.id.toString(),
        agent_id: agent.id,
        agent_name: `${agent.first_name} ${agent.last_name}`,
        email: agent.email,
        phone: agent.phone || "-",
        dnc_count: agent.dnc_count || 0,
        last_activity: agent.updated_at,
        status: (agent.is_active ? "active" : "inactive") as
          | "active"
          | "inactive",
        compliance_accepted: agent.compliance_completed || false,
        created_at: agent.created_at,
        updated_at: agent.updated_at,
      }));

      const headers = [
        "Agent Name",
        "Email",
        "Phone",
        "Status",
        "DNC Count",
        "Created At",
        "Last Activity"
      ];

      const csvContent = [
        headers.join(","),
        ...agentsForExport.map(agent => [
          `"${agent.agent_name}"`,
          `"${agent.email}"`,
          `"${agent.phone || '-'}"`,
          agent.status,
          agent.dnc_count,
          `"${new Date(agent.created_at).toLocaleDateString()}"`,
          `"${new Date(agent.last_activity).toLocaleDateString()}"`
        ].join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `agents_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Agents exported successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to export agents");
    } finally {
      setExporting(false);
    }
  }, [globalFilters]);

  if (!mounted) {
    return <AdminPageLoader message="Loading agents..." />;
  }

  if (loading) {
    return <AdminPageLoader message="Loading agents..." />;
  }

  return (
    <>
        {/* Action Buttons - Moved to Top */}
        <div className="flex justify-end mb-6">
          <div className="flex gap-3">
            {canAccess("dnc_agents", "export") && (
              <button
                onClick={handleExport}
                disabled={exporting}
                className="bg-gradient-to-r from-emerald-600 to-emerald-800 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {exporting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform duration-300" />
                    Export CSV
                  </>
                )}
              </button>
            )}
            {canAccess("dnc_agents", "bulk_import") && (
              <button
                onClick={handleToggleBulkImport}
                className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
              >
                <Upload className="w-5 h-5 group-hover:-translate-y-1 transition-transform duration-300" />
                Bulk Import
              </button>
            )}
            {canAccess("dnc_agents", "create") && (
              <button
                onClick={handleAddAgent}
                className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                Add New Agent
              </button>
            )}
          </div>
        </div>
        <div className=" space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <StatCard
              title="Total Agents"
              value={stats.totalAgents}
              icon={Users}
              gradient="from-[#1F56A3] to-[#192B42]"
              iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20"
              iconColor="text-[#1F56A3]"
            />
            <StatCard
              title="Active Agents"
              value={stats.activeAgents}
              icon={Users}
              gradient="from-[#1F56A3] to-[#192B42]"
              iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20"
              iconColor="text-[#1F56A3]"
              trend={{ value: 12, isPositive: true }}
            />
            <StatCard
              title="Inactive"
              value={stats.inactiveAgents}
              icon={UserX}
              gradient="from-[#7A7B7B] to-[#444444]"
              iconBg="bg-gradient-to-br from-[#7A7B7B]/20 to-[#444444]/20"
              iconColor="text-[#7A7B7B]"
            />
            <StatCard
              title="Total Entries"
              value={
                //@ts-ignore
                statistics.dncEntries.count
              }
              icon={Activity}
              gradient="from-[#FFC20E] to-[#1F56A3]"
              iconBg="bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20"
              iconColor="text-[#FFC20E]"
            />
            <StatCard
              title="Today's Active Agents"
              value={statistics.activeToday.count}
              icon={Clock}
              gradient="from-[#192B42] to-[#1F56A3]"
              iconBg="bg-gradient-to-br from-[#192B42]/20 to-[#1F56A3]/20"
              iconColor="text-[#192B42]"
            />
          </div>

          {/* Collapsible Global Filter */}
          <div className="bg-card border rounded-2xl shadow-sm">
            {/* Filter Header */}
            <button
              onClick={handleToggleFilters}
              className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-muted/50 transition-colors rounded-t-2xl focus:outline-none"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                  <Filter className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-semibold text-foreground">
                    Filters & Search
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {hasActiveFilters
                      ? `${Object.entries(globalFilters).filter(
                        ([key, value]) => value && value !== "all"
                      ).length
                      } filters active`
                      : "No filters applied"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setGlobalFilters({
                        search: "",
                        startDate: "",
                        endDate: "",
                        agentFilter: "all",
                        statusFilter: "all",
                      });
                      // Clear URL parameters
                      window.history.replaceState(
                        {},
                        "",
                        window.location.pathname
                      );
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
            <div
              className={`transition-all duration-300 ease-in-out ${filtersCollapsed
                ? "max-h-0 overflow-hidden"
                : "max-h-[1000px] overflow-visible"
                }`}
            >
              <div className="px-4 sm:px-6 pb-4 sm:pb-6" tabIndex={-1}>
                <GlobalFilter
                  filters={globalFilters}
                  onFiltersChange={setGlobalFilters}
                  availableAgents={agents.map((a) => ({
                    id: a.id,
                    name: a.agent_name,
                  }))}
                  showAgentFilter={false}
                  autoFocus={false}
                  hideHeader={true}
                  showActivityTypeFilter={false}
                />
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1 flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  All Agents
                </h2>
                <p className="text-sm text-muted-foreground ml-14">
                  {filteredAgents.length} agents displayed • Total:{" "}
                  {totalAgents}
                </p>
              </div>
            </div>
          </div>

          {/* Agents Table */}
          <div className="bg-card border rounded-2xl overflow-hidden shadow-xl">
            {/* Table Header with Count */}
            <div className="p-5 border-b bg-gradient-to-r from-muted/50 to-muted/30">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                  <p className="text-sm font-medium text-foreground">
                    Showing{" "}
                    <span className="font-bold text-primary">
                      {(currentPage - 1) * pageLimit + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-bold text-primary">
                      {Math.min(currentPage * pageLimit, totalAgents)}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-primary">
                      {totalAgents}
                    </span>{" "}
                    agents
                  </p>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Page {currentPage} of {totalPages}
                </div>
              </div>
            </div>
            {loading ? (
              <div className="p-16 text-center">
                <LoadingSpinner size="lg" message="Loading agents..." />
              </div>
            ) : filteredAgents.length === 0 && !hasActiveFilters ? (
              <div className="p-16 text-center">
                <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No agents found
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Get started by adding your first agent
                </p>
                <button
                  onClick={handleAddAgent}
                  className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Your First Agent
                </button>
              </div>
            ) : filteredAgents.length === 0 && hasActiveFilters ? (
              <div className="p-16 text-center">
                <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Search className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No agents found
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Try adjusting your filters or search terms
                </p>
                <button
                  onClick={() => {
                    setGlobalFilters({
                      search: "",
                      startDate: "",
                      endDate: "",
                      agentFilter: "all",
                      statusFilter: "all",
                    });
                    // Clear URL parameters
                    window.history.replaceState(
                      {},
                      "",
                      window.location.pathname
                    );
                  }}
                  className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2"
                >
                  <Filter className="w-5 h-5" />
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Contact
                      </th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Entries
                      </th>
                      {/* <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Last Activity
                      </th> */}
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Status
                      </th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Compliance
                      </th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAgents.map((agent, index) => (
                      <tr
                        key={agent.id}
                        className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center font-semibold text-primary">
                              {agent.agent_name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                            </div>
                            <div>
                              <button
                                onClick={() =>
                                  router.push(`/dnc/admin/agents/${agent.id}`)
                                }
                                className="font-semibold text-foreground hover:text-primary hover:underline transition-colors cursor-pointer text-left"
                              >
                                {agent.agent_name}
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                              <span className="text-muted-foreground">
                                {agent.email}
                              </span>
                            </div>
                            {agent.phone && agent.phone !== "-" && (
                              <div className="flex items-center gap-2 text-xs">
                                <Phone className="w-3 h-3 text-muted-foreground" />
                                <span className="text-muted-foreground">
                                  {agent.phone}
                                </span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-[#1F56A3]/10 to-[#FFC20E]/10 rounded-xl">
                            <span className="font-bold text-lg text-foreground">
                              {agent.dnc_count}
                            </span>
                          </div>
                        </td>
                        {/* <td className="p-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {formatDistanceToNow(
                                new Date(agent.last_activity),
                                { addSuffix: true }
                              )}
                            </span>
                          </div>
                        </td> */}
                        <td className="p-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 uppercase rounded-full text-xs font-semibold shadow-sm ${(agent.status || "active") === "active"
                              ? "bg-[#1F56A3]/10 text-[#1F56A3] dark:bg-[#1F56A3]/30 dark:text-[#1F56A3]"
                              : "bg-[#7A7B7B]/10 text-[#7A7B7B] dark:bg-[#7A7B7B]/30 dark:text-[#7A7B7B]"
                              }`}
                          >
                            <div
                              className={`w-1.5 h-1.5 rounded-full ${(agent.status || "active") === "active"
                                ? "bg-[#1F56A3]"
                                : "bg-[#7A7B7B]"
                                }`}
                            ></div>
                            {(agent.status || "active").toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          {agent.compliance_accepted ? (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold dark:bg-green-900/30 dark:text-green-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Accepted
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold dark:bg-orange-900/30 dark:text-orange-400">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Pending
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() =>
                                router.push(`/dnc/admin/agents/${agent.id}`)
                              }
                              className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 group/btn"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                            </button>
                            {canAccess("dnc_agents", "update") && (
                              <button
                                onClick={() => handleEditAgent(agent)}
                                className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                                title="Edit Agent"
                              >
                                <Edit className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                              </button>
                            )}
                            {canAccess("dnc_agents", "update") && (
                              <button
                                onClick={() =>
                                  router.push(
                                    `/dnc/admin/permissions/manage/${agent.id}`
                                  )
                                }
                                className="p-2 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-all duration-200 group/btn"
                                title="Manage Permissions"
                              >
                                <Settings className="w-4 h-4 text-purple-600 group-hover/btn:scale-110 transition-transform" />
                              </button>
                            )}
                            {canAccess("dnc_agents", "update") &&
                              ((agent.status || "active") === "active" ? (
                                <button
                                  onClick={() => handleDeactivateAgent(agent)}
                                  className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 group/btn"
                                  title="Deactivate Agent"
                                >
                                  <UserX className="w-4 h-4 text-red-600 group-hover/btn:scale-110 transition-transform" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleActivateAgent(agent)}
                                  className="p-2 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-all duration-200 group/btn"
                                  title="Activate Agent"
                                >
                                  <UserCheck className="w-4 h-4 text-green-600 group-hover/btn:scale-110 transition-transform" />
                                </button>
                              ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {!loading && filteredAgents.length > 0 && (
              <div className="p-5 border-t bg-gradient-to-r from-muted/30 to-muted/50">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-muted-foreground font-medium">
                      Page{" "}
                      <span className="text-foreground font-semibold">
                        {currentPage}
                      </span>{" "}
                      of{" "}
                      <span className="text-foreground font-semibold">
                        {totalPages}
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
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                      First
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                      className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </button>

                    {/* Page numbers */}
                    <div className="hidden sm:flex items-center gap-1">
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`w-10 h-10 rounded-lg font-semibold transition-all ${currentPage === pageNum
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
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleLastPage}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 border rounded-lg font-medium hover:bg-muted transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                      Last
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Agent Sidebar */}

        {/* Status Change Dialog */}
        {loadingModal ? (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div
              className="relative rounded-full"
              style={{
                width: "48px",
                height: "48px",
                animation: "rotate 1s linear infinite",
              }}
            >
              {/* Before */}
              <span
                className="absolute inset-0 rounded-full box-border"
                style={{
                  border: "5px solid #FFF",
                  animation: "prixClipFix 2s linear infinite",
                }}
              />

              {/* After */}
              <span
                className="absolute inset-0 rounded-full box-border"
                style={{
                  border: "5px solid #001affff",
                  transform: "rotate3d(90, 90, 0, 180deg)",
                  animation: "prixClipFix 2s linear infinite",
                }}
              />

              {/* KEYFRAMES */}
              <style>
                {`
          @keyframes rotate {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          @keyframes prixClipFix {
            0% { clip-path: polygon(50% 50%,0 0,0 0,0 0,0 0,0 0); }
            50% { clip-path: polygon(50% 50%,0 0,100% 0,100% 0,100% 0,100% 0); }
            75%,100% { clip-path: polygon(50% 50%,0 0,100% 0,100% 100%,100% 100%,100% 100%); }
          }
        `}
              </style>
            </div>
          </div>
        ) : (
          statusDialogOpen &&
          agentToUpdate && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
                <h3 className="text-xl font-bold mb-4">
                  {statusAction === "activate"
                    ? "Activate Agent"
                    : "Deactivate Agent"}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {statusAction === "activate" ? (
                    <>
                      Are you sure you want to activate{" "}
                      <strong>{agentToUpdate.agent_name}</strong>? They will be
                      able to access the system again.
                    </>
                  ) : (
                    <>
                      Are you sure you want to deactivate{" "}
                      <strong>{agentToUpdate.agent_name}</strong>? They will no
                      longer be able to access the system.
                    </>
                  )}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={confirmStatusChange}
                    className={`flex-1 text-white px-4 py-2 rounded-lg font-semibold transition-colors ${statusAction === "activate"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                      }`}
                  >
                    {statusAction === "activate"
                      ? "Activate Agent"
                      : "Deactivate Agent"}
                  </button>
                  <button
                    onClick={() => {
                      setStatusDialogOpen(false);
                      setAgentToUpdate(null);
                    }}
                    className="flex-1 border px-4 py-2 rounded-lg font-semibold hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {/* Bulk Import Dialog */}
        {bulkImportOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-gradient-to-br from-white to-[#F8FAFC] max-h-[95vh] overflow-y-auto rounded-2xl p-8 max-w-4xl w-full shadow-2xl my-8 border border-[#1F56A3]/20">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-lg">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#1F56A3]">
                      Bulk Import Agents
                    </h3>
                    <p className="text-sm text-[#7A7B7B] mt-1">
                      Upload CSV file to import multiple agents efficiently
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setBulkImportOpen(false);
                    setImportFile(null);
                    setCsvPreview([]);
                    setShowPreview(false);
                    setImportResults(null);
                  }}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                  disabled={importing}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Download Template */}
                <div className="bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 border border-[#1F56A3]/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-lg">
                      <FileSpreadsheet className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#1F56A3] mb-3">
                        First time importing? Download our template
                      </p>
                      <button
                        onClick={downloadTemplate}
                        className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-4 py-2 rounded-lg font-semibold hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg"
                      >
                        <Download className="w-4 h-4" />
                        Download CSV Template
                      </button>
                    </div>
                  </div>
                </div>

                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    Upload CSV File
                  </label>
                  <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center hover:border-primary transition-colors bg-muted/20">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleFileSelect(file);
                        }
                      }}
                      className="hidden"
                      id="bulk-import-file"
                      disabled={importing}
                    />
                    <label
                      htmlFor="bulk-import-file"
                      className={`cursor-pointer ${importing ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                    >
                      {importFile ? (
                        <div className="space-y-2">
                          <FileSpreadsheet className="w-12 h-12 text-green-600 mx-auto" />
                          <p className="text-sm font-medium text-foreground">
                            {importFile.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {(importFile.size / 1024).toFixed(2)} KB
                          </p>
                          {!importing && (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                setImportFile(null);
                                setCsvPreview([]);
                                setShowPreview(false);
                                setImportResults(null);
                                // Reset file input
                                const fileInput = document.getElementById(
                                  "bulk-import-file"
                                ) as HTMLInputElement;
                                if (fileInput) fileInput.value = "";
                              }}
                              className="text-sm text-red-600 hover:text-red-700 font-medium"
                            >
                              Remove file
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                          <p className="text-sm font-medium text-foreground">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground">
                            CSV files only
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* CSV Preview */}
                {showPreview && csvPreview.length > 0 && (
                  <div className="bg-muted/30 border rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <h4 className="text-sm font-semibold text-foreground">
                        Preview (First {csvPreview.length} rows)
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2 font-semibold text-muted-foreground">
                              Agent Name
                            </th>
                            <th className="text-left p-2 font-semibold text-muted-foreground">
                              Email
                            </th>
                            <th className="text-left p-2 font-semibold text-muted-foreground">
                              Phone
                            </th>
                            <th className="text-left p-2 font-semibold text-muted-foreground">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {csvPreview.map((row, idx) => (
                            <tr key={idx} className="border-b last:border-0">
                              <td className="p-2 text-foreground">
                                {row.agentName || "-"}
                              </td>
                              <td className="p-2 text-foreground">
                                {row.email || "-"}
                              </td>
                              <td className="p-2 text-foreground">
                                {row.phone || "-"}
                              </td>
                              <td className="p-2">
                                <span
                                  className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${row.status === "active"
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                    : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                                    }`}
                                >
                                  {row.status || "active"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Import Results */}
                {importResults && (
                  <div className="border rounded-lg p-4 bg-card">
                    <div className="flex items-start gap-3 mb-4">
                      {importResults.successful === importResults.total ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                      ) : importResults.failed > 0 ||
                        importResults.duplicates > 0 ? (
                        <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold mb-3 text-foreground">
                          Import Summary
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                          <div className="bg-muted/50 rounded-lg p-3">
                            <p className="text-xs text-muted-foreground mb-1">
                              Total
                            </p>
                            <p className="text-lg font-bold text-foreground">
                              {importResults.total}
                            </p>
                          </div>
                          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                            <p className="text-xs text-green-600 dark:text-green-400 mb-1">
                              Successful
                            </p>
                            <p className="text-lg font-bold text-green-700 dark:text-green-400">
                              {importResults.successful}
                            </p>
                          </div>
                          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                            <p className="text-xs text-red-600 dark:text-red-400 mb-1">
                              Failed
                            </p>
                            <p className="text-lg font-bold text-red-700 dark:text-red-400">
                              {importResults.failed}
                            </p>
                          </div>
                          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3">
                            <p className="text-xs text-orange-600 dark:text-orange-400 mb-1">
                              Duplicates
                            </p>
                            <p className="text-lg font-bold text-orange-700 dark:text-orange-400">
                              {importResults.duplicates}
                            </p>
                          </div>
                        </div>

                        {/* Success List */}
                        {importResults.successList &&
                          importResults.successList.length > 0 && (
                            <div className="mb-3">
                              <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Successfully Imported (
                                {importResults.successList.length})
                              </p>
                              <div className="max-h-32 overflow-y-auto bg-green-50 dark:bg-green-900/10 rounded p-2">
                                <ul className="text-xs space-y-1">
                                  {importResults.successList.map(
                                    (agent, idx) => (
                                      <li
                                        key={idx}
                                        className="text-green-700 dark:text-green-400"
                                      >
                                        • {agent.agentName} ({agent.email})
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            </div>
                          )}

                        {/* Duplicates List */}
                        {importResults.duplicatesList &&
                          importResults.duplicatesList.length > 0 && (
                            <div className="mb-3">
                              <p className="text-xs font-semibold text-orange-700 dark:text-orange-400 mb-2 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Duplicate Entries (
                                {importResults.duplicatesList.length})
                              </p>
                              <div className="max-h-32 overflow-y-auto bg-orange-50 dark:bg-orange-900/10 rounded p-2">
                                <ul className="text-xs space-y-1">
                                  {importResults.duplicatesList.map(
                                    (agent, idx) => (
                                      <li
                                        key={idx}
                                        className="text-orange-700 dark:text-orange-400"
                                      >
                                        • {agent.agentName} ({agent.email}) -{" "}
                                        {agent.reason}
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            </div>
                          )}

                        {/* Failed List */}
                        {importResults.failedList &&
                          importResults.failedList.length > 0 && (
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <p className="text-xs font-semibold text-red-700 dark:text-red-400 flex items-center gap-1">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Failed Imports (
                                  {importResults.failedList.length})
                                </p>
                                <button
                                  onClick={() => {
                                    if (!importResults?.failedList) return;
                                    const headers = ["Agent Name", "Email", "Phone", "Status", "Failure Reason"];
                                    const csvContent = [
                                      headers.join(","),
                                      ...importResults.failedList.map(agent => [
                                        `"${agent.agentName}"`,
                                        `"${agent.email}"`,
                                        `"${agent.phone || ''}"`,
                                        agent.status || "active",
                                        `"${agent.reason}"`
                                      ].join(","))
                                    ].join("\n");
                                    const blob = new Blob([csvContent], { type: "text/csv" });
                                    const url = window.URL.createObjectURL(blob);
                                    const a = document.createElement("a");
                                    a.href = url;
                                    a.download = `failed_imports_${new Date().toISOString().split('T')[0]}.csv`;
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                    window.URL.revokeObjectURL(url);
                                  }}
                                  className="text-xs text-red-600 hover:text-red-800 underline flex items-center gap-1"
                                >
                                  <Download className="w-3 h-3" />
                                  Download Failed CSV
                                </button>
                              </div>
                              <div className="max-h-32 overflow-y-auto bg-red-50 dark:bg-red-900/10 rounded p-2">
                                <ul className="text-xs space-y-1">
                                  {importResults.failedList.map(
                                    (agent, idx) => (
                                      <li
                                        key={idx}
                                        className="text-red-700 dark:text-red-400"
                                      >
                                        • {agent.agentName} ({agent.email}) -{" "}
                                        {agent.reason}
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Instructions */}
                <div className="bg-muted/50 rounded-lg p-4 border">
                  <p className="text-sm font-medium mb-2 text-foreground">
                    File Format Requirements:
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1.5">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>
                        <strong>Required columns:</strong> agentName, email,
                        password
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>
                        <strong>Optional columns:</strong> phone, status
                        (active/inactive)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>Email addresses must be unique and valid</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>
                        Password must be at least 8 characters with uppercase,
                        lowercase, number, and special character
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>
                        Phone numbers should include country code (e.g., +1
                        555-123-4567)
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleBulkImport}
                    disabled={!importFile || importing}
                    className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {importing ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        Importing...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        Import Agents
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setBulkImportOpen(false);
                      setImportFile(null);
                      setCsvPreview([]);
                      setShowPreview(false);
                      setImportResults(null);
                    }}
                    disabled={importing}
                    className="px-6 py-3 border rounded-lg font-semibold hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Insights */}
        {/* <AIInsightsSheet
        open={aiInsightsOpen}
        onClose={() => setAiInsightsOpen(false)}
        title="Agent Management Insights"
      >
        <AgentAIInsights agents={agents} />
      </AIInsightsSheet> */}
      {/* Loading Modal */}
      {loadingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div
            className="relative rounded-full"
            style={{
              width: "48px",
              height: "48px",
              animation: "rotate 1s linear infinite",
            }}
          >
            {/* Before */}
            <span
              className="absolute inset-0 rounded-full box-border"
              style={{
                border: "5px solid #FFF",
                animation: "prixClipFix 2s linear infinite",
              }}
            />

            {/* After */}
            <span
              className="absolute inset-0 rounded-full box-border"
              style={{
                border: "5px solid #001affff",
                transform: "rotate3d(90, 90, 0, 180deg)",
                animation: "prixClipFix 2s linear infinite",
              }}
            />

            {/* KEYFRAMES */}
            <style>
              {`
              @keyframes rotate {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }

              @keyframes prixClipFix {
                0% { clip-path: polygon(50% 50%,0 0,0 0,0 0,0 0,0 0); }
                50% { clip-path: polygon(50% 50%,0 0,100% 0,100% 0,100% 0,100% 0); }
                75%,100% { clip-path: polygon(50% 50%,0 0,100% 0,100% 100%,100% 100%,100% 100%); }
              }
            `}
            </style>
          </div>
        </div>
      )}

      {/* Agent Sidebar */}
      <Suspense fallback={null}>
        <AgentSidebar
          open={sidebarOpen}
          onClose={() => {
            setSidebarOpen(false);
            setEditValues(emptyAgentValues);
            setPreserveFormValues(undefined);
          }}
          mode={sidebarMode}
          values={editValues}
          preserveValues={preserveFormValues}
          onSave={handleSaveAgent}
          loadingModal={loadingModal}
        />
      </Suspense>
    </>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(AgentManagementPage);
