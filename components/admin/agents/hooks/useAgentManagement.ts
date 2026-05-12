import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { useAppDispatch, useDashboardStats } from "@/redux/hooks/useRedux";
import { fetchAdminStats } from "@/redux/actions/adminActions";
import {
  AgentFormValues,
  emptyAgentValues,
} from "@/components/admin/agent-sidebar";
import {
  GlobalFilter,
  GlobalFilterState,
} from "@/components/admin/global-filter";
import dncAgentsService from "@/services/dncAgentsService";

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

interface SidebarState {
  open: boolean;
  mode: "add" | "edit" | "view";
  editValues: AgentFormValues | undefined;
  preserveValues: AgentFormValues | undefined;
}

interface DialogState {
  statusOpen: boolean;
  agentToUpdate: Agent | null;
  statusAction: "activate" | "deactivate";
}

interface PaginationState {
  currentPage: number;
  pageLimit: number;
  totalPages: number;
  totalAgents: number;
}

interface BulkImportState {
  open: boolean;
  file: File | null;
  importing: boolean;
  csvPreview: Array<any>;
  showPreview: boolean;
  results: {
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
  } | null;
}

export function useAgentManagement() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { statistics } = useDashboardStats();

  // Consolidated state
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingModal, setLoadingModal] = useState(false);
  const [activeView, setActiveView] = useState("agents");
  const [filtersCollapsed, setFiltersCollapsed] = useState(true);
  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);

  const [sidebarState, setSidebarState] = useState<SidebarState>({
    open: false,
    mode: "add",
    editValues: undefined,
    preserveValues: undefined,
  });

  const [dialogState, setDialogState] = useState<DialogState>({
    statusOpen: false,
    agentToUpdate: null,
    statusAction: "deactivate",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: 1,
    pageLimit: 10,
    totalPages: 1,
    totalAgents: 0,
  });

  const [bulkImport, setBulkImport] = useState<BulkImportState>({
    open: false,
    file: null,
    importing: false,
    csvPreview: [],
    showPreview: false,
    results: null,
  });

  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>(() => {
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

  // Fetch agents
  const fetchAgents = useCallback(async () => {
    try {
      setLoading(true);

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
        pagination.currentPage,
        pagination.pageLimit,
        filterParams
      );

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
        compliance_accepted: agent.compliance_completed,
        created_at: agent.created_at,
        updated_at: agent.updated_at,
      }));

      setAgents(mappedAgents);
      setPagination((prev) => ({
        ...prev,
        totalPages: response.pagination.totalPages,
        totalAgents: response.pagination.total,
      }));
    } catch (error) {
      toast.error("Failed to load agents");
    } finally {
      setLoading(false);
    }
  }, [pagination.currentPage, pagination.pageLimit, globalFilters]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    if (globalFilters.search) params.set("search", globalFilters.search);
    if (globalFilters.startDate)
      params.set("startDate", globalFilters.startDate);
    if (globalFilters.endDate) params.set("endDate", globalFilters.endDate);
    if (globalFilters.agentFilter && globalFilters.agentFilter !== "all")
      params.set("agentFilter", globalFilters.agentFilter);
    if (globalFilters.statusFilter && globalFilters.statusFilter !== "all")
      params.set("statusFilter", globalFilters.statusFilter);

    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }, [globalFilters]);

  // Fetch stats
  useEffect(() => {
    dispatch(fetchAdminStats());
  }, [dispatch]);

  // Fetch agents when dependencies change
  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, [globalFilters]);

  // Stats
  const stats = useMemo(() => {
    return {
      totalAgents: statistics?.totalAgents?.count || pagination.totalAgents,
      activeAgents: statistics?.totalAgents?.activeCount || 0,
      inactiveAgents: (statistics?.totalAgents?.count || 0) - (statistics?.totalAgents?.activeCount || 0),
      recentActivityCount: statistics?.activeToday?.count || 0,
    };
  }, [statistics, pagination.totalAgents]);

  const hasActiveFilters = useMemo(() => {
    return !!(
      globalFilters.search ||
      globalFilters.startDate ||
      globalFilters.endDate ||
      (globalFilters.statusFilter && globalFilters.statusFilter !== "all") ||
      (globalFilters.agentFilter && globalFilters.agentFilter !== "all")
    );
  }, [globalFilters]);

  // Handlers
  const handleAddAgent = useCallback(() => {
    setSidebarState({
      open: true,
      mode: "add",
      editValues: emptyAgentValues,
      preserveValues: undefined,
    });
  }, []);

  const handleViewAgent = useCallback((agent: Agent) => {
    setSidebarState({
      open: true,
      mode: "view",
      editValues: {
        id: agent.id,
        agent_name: agent.agent_name,
        email: agent.email,
        phone: agent.phone,
        status: agent.status || "active",
      },
      preserveValues: undefined,
    });
  }, []);

  const handleEditAgent = useCallback((agent: Agent) => {
    setSidebarState({
      open: true,
      mode: "edit",
      editValues: {
        id: agent.id,
        agent_name: agent.agent_name,
        email: agent.email,
        phone: agent.phone,
        status: agent.status || "active",
      },
      preserveValues: undefined,
    });
  }, []);

  const handleDeactivateAgent = useCallback((agent: Agent) => {
    setDialogState({
      statusOpen: true,
      agentToUpdate: agent,
      statusAction: "deactivate",
    });
  }, []);

  const handleActivateAgent = useCallback((agent: Agent) => {
    setDialogState({
      statusOpen: true,
      agentToUpdate: agent,
      statusAction: "activate",
    });
  }, []);

  const confirmStatusChange = useCallback(async () => {
    setLoadingModal(true);
    if (!dialogState.agentToUpdate) return;

    try {

      const newStatus = dialogState.statusAction === "activate";
      const data: any = {
        status: newStatus ? "active" : "inactive",
      };

      if (dialogState.statusAction === "activate") {
        await dncAgentsService.activateAgent(
          parseInt(dialogState.agentToUpdate.id),
          data
        );
      } else {
        await dncAgentsService.deactivateAgent(
          parseInt(dialogState.agentToUpdate.id),
          data
        );
      }

      toast.success(
        `Agent ${dialogState.statusAction === "activate" ? "activated" : "deactivated"} successfully`
      );
      await fetchAgents();

      setDialogState({
        statusOpen: false,
        agentToUpdate: null,
        statusAction: "deactivate",
      });
    } catch (error: any) {
      toast.error(error.message || `Failed to ${dialogState.statusAction} agent`);
    }
    setLoadingModal(false);
  }, [dialogState, fetchAgents]);

  const handleSaveAgent = useCallback(async (values: AgentFormValues) => {
    setLoadingModal(true);

    try {

      if (sidebarState.mode === "add") {
        await dncAgentsService.createAgent({
          agentName: values.agent_name,
          email: values.email,
          phone: values.phone,
          password: "TempPassword123!",
        });

        toast.success("Agent created successfully. Activation email sent.");
        await fetchAgents();
        setSidebarState({
          open: false,
          mode: "add",
          editValues: undefined,
          preserveValues: undefined,
        });
      } else if (sidebarState.mode === "edit") {
        await dncAgentsService.updateAgent(parseInt(values.id || "0"), {
          agentName: values.agent_name,
          phone: values.phone,
          status: values.status,
        });

        toast.success("Agent updated successfully.");
        await fetchAgents();
        setSidebarState({
          open: false,
          mode: "add",
          editValues: undefined,
          preserveValues: undefined,
        });
      }
    } catch (error: any) {
      setSidebarState((prev) => ({ ...prev, preserveValues: values }));

      let errorMessage = "Failed to save agent";
      let fieldError = null;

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

      if (fieldError) {
        setSidebarState((prev) => ({ ...prev, open: true }));
        setTimeout(() => {
          const event = new CustomEvent("agentFormError", {
            detail: fieldError,
          });
          window.dispatchEvent(event);
        }, 100);
      } else {
        toast.error(errorMessage);
        setSidebarState({
          open: false,
          mode: "add",
          editValues: undefined,
          preserveValues: undefined,
        });
      }
    }
    setLoadingModal(false);
  }, [sidebarState.mode, fetchAgents]);

  const handlePageLimitChange = useCallback((newLimit: string) => {
    setPagination((prev) => ({
      ...prev,
      pageLimit: parseInt(newLimit),
      currentPage: 1,
    }));
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setPagination((prev) => ({ ...prev, currentPage: newPage }));
  }, []);

  const handleViewChange = useCallback((view: string) => {
    setActiveView(view);
    if (view !== "agents") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  }, [router]);

  const handleFileSelect = useCallback(async (file: File) => {
    setBulkImport((prev) => ({
      ...prev,
      file,
      showPreview: false,
      csvPreview: [],
      results: null,
    }));

    const fileExtension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (fileExtension !== ".csv") {
      toast.error(
        "Please upload a CSV file. Excel files are not supported for this import method."
      );
      setBulkImport((prev) => ({ ...prev, file: null }));
      return;
    }

    try {
      const parsedData = await dncAgentsService.parseCSVFile(file);

      if (parsedData.length === 0) {
        toast.error("No valid data found in CSV file");
        setBulkImport((prev) => ({ ...prev, file: null }));
        return;
      }

      setBulkImport((prev) => ({
        ...prev,
        csvPreview: parsedData.slice(0, 5),
        showPreview: true,
      }));
      toast.success(`Found ${parsedData.length} agents in CSV file`);
    } catch (error: any) {
      toast.error(error.message || "Failed to parse CSV file");
      setBulkImport((prev) => ({ ...prev, file: null }));
    }
  }, []);

  const handleBulkImport = useCallback(async () => {
    if (!bulkImport.file) {
      toast.error("Please select a file to import");
      return;
    }

    if (bulkImport.csvPreview.length === 0) {
      toast.error("No valid data found in the file");
      return;
    }

    try {
      setBulkImport((prev) => ({ ...prev, importing: true, results: null }));

      const allAgents = await dncAgentsService.parseCSVFile(bulkImport.file);

      const response = await dncAgentsService.bulkImportAgents(allAgents);

      if (response.success) {
        const { summary, results } = response;

        setBulkImport((prev) => ({
          ...prev,
          results: {
            total: summary.total,
            successful: summary.successful,
            failed: summary.failed,
            duplicates: summary.duplicates,
            successList: results.success,
            failedList: results.failed,
            duplicatesList: results.duplicates,
          },
        }));

        if (summary.successful === summary.total) {
          toast.success(
            `Successfully imported all ${summary.successful} agents!`
          );
          setTimeout(() => {
            setBulkImport({
              open: false,
              file: null,
              importing: false,
              csvPreview: [],
              showPreview: false,
              results: null,
            });
          }, 3000);
        } else if (summary.successful > 0) {
          toast.warning(
            `Import completed: ${summary.successful} successful, ${summary.failed} failed, ${summary.duplicates} duplicates.`
          );
        } else if (summary.duplicates === summary.total) {
          toast.error(
            `All ${summary.duplicates} agents already exist in the system.`
          );
        } else if (summary.failed === summary.total) {
          toast.error(
            `Failed to import all ${summary.failed} agents. Check details below.`
          );
        } else {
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
      setBulkImport((prev) => ({ ...prev, importing: false }));
    }
  }, [bulkImport.file, bulkImport.csvPreview, fetchAgents]);

  const downloadTemplate = useCallback(() => {
    const headers = ["agentName", "email", "phone", "password"];
    const sampleData = [
      ["John Doe", "john.doe@example.com", "+1 (555) 111-2222", "SecurePass123!"],
      ["Jane Smith", "jane.smith@example.com", "+1 (555) 333-4444", "SecurePass456!"],
      ["Bob Johnson", "bob.johnson@example.com", "+1 (555) 555-6666", "SecurePass789!"],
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

  const handleExport = useCallback(() => {
    if (!agents || agents.length === 0) {
      toast.info("No agents to export");
      return;
    }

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
      ...agents.map(agent => [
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
  }, [agents]);

  const clearFilters = useCallback(() => {
    setGlobalFilters({
      search: "",
      startDate: "",
      endDate: "",
      agentFilter: "all",
      statusFilter: "all",
    });
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarState({
      open: false,
      mode: "add",
      editValues: undefined,
      preserveValues: undefined,
    });
  }, []);

  const closeDialog = useCallback(() => {
    setDialogState({
      statusOpen: false,
      agentToUpdate: null,
      statusAction: "deactivate",
    });
  }, []);

  return {
    // State
    agents,
    loading,
    loadingModal,
    activeView,
    filtersCollapsed,
    aiInsightsOpen,
    sidebarState,
    dialogState,
    pagination,
    bulkImport,
    globalFilters,
    stats,
    hasActiveFilters,

    // Setters
    setFiltersCollapsed,
    setAiInsightsOpen,
    setGlobalFilters,
    setBulkImport,

    // Handlers
    handleAddAgent,
    handleViewAgent,
    handleEditAgent,
    handleDeactivateAgent,
    handleActivateAgent,
    confirmStatusChange,
    handleSaveAgent,
    handlePageLimitChange,
    handlePageChange,
    handleViewChange,
    handleFileSelect,
    handleBulkImport,
    downloadTemplate,
    handleExport,
    clearFilters,
    closeSidebar,
    closeDialog,
  };
}
