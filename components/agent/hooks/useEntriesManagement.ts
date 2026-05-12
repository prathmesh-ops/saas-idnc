import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { normalizePhoneNumber, isPhoneNumberSearch } from "@/lib/utils/phoneNormalization";
import api from "@/services/api";
import { toast } from "react-toastify";
import { DNCEntry } from "@/types/dnc";

interface Statistics {
  total: number;
  active: number;
  removed: number;
  recentAdditions: number;
  thisWeek: number;
  thisMonth: number;
}

interface EntriesState {
  activeView: string;
  entries: DNCEntry[];
  filteredEntries: DNCEntry[];
  loading: boolean;
  search: string;
  agentFilter: string;
  statusFilter: string;
  startDate: string;
  endDate: string;
  deleteId: string | null;
  toggleStatusId: string | null;
  isTogglingStatus: boolean;
  viewEntry: DNCEntry | null;
  editEntry: DNCEntry | null;
  editFormData: {
    consumer_first_name: string;
    consumer_last_name: string;
    phone_1: string;
    phone_2: string;
    address: string;
    remarks: string;
  };
  editFieldErrors: Record<string, string>;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  totalEntries: number;
  isDrawerOpen: boolean;
  addEntryDrawerOpen: boolean;
  newEntry: {
    consumer_first_name: string;
    consumer_last_name: string;
    phone_1: string;
    phone_2: string;
    address: string;
    remarks: string;
  };
  addEntryLoading: boolean;
  addEntryErrors: Record<string, string>;
  advancedFilters: {
    phoneNumber: string;
    nameContains: string;
    remarksContains: string;
    createdBy: string;
    sortBy: string;
    sortOrder: "asc" | "desc";
    entriesPerPage: number;
  };
  statistics: Statistics;
  showBulkUpload: boolean;
  csvFile: File | null;
  deactivationRequestOpen: boolean;
  selectedEntryForDeactivation: DNCEntry | null;
  submittingDeactivationRequest: boolean;
  parsedEntries: Array<{
    consumer_first_name: string;
    consumer_last_name: string;
    phone_1: string;
    phone_2: string;
    address: string;
    remarks: string;
    status: string;
  }>;
  dragActive: boolean;
  bulkUploadLoading: boolean;
  uploadResults: {
    totalProcessed: number;
    successCount: number;
    failedCount: number;
    duplicateCount: number;
    successEntries: any[];
    failedEntries: any[];
    duplicateEntries: any[];
  } | null;
  showResults: boolean;
  filtersCollapsed: boolean;
}

