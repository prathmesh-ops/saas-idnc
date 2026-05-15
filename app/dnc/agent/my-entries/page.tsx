"use client";

import { useEffect, useState, useRef, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import { normalizePhoneNumber, isPhoneNumberSearch } from "@/lib/utils/phoneNormalization";
import {
  Plus,
  Edit,
  Trash2,
  FileSpreadsheet,
  X,
  CheckCircle,
  Phone,
  User,
  AlertCircle,
  Upload,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";
import { usePermissions } from "@/contexts/PermissionContext";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { DeactivationRequestForm } from "@/components/dnc/DeactivationRequestForm";
import { DNCEntry } from "@/types/dnc";
import authService from "@/services/authService";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";
import { lazy, Suspense } from "react";
import MyEntriesStatistics from "@/components/agent/my-entries/MyEntriesStatistics";
import MyEntriesFilters from "@/components/agent/my-entries/MyEntriesFilters";
import MyEntriesTable from "@/components/agent/my-entries/MyEntriesTable";

// Dynamic imports for heavy modal/drawer components
const ViewEntryModal = lazy(() => import("@/components/agent/my-entries/ViewEntryModal"));
const DeleteConfirmationDialog = lazy(() => import("@/components/agent/my-entries/DeleteConfirmationDialog"));
const UploadResultsModal = lazy(() => import("@/components/agent/my-entries/UploadResultsModal"));
const EditEntryDrawer = lazy(() => import("@/components/agent/my-entries/EditEntryDrawer"));
const AddEntryDrawer = lazy(() => import("@/components/agent/my-entries/AddEntryDrawer"));
const BulkUploadModal = lazy(() => import("@/components/agent/my-entries/BulkUploadModal"));
const AdvancedFiltersDrawer = lazy(() => import("@/components/agent/my-entries/AdvancedFiltersDrawer"));
const ToggleStatusConfirmationDialog = lazy(() => import("@/components/agent/my-entries/ToggleStatusConfirmationDialog"));

interface Statistics {
  total: number;
  active: number;
  removed: number;
  recentAdditions: number;
  thisWeek: number;
  thisMonth: number;
}

function MyEntriesPage() {
  // Enforce compliance check - redirect if pending compliances
  useComplianceGuard();

  const router = useRouter();
  const [activeView, setActiveView] = useState("entries");
  const [entries, setEntries] = useState<DNCEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<DNCEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [agentFilter, setAgentFilter] = useState("All Agents");
  const [statusFilter, setStatusFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toggleStatusId, setToggleStatusId] = useState<string | null>(null);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [viewEntry, setViewEntry] = useState<DNCEntry | null>(null);
  const [editEntry, setEditEntry] = useState<DNCEntry | null>(null);
  const [editFormData, setEditFormData] = useState({
    consumer_first_name: "",
    consumer_last_name: "",
    phone_1: "",
    phone_2: "",
    address: "",
    remarks: "",
  });
  const [editFieldErrors, setEditFieldErrors] = useState<
    Record<string, string>
  >({});
  const { hasPermission, loading: permissionsLoading } = usePermissions();

  const canViewEntries =
    hasPermission("dnc_entries", "view_all") ||
    hasPermission("dnc_entries", "view_own_only");

  const canViewAllEntries = hasPermission("dnc_entries", "view_all");

  // Refs for auto-focus on error fields
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const phone1Ref = useRef<HTMLInputElement>(null);
  const phone2Ref = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const remarksRef = useRef<HTMLTextAreaElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [addEntryDrawerOpen, setAddEntryDrawerOpen] = useState(false);
  const [newEntry, setNewEntry] = useState({
    consumer_first_name: "",
    consumer_last_name: "",
    phone_1: "",
    phone_2: "",
    address: "",
    remarks: "",
  });
  const [addEntryLoading, setAddEntryLoading] = useState(false);
  const [addEntryErrors, setAddEntryErrors] = useState<Record<string, string>>(
    {}
  );
  const [advancedFilters, setAdvancedFilters] = useState({
    phoneNumber: "",
    nameContains: "",
    remarksContains: "",
    createdBy: "",
    sortBy: "created_at",
    sortOrder: "desc" as "asc" | "desc",
    entriesPerPage: 10,
  });

  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    active: 0,
    removed: 0,
    recentAdditions: 0,
    thisWeek: 0,
    thisMonth: 0,
  });

  // Bulk Upload State
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Deactivation Request State
  const [deactivationRequestOpen, setDeactivationRequestOpen] = useState(false);
  const [selectedEntryForDeactivation, setSelectedEntryForDeactivation] = useState<DNCEntry | null>(null);
  const [submittingDeactivationRequest, setSubmittingDeactivationRequest] = useState(false);
  const [parsedEntries, setParsedEntries] = useState<
    Array<{
      consumer_first_name: string;
      consumer_last_name: string;
      phone_1: string;
      phone_2: string;
      address: string;
      remarks: string;
      status: string;
    }>
  >([]);
  const [dragActive, setDragActive] = useState(false);
  const [bulkUploadLoading, setBulkUploadLoading] = useState(false);
  const [uploadResults, setUploadResults] = useState<{
    totalProcessed: number;
    successCount: number;
    failedCount: number;
    duplicateCount: number;
    successEntries: any[];
    failedEntries: any[];
    duplicateEntries: any[];
  } | null>(null);
  const [showResults, setShowResults] = useState(false);

  // Collapsible Filters state
  const [filtersCollapsed, setFiltersCollapsed] = useState(true);

  // useCallback wrappers for common event handlers
  const handleToggleBulkUpload = useCallback(() => {
    setShowBulkUpload(true);
  }, []);

  const handleToggleAddEntryDrawer = useCallback(() => {
    setAddEntryDrawerOpen(true);
  }, []);

  const handleToggleFilters = useCallback(() => {
    setFiltersCollapsed(prev => !prev);
  }, []);

  const handleToggleDrawer = useCallback(() => {
    setIsDrawerOpen(true);
  }, []);

  const handleClearViewEntry = useCallback(() => {
    setViewEntry(null);
  }, []);

  const handleClearToggleStatus = useCallback(() => {
    setToggleStatusId(null);
  }, []);

  const handleClearDeleteId = useCallback(() => {
    setDeleteId(null);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const handleCloseBulkUpload = useCallback(() => {
    setShowResults(false);
  }, []);

  useEffect(() => {
    if (permissionsLoading) return;
    if (!canViewEntries) {
      router.replace("/dnc/agent/no-access");
    }
  }, [canViewEntries, permissionsLoading, router]);

  useEffect(() => {
    if (permissionsLoading) return;
    if (!canViewAllEntries && agentFilter !== "All Agents") {
      setAgentFilter("All Agents");
    }
  }, [agentFilter, canViewAllEntries, permissionsLoading]);

  useEffect(() => {
    // Reset to page 1 when filters change (but not when only page changes)
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchEntries();
    }
  }, [search, canViewAllEntries ? agentFilter : "All Agents", statusFilter, startDate, endDate]);

  useEffect(() => {
    fetchEntries();
  }, [currentPage]);

  // Auto-focus on first field with error
  useEffect(() => {
    const errorFields = Object.keys(editFieldErrors);
    if (errorFields.length > 0) {
      const fieldToFocus = errorFields[0];
      const refMap: Record<
        string,
        React.RefObject<HTMLInputElement | HTMLTextAreaElement>
      > = {
        consumer_first_name: firstNameRef,
        consumer_last_name: lastNameRef,
        phone_1: phone1Ref,
        phone_2: phone2Ref,
        address: addressRef,
        remarks: remarksRef,
      };

      const ref = refMap[fieldToFocus];
      if (ref && ref.current) {
        setTimeout(() => {
          ref.current?.focus();
        }, 100); // Small delay to ensure the drawer is rendered
      }
    }
  }, [editFieldErrors]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      // Build query parameters
      const params: any = {
        page: currentPage,
        limit: itemsPerPage,
      };

      // Add search filter with phone number normalization
      if (search) {
        // Check if search is a phone number
        if (isPhoneNumberSearch(search)) {
          // Normalize phone number search queries for format-agnostic searching
          params.search = normalizePhoneNumber(search);
        } else {
          // Treat as name search
          params.search = search;
        }
      }

      // Add agent filter
      if (canViewAllEntries && agentFilter && agentFilter !== "All Agents") {
        params.agentId = agentFilter;
      }

      // Add status filter
      if (statusFilter && statusFilter !== "All Status") {
        params.status = statusFilter;
      }

      // Add date range filters
      if (startDate) {
        params.startDate = startDate;
      }

      if (endDate) {
        params.endDate = endDate;
      }

      // Add advanced filters with phone number normalization
      if (advancedFilters.phoneNumber) {
        // Normalize phone number search queries for format-agnostic searching
        let processedPhoneNumber = advancedFilters.phoneNumber;
        // if (isPhoneNumberSearch(advancedFilters.phoneNumber)) {
        //   processedPhoneNumber = advancedFilters.phoneNumber;
        // }
        params.search = processedPhoneNumber;
      }

      if (advancedFilters.nameContains) {
        params.search = advancedFilters.nameContains;
      }

      if (advancedFilters.remarksContains) {
        params.remarksContains = advancedFilters.remarksContains;
      }

      if (advancedFilters.createdBy) {
        params.createdBy = advancedFilters.createdBy;
      }

      // Add sorting
      if (advancedFilters.sortBy) {
        params.sortBy = advancedFilters.sortBy;
        params.sortOrder = advancedFilters.sortOrder;
      }

      // Add entries per page
      if (advancedFilters.entriesPerPage) {
        params.limit = advancedFilters.entriesPerPage;
      }

      const response = await api.get("/dnc/entries", { params });
      const entriesData = response.data?.data || response.data || [];
      const pagination = response.pagination || response.data?.pagination;
      const summary = response.summary || response.data?.summary;

      setEntries(entriesData);
      setFilteredEntries(entriesData);

      // Update pagination state from API response
      if (pagination) {
        setTotalPages(pagination.totalPages || 1);
        setTotalEntries(pagination.total || entriesData.length);
      } else {
        setTotalPages(1);
        setTotalEntries(entriesData.length);
      }

      // Update statistics from API summary
      if (summary) {
        setStatistics({
          total: summary.totalEntries || entriesData.length,
          active: summary.active || 0,
          removed: summary.removed || 0,
          recentAdditions: summary.recent || 0,
          thisWeek: summary.thisWeek || 0,
          thisMonth: summary.thisMonth || 0,
        });
      } else {
        calculateStatistics(entriesData);
      }
    } catch (error: any) {
      // Don't show error toast for 403 errors - they're handled by compliance popup system
      if (error?.response?.status !== 403) {
        toast.error("Failed to load entries");
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (data: DNCEntry[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const stats = {
      total: data.length,
      active: data.filter((e) => e.status === "active").length,
      removed: data.filter(
        (e) => e.status === "inactive" || e.removed_at !== null
      ).length,
      recentAdditions: data.filter((e) => e.created_at && new Date(e.created_at) > dayAgo)
        .length,
      thisWeek: data.filter((e) => e.created_at && new Date(e.created_at) > weekAgo).length,
      thisMonth: data.filter((e) => e.created_at && new Date(e.created_at) > monthAgo).length,
    };

    setStatistics(stats);
  };

  const handleReset = () => {
    setSearch("");
    setAgentFilter("All Agents");
    setStatusFilter("All Status");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const handleExport = () => {
    // Check export permission
    if (!hasPermission("dnc_entries", "export")) {
      toast.error("You don't have permission to export entries.");
      return;
    }

    const headers =
      "Phone 1,Phone 2,Name,Address,Remarks,Status,Created By,Created At,Updated At\n";
    const rows = filteredEntries
      .map(
        (e) =>
          `"${e.phone_1}","${e.phone_2 || ""}","${e.consumer_first_name} ${e.consumer_last_name
          }","${e.address || ""}","${e.remarks}","${e.status}","${e.created_by_name
          }","${e.created_at ? new Date(e.created_at).toLocaleString() : 'N/A'}","${new Date(
            e.updated_at || ''
          ).toLocaleString()}"`
      )
      .join("\n");

    const csvContent = headers + rows;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dnc_entries_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Entries exported successfully");
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    if (!hasPermission("dnc_entries", "deactivate")) {
      toast.error("You don't have permission to delete entries.");
      setDeleteId(null);
      return;
    }

    try {
      await api.delete(`/dnc/entries/${deleteId}`);
      setEntries(entries.filter((e) => e.id !== deleteId));
      setFilteredEntries(filteredEntries.filter((e) => e.id !== deleteId));
      setDeleteId(null);
      toast.success("Entry deleted successfully");
      fetchEntries(); // Refresh the list
    } catch (error: any) {
      // Don't show error toast for 403 errors - they're handled by compliance popup system
      if (error?.response?.status !== 403) {
        toast.error("Failed to delete entry");
      }
    }
  };

  const handleDeactivationRequestSubmit = async (formData: {
    agent_notes: string;
    proof_files: File[];
  }) => {
    if (!selectedEntryForDeactivation) return;

    if (!hasPermission("dnc_entries", "update")) {
      toast.error("You don't have permission to request deactivation.");
      setDeactivationRequestOpen(false);
      setSelectedEntryForDeactivation(null);
      return;
    }

    setSubmittingDeactivationRequest(true);

    try {
      // Create FormData for file upload
      const requestFormData = new FormData();

      // Add request data
      requestFormData.append('entry_id', selectedEntryForDeactivation.id);
      requestFormData.append('agent_notes', formData.agent_notes);

      // Add proof files
      formData.proof_files.forEach((file, index) => {
        requestFormData.append(`proof_file_${index}`, file);
      });

      // Submit deactivation request
      const response = await api.post('/deactivation-requests', requestFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Deactivation request submitted successfully. Admin will review it shortly.');
      setDeactivationRequestOpen(false);
      setSelectedEntryForDeactivation(null);

      // Refresh entries to show any status changes
      fetchEntries();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to submit deactivation request');
    } finally {
      setSubmittingDeactivationRequest(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!toggleStatusId || isTogglingStatus) return;

    if (!hasPermission("dnc_entries", "update")) {
      toast.error("You don't have permission to update entries.");
      setToggleStatusId(null);
      return;
    }

    const entry = entries.find((e) => e.id === toggleStatusId);
    if (!entry) return;

    const newStatus: 'active' | 'inactive' | 'removed' = entry.status === "active" ? "inactive" : "active";

    // If trying to deactivate, open deactivation request form instead
    if (entry.status === "active" && newStatus === "inactive") {
      setSelectedEntryForDeactivation(entry);
      setDeactivationRequestOpen(true);
      setToggleStatusId(null);
      return;
    }

    setIsTogglingStatus(true);

    try {
      await api.patch(`/dnc/entries/${toggleStatusId}`, { status: newStatus });
      setEntries(
        entries.map((e) =>
          e.id === toggleStatusId ? { ...e, status: newStatus } : e
        )
      );
      setFilteredEntries(
        filteredEntries.map((e) =>
          e.id === toggleStatusId ? { ...e, status: newStatus } : e
        )
      );
      setToggleStatusId(null);
      toast.success(
        `Entry ${newStatus === "active" ? "activated" : "deactivated"
        } successfully`
      );
      fetchEntries(); // Refresh the list
    } catch (error: any) {
      // Bug #10 Fix: Provide specific error messages for auth issues
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        // Redirect to login page
        window.location.href = "/dnc/login";
      } else if (error.response?.status === 403) {
        // Don't show error toast for 403 errors - they're handled by compliance popup system
      } else {
        const errorMessage =
          error.response?.data?.message ||
          "Failed to update status. Please try again.";
        toast.error(errorMessage);
      }
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleEditClick = (entry: DNCEntry) => {
    setEditEntry(entry);
    setEditFormData({
      consumer_first_name: entry.consumer_first_name,
      consumer_last_name: entry.consumer_last_name,
      phone_1: entry.phone_1,
      phone_2: entry.phone_2 || "",
      address: entry.address || "",
      remarks: entry.remarks || '',
    });
    // Clear validation errors when opening edit modal
    setEditFieldErrors({});
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editEntry) return;

    if (!hasPermission("dnc_entries", "update")) {
      toast.error("You don't have permission to edit entries.");
      setEditEntry(null);
      return;
    }

    // Validate form before submission
    if (!validateEditForm()) {
      return;
    }

    try {
      // Prepare request body matching API spec
      const updatePayload = {
        consumer_first_name: editFormData.consumer_first_name,
        consumer_last_name: editFormData.consumer_last_name,
        phone_1: editFormData.phone_1,
        phone_2: editFormData.phone_2 || "",
        address: editFormData.address || "",
        remarks: editFormData.remarks,
      };

      const response = await api.patch(
        `/dnc/entries/${editEntry.id}`,
        updatePayload
      );

      // Update the entries list with server response or local data
      const updatedEntry = response.data?.data || {
        ...editEntry,
        ...updatePayload,
        updated_at: new Date().toISOString(),
      };

      setEntries(
        entries.map((entry) =>
          entry.id === editEntry.id ? updatedEntry : entry
        )
      );
      setFilteredEntries(
        filteredEntries.map((entry) =>
          entry.id === editEntry.id ? updatedEntry : entry
        )
      );

      setEditEntry(null);
      setEditFieldErrors({});
      toast.success("Entry updated successfully");
      fetchEntries(); // Refresh the list to get latest data from server
    } catch (error: any) {
      // Don't show error toast for 403 errors - they're handled by compliance popup system
      if (error?.response?.status !== 403) {
        const errorMessage =
          error.response?.data?.message || "Failed to update entry";
        toast.error(errorMessage);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditEntry(null);
    setEditFieldErrors({});
    setEditFormData({
      consumer_first_name: "",
      consumer_last_name: "",
      phone_1: "",
      phone_2: "",
      address: "",
      remarks: "",
    });
  };

  // Validation functions for edit form
  const validateEditField = (name: string, value: string): string => {
    switch (name) {
      case "consumer_first_name":
        if (!value.trim()) {
          return "Enter Valid Name";
        }
        if (!/^[a-zA-Z\s]+$/.test(value)) {
          return "Enter Valid Name";
        }
        if (value.trim().length < 2) {
          return "Enter Valid Name";
        }
        return "";

      case "consumer_last_name":
        if (value && !/^[a-zA-Z\s]+$/.test(value)) {
          return "Enter Valid Name";
        }
        return "";

      case "phone_1":
        if (!value.trim()) {
          return "Phone number 1 is required";
        }
        if (!/^\d{3}-\d{3}-\d{4}$/.test(value)) {
          return "Phone number must be in XXX-XXX-XXXX format";
        }
        return "";

      case "phone_2":
        if (value && !/^\d{3}-\d{3}-\d{4}$/.test(value)) {
          return "Phone number must be in XXX-XXX-XXXX format";
        }
        return "";

      case "address":
        if (value && value?.length > 250) {
          return "Address must not exceed 250 characters";
        }
        return "";

      case "remarks":
        if (value && value?.length > 200) {
          return "Remarks must not exceed 200 characters";
        }
        return "";

      default:
        return "";
    }
  };

  const updateEditField = (name: string, value: string) => {
    let filteredValue = value;

    // Apply input filtering based on field type
    switch (name) {
      case "consumer_first_name":
      case "consumer_last_name":
        // Only allow letters and spaces
        filteredValue = value.replace(/[^a-zA-Z\s]/g, "");
        break;
      case "phone_1":
      case "phone_2":
        // Only allow numbers, will be formatted by handleEditPhoneChange
        filteredValue = value.replace(/\D/g, "");
        break;
      case "address":
        // Allow all characters for address (no restriction)
        break;
      case "remarks":
        // Allow all characters for remarks (no restriction)
        break;
    }

    setEditFormData({ ...editFormData, [name]: filteredValue });

    // Clear error for this field when user starts typing
    if (editFieldErrors[name]) {
      setEditFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateEditForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Validate all fields
    Object.keys(editFormData).forEach((field) => {
      const error = validateEditField(
        field,
        editFormData[field as keyof typeof editFormData]
      );
      if (error) {
        errors[field] = error;
      }
    });

    setEditFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Phone formatting function for edit form
  const formatEditPhoneNumber = (value: string): string => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6)
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(
      6,
      10
    )}`;
  };

  const handleEditPhoneChange = (
    field: "phone_1" | "phone_2",
    value: string
  ) => {
    // Filter to only allow numbers
    const numbersOnly = value.replace(/\D/g, "");
    const formatted = formatEditPhoneNumber(numbersOnly);
    setEditFormData({ ...editFormData, [field]: formatted });

    // Clear error for this field when user starts typing
    if (editFieldErrors[field]) {
      setEditFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Pagination calculations - now using server-side pagination
  const handlePageChange = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleFirstPage = useCallback(() => {
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLastPage = useCallback(() => {
    setCurrentPage(totalPages);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [totalPages]);

  // Add Entry Drawer Functions
  const validateName = (name: string): boolean => {
    const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]{1,49}$/;
    return nameRegex.test(name.trim());
  };

  const validatePhone = (phone: string): boolean => {
    const digitsOnly = phone.replace(/\D/g, "");
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  };

  const formatPhoneNumber = (value: string): string => {
    const digitsOnly = value.replace(/\D/g, "");
    const limitedDigits = digitsOnly.slice(0, 10);
    if (limitedDigits.length <= 3) {
      return limitedDigits;
    } else if (limitedDigits.length <= 6) {
      return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3)}`;
    } else {
      return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(
        3,
        6
      )}-${limitedDigits.slice(6)}`;
    }
  };

  const handleNewEntryChange = (
    field: keyof typeof newEntry,
    value: string
  ) => {
    const errors = { ...addEntryErrors };
    delete errors[field];
    setAddEntryErrors(errors);

    if (field === "consumer_first_name") {
      const cleanedValue = value.replace(/[^a-zA-Z\s]/g, "");
      setNewEntry({ ...newEntry, [field]: cleanedValue });
    } else if (field === "phone_1" || field === "phone_2") {
      const formattedValue = formatPhoneNumber(value);
      setNewEntry({ ...newEntry, [field]: formattedValue });
    } else {
      setNewEntry({ ...newEntry, [field]: value });
    }
  };

  const validateNewEntry = (): boolean => {
    const errors: Record<string, string> = {};

    if (!newEntry.consumer_first_name.trim()) {
      errors.consumer_first_name = "First name is required";
    } else if (!validateName(newEntry.consumer_first_name)) {
      errors.consumer_first_name =
        "First name should only contain letters, spaces, hyphens, and apostrophes";
    }

    // if (!newEntry.consumer_last_name.trim()) {
    //   errors.consumer_last_name = "Last name is required";
    // } else if (!validateName(newEntry.consumer_last_name)) {
    //   errors.consumer_last_name = "Last name should only contain letters, spaces, hyphens, and apostrophes";
    // }

    if (!newEntry.phone_1.trim()) {
      errors.phone_1 = "Phone number is required";
    } else if (!validatePhone(newEntry.phone_1)) {
      errors.phone_1 = "Phone number must be in xxx-xxx-xxxx format";
    }

    if (newEntry.phone_2 && !validatePhone(newEntry.phone_2)) {
      errors.phone_2 = "Phone number must be in xxx-xxx-xxxx format";
    }

    setAddEntryErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddEntry = async () => {
    if (!hasPermission("dnc_entries", "create")) {
      toast.error("You don't have permission to create entries.");
      setAddEntryDrawerOpen(false);
      return;
    }

    if (!validateNewEntry()) {
      return;
    }

    setAddEntryLoading(true);
    try {
      await api.post("/dnc/entries", newEntry);

      // Only show success message after API call completes
      setAddEntryDrawerOpen(false);
      setNewEntry({
        consumer_first_name: "",
        consumer_last_name: "",
        phone_1: "",
        phone_2: "",
        address: "",
        remarks: "",
      });
      setAddEntryErrors({});

      // Show success message after state is updated
      toast.success("Entry added successfully");
      fetchEntries(); // Refresh the list
    } catch (error: any) {
      // Don't show error toast for 403 errors - they're handled by compliance popup system
      if (error?.response?.status !== 403) {
        const errorMessage =
          error.response?.data?.message || "Failed to add entry";
        toast.error(errorMessage);
      }
    } finally {
      setAddEntryLoading(false);
    }
  };

  const handleCancelAddEntry = () => {
    setAddEntryDrawerOpen(false);
    setNewEntry({
      consumer_first_name: "",
      consumer_last_name: "",
      phone_1: "",
      phone_2: "",
      address: "",
      remarks: "",
    });
    setAddEntryErrors({});
  };

  // Bulk Upload Functions
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = async (file: File) => {
    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file");
      return;
    }
    setCsvFile(file);

    try {
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());
      const headers = lines[0].toLowerCase().split(",");

      const parsed: typeof parsedEntries = [];
      const invalidRows: number[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",");
        const entry = {
          consumer_first_name: "",
          consumer_last_name: "",
          phone_1: "",
          phone_2: "",
          address: "",
          remarks: "Customer requested to be added to DNC list",
          status: "active",
        };

        headers.forEach((header, index) => {
          const value = values[index]?.trim().replace(/^"|"$/g, "") || "";
          if (header.includes("first") || header.includes("firstname")) {
            entry.consumer_first_name = value
              .replace(/[^a-zA-Z\s]/g, "")
              .slice(0, 50);
          } else if (header.includes("last") || header.includes("lastname")) {
            entry.consumer_last_name = value
              .replace(/[^a-zA-Z\s]/g, "")
              .slice(0, 50);
          } else if (
            header.includes("phone_1") ||
            header.includes("phone1") ||
            header === "phone"
          ) {
            entry.phone_1 = formatPhoneNumber(value);
          } else if (header.includes("phone_2") || header.includes("phone2")) {
            entry.phone_2 = formatPhoneNumber(value);
          } else if (header.includes("address")) {
            entry.address = value.slice(0, 250);
          } else if (header.includes("remarks") || header.includes("remark")) {
            entry.remarks =
              value.slice(0, 200) ||
              "Customer requested to be added to DNC list";
          }
        });

        // Validate required fields
        const phone1Digits = entry.phone_1.replace(/\D/g, "");
        if (entry.consumer_first_name && phone1Digits.length === 10) {
          parsed.push(entry);
        } else {
          invalidRows.push(i);
        }
      }

      if (invalidRows.length > 0) {
        toast.warning(
          `${invalidRows.length} row(s) skipped due to invalid data`
        );
      }

      if (parsed.length === 0) {
        toast.error(
          "No valid entries found in CSV. Ensure first_name and phone_1 (10 digits) are present."
        );
        setCsvFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      setParsedEntries(parsed);
      toast.success(`Parsed ${parsed.length} valid entries from CSV`);
    } catch (err) {
      toast.error("Failed to parse CSV file");
      setCsvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleBulkUpload = async () => {
    if (!hasPermission("dnc_entries", "bulk_import")) {
      toast.error("You don't have permission to bulk upload entries.");
      setShowBulkUpload(false);
      setCsvFile(null);
      setParsedEntries([]);
      return;
    }

    if (parsedEntries.length === 0) {
      toast.error("No entries to upload");
      return;
    }

    setBulkUploadLoading(true);
    try {
      const response = await api.post("/dnc/bulk/create", {
        entries: parsedEntries,
      });

      if (response.success && response.data) {
        setUploadResults(response.data);
        setShowBulkUpload(false);
        setShowResults(true);

        const { successCount, failedCount, duplicateCount } = response.data;
        if (successCount > 0) {
          toast.success(`Successfully created ${successCount} entries`);
        }
        if (duplicateCount > 0) {
          toast.warning(`${duplicateCount} duplicate entries found`);
        }
        if (failedCount > 0) {
          toast.error(`${failedCount} entries failed`);
        }

        setCsvFile(null);
        setParsedEntries([]);
        fetchEntries(); // Refresh the entries list
      }
    } catch (err: any) {
      // Don't show error toast for 403 errors - they're handled by compliance popup system
      if (err?.response?.status !== 403) {
        toast.error(err.message || "Failed to upload entries");
      }
    } finally {
      setBulkUploadLoading(false);
    }
  };

  const handleCancelBulkUpload = () => {
    setShowBulkUpload(false);
    setCsvFile(null);
    setParsedEntries([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadSample = () => {
    const csvContent =
      "consumer_first_name,consumer_last_name,phone_1,phone_2,address,remarks\nJohn,Doe,5551234567,5559876543,123 Main St New York NY,Customer requested DNC\nJane,Smith,5551122334,,456 Oak Ave Los Angeles CA,Do not contact";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_dnc_entries.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <>
      <AgentLayout
        title="My Entries"
        subtitle="Manage your personal IDNC entries"
        activeView="my-entries"
      >
        <div className="space-y-6">
          {/* Header with Add Entry Button */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">My Entries</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your personal IDNC entries
              </p>
            </div>
            <div className="flex gap-2">
              {hasPermission("dnc_entries", "bulk_import") && (
                <Button
                  onClick={() => setShowBulkUpload(true)}
                  variant="outline"
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Bulk Upload
                </Button>
              )}
              {hasPermission("dnc_entries", "create") && (
                <Button
                  onClick={() => setAddEntryDrawerOpen(true)}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Entry
                </Button>
              )}
            </div>
          </div>

          {/* Statistics Cards */}
          <MyEntriesStatistics statistics={statistics} />

          {/* Global Filters */}
          <MyEntriesFilters
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            startDate={startDate}
            onStartDateChange={setStartDate}
            endDate={endDate}
            onEndDateChange={setEndDate}
            filtersCollapsed={filtersCollapsed}
            onToggleFilters={handleToggleFilters}
            onReset={handleReset}
            canExport={hasPermission("dnc_entries", "export")}
            onExport={handleExport}
          />

          {/* Entries Table */}
          <MyEntriesTable
            entries={filteredEntries}
            loading={loading}
            search={search}
            statusFilter={statusFilter}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            totalEntries={totalEntries}
            totalPages={totalPages}
            canViewAll={canViewAllEntries}
            canUpdate={hasPermission("dnc_entries", "update")}
            canDelete={hasPermission("dnc_entries", "deactivate")}
            canViewOwn={hasPermission("dnc_entries", "view_own_only")}
            onViewEntry={setViewEntry}
            onEditEntry={handleEditClick}
            onDeleteEntry={setDeleteId}
            onPageChange={handlePageChange}
            onFirstPage={handleFirstPage}
            onLastPage={handleLastPage}
            onAddEntry={handleToggleAddEntryDrawer}
          />
        </div>
      </AgentLayout>

      {/* View Entry Modal */}
      <Suspense fallback={null}>
        <ViewEntryModal entry={viewEntry} onClose={handleClearViewEntry} />
      </Suspense>

      {/* Toggle Status Confirmation Dialog */}
      <Suspense fallback={null}>
        <ToggleStatusConfirmationDialog
          isOpen={!!toggleStatusId}
          entryId={toggleStatusId}
          entries={entries}
          isToggling={isTogglingStatus}
          onCancel={handleClearToggleStatus}
          onConfirm={handleToggleStatus}
        />
      </Suspense>

      {/* Delete Confirmation Dialog */}
      <Suspense fallback={null}>
        <DeleteConfirmationDialog
          isOpen={!!deleteId}
          onCancel={handleClearDeleteId}
          onConfirm={handleDelete}
        />
      </Suspense>

      {/* Edit Entry Drawer */}
      <Suspense fallback={null}>
        <EditEntryDrawer
          entry={editEntry}
          formData={editFormData}
          fieldErrors={editFieldErrors}
          firstNameRef={firstNameRef}
          lastNameRef={lastNameRef}
          phone1Ref={phone1Ref}
          phone2Ref={phone2Ref}
          addressRef={addressRef}
          remarksRef={remarksRef}
          onFieldChange={updateEditField}
          onPhoneChange={handleEditPhoneChange}
          onCancel={handleCancelEdit}
          onSubmit={handleEditSubmit}
        />
      </Suspense>

      {/* Advanced Filters Drawer */}
      <Suspense fallback={null}>
        <AdvancedFiltersDrawer
          isOpen={isDrawerOpen}
          filters={advancedFilters}
          onFilterChange={setAdvancedFilters}
          onClose={handleCloseDrawer}
          onApply={fetchEntries}
          onReset={() => {
            setAdvancedFilters({
              phoneNumber: "",
              nameContains: "",
              remarksContains: "",
              createdBy: "",
              sortBy: "created_at",
              sortOrder: "desc",
              entriesPerPage: 10,
            });
          }}
        />
      </Suspense>

      {/* Add Entry Drawer */}
      <Suspense fallback={null}>
        <AddEntryDrawer
          isOpen={addEntryDrawerOpen}
          newEntry={newEntry}
          errors={addEntryErrors}
          loading={addEntryLoading}
          onFieldChange={handleNewEntryChange}
          onCancel={handleCancelAddEntry}
          onSubmit={handleAddEntry}
        />
      </Suspense>

      {/* Bulk Upload Modal */}
      <Suspense fallback={null}>
        <BulkUploadModal
          isOpen={showBulkUpload}
          csvFile={csvFile}
          parsedEntries={parsedEntries}
          dragActive={dragActive}
          loading={bulkUploadLoading}
          onDrag={handleDrag}
          onDrop={handleDrop}
          onFileSelect={handleFileSelect}
          onCancel={handleCancelBulkUpload}
          onUpload={handleBulkUpload}
          onDownloadSample={downloadSample}
          onClearFile={() => {
            setCsvFile(null);
            setParsedEntries([]);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />
      </Suspense>

      {/* Upload Results Modal */}
      <Suspense fallback={null}>
        <UploadResultsModal
          isOpen={showResults}
          results={uploadResults}
          onClose={handleCloseBulkUpload}
        />
      </Suspense>

      {/* Deactivation Request Form */}
      {selectedEntryForDeactivation && (
        <DeactivationRequestForm
          entry={selectedEntryForDeactivation}
          currentUser={{
            id: authService.getCurrentUser()?.id || "unknown",
            name: `${authService.getCurrentUser()?.first_name || ""} ${authService.getCurrentUser()?.last_name || ""}`.trim() || "Current Agent",
            email: authService.getCurrentUser()?.email || "agent@example.com",
          }}
          isOpen={deactivationRequestOpen}
          onClose={() => {
            setDeactivationRequestOpen(false);
            setSelectedEntryForDeactivation(null);
          }}
          onSubmit={handleDeactivationRequestSubmit}
          loading={submittingDeactivationRequest}
        />
      )}
    </>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(MyEntriesPage);