export function useEntriesManagement(canViewAllEntries: boolean) {
  const router = useRouter();

  // Consolidated state
  const [state, setState] = useState<EntriesState>({
    activeView: "entries",
    entries: [],
    filteredEntries: [],
    loading: true,
    search: "",
    agentFilter: "All Agents",
    statusFilter: "",
    startDate: "",
    endDate: "",
    deleteId: null,
    toggleStatusId: null,
    isTogglingStatus: false,
    viewEntry: null,
    editEntry: null,
    editFormData: {
      consumer_first_name: "",
      consumer_last_name: "",
      phone_1: "",
      phone_2: "",
      address: "",
      remarks: "",
    },
    editFieldErrors: {},
    currentPage: 1,
    itemsPerPage: 10,
    totalPages: 1,
    totalEntries: 0,
    isDrawerOpen: false,
    addEntryDrawerOpen: false,
    newEntry: {
      consumer_first_name: "",
      consumer_last_name: "",
      phone_1: "",
      phone_2: "",
      address: "",
      remarks: "",
    },
    addEntryLoading: false,
    addEntryErrors: {},
    advancedFilters: {
      phoneNumber: "",
      nameContains: "",
      remarksContains: "",
      createdBy: "",
      sortBy: "created_at",
      sortOrder: "desc",
      entriesPerPage: 10,
    },
    statistics: {
      total: 0,
      active: 0,
      removed: 0,
      recentAdditions: 0,
      thisWeek: 0,
      thisMonth: 0,
    },
    showBulkUpload: false,
    csvFile: null,
    deactivationRequestOpen: false,
    selectedEntryForDeactivation: null,
    submittingDeactivationRequest: false,
    parsedEntries: [],
    dragActive: false,
    bulkUploadLoading: false,
    uploadResults: null,
    showResults: false,
    filtersCollapsed: true,
  });

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const phone1Ref = useRef<HTMLInputElement>(null);
  const phone2Ref = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const remarksRef = useRef<HTMLTextAreaElement>(null);

  // State setters
  const setActiveView = (value: string) => setState(prev => ({ ...prev, activeView: value }));
  const setEntries = (value: DNCEntry[]) => setState(prev => ({ ...prev, entries: value }));
  const setFilteredEntries = (value: DNCEntry[]) => setState(prev => ({ ...prev, filteredEntries: value }));
  const setLoading = (value: boolean) => setState(prev => ({ ...prev, loading: value }));
  const setSearch = (value: string) => setState(prev => ({ ...prev, search: value }));
  const setAgentFilter = (value: string) => setState(prev => ({ ...prev, agentFilter: value }));
  const setStatusFilter = (value: string) => setState(prev => ({ ...prev, statusFilter: value }));
  const setStartDate = (value: string) => setState(prev => ({ ...prev, startDate: value }));
  const setEndDate = (value: string) => setState(prev => ({ ...prev, endDate: value }));
  const setDeleteId = (value: string | null) => setState(prev => ({ ...prev, deleteId: value }));
  const setToggleStatusId = (value: string | null) => setState(prev => ({ ...prev, toggleStatusId: value }));
  const setIsTogglingStatus = (value: boolean) => setState(prev => ({ ...prev, isTogglingStatus: value }));
  const setViewEntry = (value: DNCEntry | null) => setState(prev => ({ ...prev, viewEntry: value }));
  const setEditEntry = (value: DNCEntry | null) => setState(prev => ({ ...prev, editEntry: value }));
  const setEditFormData = (value: any) => setState(prev => ({ ...prev, editFormData: value }));
  const setEditFieldErrors = (value: Record<string, string>) => setState(prev => ({ ...prev, editFieldErrors: value }));
  const setCurrentPage = (value: number) => setState(prev => ({ ...prev, currentPage: value }));
  const setItemsPerPage = (value: number) => setState(prev => ({ ...prev, itemsPerPage: value }));
  const setTotalPages = (value: number) => setState(prev => ({ ...prev, totalPages: value }));
  const setTotalEntries = (value: number) => setState(prev => ({ ...prev, totalEntries: value }));
  const setIsDrawerOpen = (value: boolean) => setState(prev => ({ ...prev, isDrawerOpen: value }));
  const setAddEntryDrawerOpen = (value: boolean) => setState(prev => ({ ...prev, addEntryDrawerOpen: value }));
  const setNewEntry = (value: any) => setState(prev => ({ ...prev, newEntry: value }));
  const setAddEntryLoading = (value: boolean) => setState(prev => ({ ...prev, addEntryLoading: value }));
  const setAddEntryErrors = (value: Record<string, string>) => setState(prev => ({ ...prev, addEntryErrors: value }));
  const setAdvancedFilters = (value: any) => setState(prev => ({ ...prev, advancedFilters: value }));
  const setStatistics = (value: Statistics) => setState(prev => ({ ...prev, statistics: value }));
  const setShowBulkUpload = (value: boolean) => setState(prev => ({ ...prev, showBulkUpload: value }));
  const setCsvFile = (value: File | null) => setState(prev => ({ ...prev, csvFile: value }));
  const setDeactivationRequestOpen = (value: boolean) => setState(prev => ({ ...prev, deactivationRequestOpen: value }));
  const setSelectedEntryForDeactivation = (value: DNCEntry | null) => setState(prev => ({ ...prev, selectedEntryForDeactivation: value }));
  const setSubmittingDeactivationRequest = (value: boolean) => setState(prev => ({ ...prev, submittingDeactivationRequest: value }));
  const setParsedEntries = (value: any[]) => setState(prev => ({ ...prev, parsedEntries: value }));
  const setDragActive = (value: boolean) => setState(prev => ({ ...prev, dragActive: value }));
  const setBulkUploadLoading = (value: boolean) => setState(prev => ({ ...prev, bulkUploadLoading: value }));
  const setUploadResults = (value: any) => setState(prev => ({ ...prev, uploadResults: value }));
  const setShowResults = (value: boolean) => setState(prev => ({ ...prev, showResults: value }));
  const setFiltersCollapsed = (value: boolean) => setState(prev => ({ ...prev, filtersCollapsed: value }));

  // Fetch entries
  const fetchEntries = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/dnc/entries", {
        params: {
          page: state.currentPage,
          limit: state.itemsPerPage,
          search: state.search,
          agent: canViewAllEntries ? state.agentFilter : undefined,
          status: state.statusFilter,
          startDate: state.startDate,
          endDate: state.endDate,
          sortBy: state.advancedFilters.sortBy,
          sortOrder: state.advancedFilters.sortOrder,
        },
      });

      setEntries(response.data.data || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
      setTotalEntries(response.data.pagination?.total || 0);
      setStatistics(response.data.statistics || {
        total: 0,
        active: 0,
        removed: 0,
        recentAdditions: 0,
        thisWeek: 0,
        thisMonth: 0,
      });
    } catch (error) {
      toast.error("Failed to load entries");
    } finally {
      setLoading(false);
    }
  }, [
    state.currentPage,
    state.itemsPerPage,
    state.search,
    state.agentFilter,
    state.statusFilter,
    state.startDate,
    state.endDate,
    state.advancedFilters.sortBy,
    state.advancedFilters.sortOrder,
    canViewAllEntries,
    setLoading,
    setEntries,
    setTotalPages,
    setTotalEntries,
    setStatistics,
  ]);

  // Reset to page 1 when filters change
  useEffect(() => {
    if (state.currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchEntries();
    }
  }, [
    state.search,
    canViewAllEntries ? state.agentFilter : "All Agents",
    state.statusFilter,
    state.startDate,
    state.endDate,
  ]);

  // Fetch entries when page changes
  useEffect(() => {
    fetchEntries();
  }, [state.currentPage]);

  return {
    // State
    state,
    
    // Refs
    fileInputRef,
    firstNameRef,
    lastNameRef,
    phone1Ref,
    phone2Ref,
    addressRef,
    remarksRef,
    
    // State setters
    setActiveView,
    setEntries,
    setFilteredEntries,
    setLoading,
    setSearch,
    setAgentFilter,
    setStatusFilter,
    setStartDate,
    setEndDate,
    setDeleteId,
    setToggleStatusId,
    setIsTogglingStatus,
    setViewEntry,
    setEditEntry,
    setEditFormData,
    setEditFieldErrors,
    setCurrentPage,
    setItemsPerPage,
    setTotalPages,
    setTotalEntries,
    setIsDrawerOpen,
    setAddEntryDrawerOpen,
    setNewEntry,
    setAddEntryLoading,
    setAddEntryErrors,
    setAdvancedFilters,
    setStatistics,
    setShowBulkUpload,
    setCsvFile,
    setDeactivationRequestOpen,
    setSelectedEntryForDeactivation,
    setSubmittingDeactivationRequest,
    setParsedEntries,
    setDragActive,
    setBulkUploadLoading,
    setUploadResults,
    setShowResults,
    setFiltersCollapsed,
    
    // Actions
    fetchEntries,
  };
}
