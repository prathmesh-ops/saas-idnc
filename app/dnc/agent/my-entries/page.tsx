"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { normalizePhoneNumber, isPhoneNumberSearch } from "@/lib/utils/phoneNormalization";
import {
  Plus,
  Search,
  Filter,
  RotateCcw,
  Download,
  Eye,
  Edit,
  Trash2,
  FileSpreadsheet,
  Calendar,
  TrendingUp,
  X,
  CheckCircle,
  Power,
  Phone,
  User,
  Clock,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Save,
  AlertCircle,
  Upload,
  ChevronDown,
  ChevronUp,
  Activity,
  FileText,
} from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";
import { usePermissions } from "@/contexts/PermissionContext";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { DeactivationRequestForm } from "@/components/dnc/DeactivationRequestForm";
import { DNCEntry } from "@/types/dnc";
import { SearchFilter } from "@/components/admin/SearchFilter";
import authService from "@/services/authService";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";

interface Statistics {
  total: number;
  active: number;
  removed: number;
  recentAdditions: number;
  thisWeek: number;
  thisMonth: number;
}

export default function MyEntriesPage() {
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

  console.log(hasPermission("dnc_entries", "update"), "usePermissions");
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
      console.error("Failed to fetch entries:", error);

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

    if (!hasPermission("dnc_entries", "delete")) {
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
      console.error("Failed to delete entry:", error);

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
      console.error('Failed to submit deactivation request:', error);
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
      console.error("Failed to toggle status:", error);

      // Bug #10 Fix: Provide specific error messages for auth issues
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        // Redirect to login page
        window.location.href = "/dnc/login";
      } else if (error.response?.status === 403) {
        // Don't show error toast for 403 errors - they're handled by compliance popup system
        console.log(
          "403 error in status toggle - handled by compliance system"
        );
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
      console.error("Failed to update entry:", error);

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();

    // Bug #11 Fix: Compare dates by calendar day, not time difference
    const dateOnly = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    const nowOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffTime = nowOnly.getTime() - dateOnly.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  // Pagination calculations - now using server-side pagination
  const currentEntries = filteredEntries; // Already paginated by server

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
      console.error("Failed to add entry:", error);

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

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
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

          {/* Statistics Cards - Using StatCard Component */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard
              title="Total Entries"
              value={statistics.total}
              icon={FileSpreadsheet}
              gradient="from-[#1F56A3] to-[#192B42]"
              subtitle="All IDNC entries"
            />
            <StatCard
              title="Active Entries"
              value={statistics.active}
              icon={CheckCircle}
              gradient="from-[#1F56A3] to-[#192B42]"
              subtitle="Currently active"
            />
            <StatCard
              title="Deactivated Entries"
              value={statistics.removed}
              icon={X}
              gradient="from-[#BA2C2C] to-[#192B42]"
              subtitle="Deactivated"
            />
            <StatCard
              title="Recent Entries"
              value={statistics.recentAdditions}
              icon={TrendingUp}
              gradient="from-[#FFC20E] to-[#1F56A3]"
              subtitle="Last 24 hours"
            />
            <StatCard
              title="This Week Entries"
              value={statistics.thisWeek}
              icon={Calendar}
              gradient="from-[#1F56A3] to-[#FFC20E]"
              subtitle="Added this week"
            />
            <StatCard
              title="This Month Entries"
              value={statistics.thisMonth}
              icon={TrendingUp}
              gradient="from-[#192B42] to-[#1F56A3]"
              subtitle="Monthly additions"
            />
          </div>

          {/* Global Filters - Enhanced to match admin styling */}
          <div className="bg-gradient-to-r from-muted/30 via-muted/20 to-transparent border rounded-2xl shadow-lg">
            {/* Collapsible Header Button */}
            <button
              onClick={() => setFiltersCollapsed(!filtersCollapsed)}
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
                    {search || statusFilter || startDate || endDate
                      ? `${[
                        search ? "Search" : "",
                        statusFilter,
                        startDate,
                        endDate,
                      ].filter(Boolean).length
                      } filters active`
                      : "No filters applied"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {(search || statusFilter || startDate || endDate) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReset();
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
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Search */}
                  <SearchFilter
                    value={search}
                    onSearchChange={(value) => {
                      setSearch(value);
                    }}
                  />

                  {/* Status Filter */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5" />
                      Status
                    </label>
                    <div className="relative group">
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all appearance-none bg-[url('data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%236b7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e')] bg-no-repeat bg-right pr-10"
                      >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  {/* Start Date */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Start Date
                    </label>
                    <div className="relative group">
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        max={endDate || new Date().toISOString().split("T")[0]}
                        className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all"
                      />
                    </div>
                  </div>

                  {/* End Date */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      End Date
                    </label>
                    <div className="relative group">
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        max={new Date().toISOString().split("T")[0]}
                        min={startDate || ""}
                        className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background hover:border-primary/50 focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  {hasPermission("dnc_entries", "export") && (
                    <Button
                      onClick={handleExport}
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 hover:text-emerald-600 text-emerald-700 hover:shadow-md transition-all"
                    >
                      <Download className="h-4 w-4" />
                      Export CSV
                    </Button>
                  )}
                  {/* // To be enhanced */}
                  {/* <Button 
                  onClick={() => setIsDrawerOpen(true)} 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 hover:bg-gray-50 hover:text-blue-600 border-blue-200 text-blue-700 hover:shadow-md transition-all"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Advanced Filters
                </Button> */}
                </div>
              </div>
            </div>
          </div>

          {/* Entries Table - Modern Design */}
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-gradient-to-r from-muted/30 to-transparent flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <FileSpreadsheet className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">All Entries</h3>
                  <p className="text-xs text-muted-foreground">
                    {filteredEntries.length} total entries
                  </p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading entries...</p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  {search || statusFilter !== "All Status"
                    ? "No entries match your filters"
                    : "You haven't added any entries yet"}
                </p>
                {!search && statusFilter === "All Status" && (
                  <Button onClick={() => setAddEntryDrawerOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Entry
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                      <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Contact Number
                      </th>
                      <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Date Added
                      </th>
                      <th className="text-center p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Status
                      </th>
                      <th className="text-center p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentEntries.map((entry: any) => (
                      <tr
                        key={entry.id}
                        className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center shadow-sm">
                              <Phone className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-mono text-sm font-semibold text-foreground">
                                {entry.phone_1}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Primary contact
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-sm">
                              <span className="text-primary font-bold text-sm">
                                {entry.consumer_first_name?.charAt(0)}
                                {entry.consumer_last_name?.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">
                                {entry.consumer_first_name}{" "}
                                {entry.consumer_last_name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                ID: {entry.id?.slice(0, 8)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {formatDate(entry.updated_at)}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          {/* Show Pending Removal status if applicable */}
                          {entry.deactivation_request_status === "pending" ? (
                            <div className="flex flex-col items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-white border-2 border-amber-600 shadow-sm">
                                <Clock className="w-1.5 h-1.5" />
                                PENDING DEACTIVATION
                              </span>
                              <span className="text-xs text-gray-500">Admin reviewing</span>
                            </div>
                          ) : entry.status === "active" ? (
                            <div className="flex flex-col items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-bold bg-red-500 text-white border-2 border-red-600 shadow-sm">
                                <AlertCircle className="w-1.5 h-1.5" />
                                DO NOT CALL
                              </span>
                              <span className="text-xs text-gray-500">IDNC Entry</span>
                            </div>
                          ) : entry.status === "inactive" ? (
                            <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                              INACTIVE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400">
                              <div className="w-1.5 h-1.5 rounded-full bg-gray-500"></div>
                              {entry.status}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-1">
                            {(hasPermission("dnc_entries", "view_all") ||
                              hasPermission(
                                "dnc_entries",
                                "view_own_only"
                              )) && (
                                <button
                                  onClick={() => setViewEntry(entry)}
                                  className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 group/btn"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                                </button>
                              )}
                            {hasPermission("dnc_entries", "update") && (
                              <button
                                onClick={() => handleEditClick(entry)}
                                className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                                title="Edit Entry"
                              >
                                <Edit className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                              </button>
                            )}
                            {/* {hasPermission("dnc_entries", "update") && (
                              <button
                                onClick={() => setToggleStatusId(entry.id)}
                                disabled={entry.deactivation_request_status === "pending"}
                                className={`p-2 rounded-lg transition-all duration-200 group/btn ${entry.deactivation_request_status === "pending"
                                  ? "opacity-50 cursor-not-allowed"
                                  : entry.status === "active"
                                    ? "hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                                    : "hover:bg-green-100 dark:hover:bg-green-900/30"
                                  }`}
                                title={
                                  entry.deactivation_request_status === "pending"
                                    ? "Deactivation request pending"
                                    : entry.status === "active"
                                      ? "Request Deactivation"
                                      : "Activate"
                                }
                              >
                                <Power
                                  className={`w-4 h-4 group-hover/btn:scale-110 transition-transform ${entry.status === "active"
                                    ? "text-yellow-600"
                                    : "text-green-600"
                                    }`}
                                />
                              </button>
                            )} */}
                          {entry.status === "active" && <button
                            onClick={() => setDeleteId(entry.id)}
                            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="Delete Entry"
                          >
                            <Trash2 className="w-4 h-4 text-red-600 group-hover/btn:scale-110 transition-transform" />
                          </button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-card border rounded-2xl shadow-sm p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, totalEntries)} of{" "}
                  {totalEntries} entries
                </p>

                <div className="flex items-center gap-2">
                  {/* First Page */}
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg border font-medium text-sm hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    First
                  </button>

                  {/* Previous */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {/* Page Numbers */}
                  <div className="hidden sm:flex items-center gap-1">
                    {getPageNumbers().map((page, index) =>
                      page === "..." ? (
                        <span
                          key={`ellipsis-${index}`}
                          className="px-3 py-2 text-muted-foreground"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page as number)}
                          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${currentPage === page
                            ? "bg-primary text-primary-foreground shadow-md scale-105"
                            : "border hover:bg-muted hover:scale-105"
                            }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  {/* Mobile Page Indicator */}
                  <div className="sm:hidden px-4 py-2 bg-muted rounded-lg font-medium text-sm">
                    {currentPage} / {totalPages}
                  </div>

                  {/* Next */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {/* Last Page */}
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-lg border font-medium text-sm hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Last
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </AgentLayout>

      {/* View Entry Modal - Enhanced UI */}
      {viewEntry && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-white to-[#F8F9FA] [scrollbar-width:none] h-[90vh] overflow-y-auto border border-[#1F56A3]/20 rounded-3xl max-w-2xl w-full p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Enhanced Header */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#1F56A3]/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl shadow-lg">
                  <Eye className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-[#192B42] to-[#1F56A3] bg-clip-text text-transparent">
                    Entry Details
                  </h2>
                  <p className="text-sm text-[#7A7B7B] mt-1">
                    Complete DNC entry information
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewEntry(null)}
                className="p-3 hover:bg-[#1F56A3]/10 rounded-xl transition-all duration-200 group"
              >
                <X className="h-6 w-6 text-[#7A7B7B] group-hover:text-[#BA2C2C] transition-colors" />
              </button>
            </div>

            {/* Content Sections */}
            <div className="space-y-6">
              {/* Consumer Information Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-xl">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">
                    Consumer Information
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                      Full Name
                    </p>
                    <p className="text-lg font-semibold text-[#192B42] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                      {viewEntry.consumer_first_name}{" "}
                      {viewEntry.consumer_last_name}
                    </p>
                  </div>
                  {viewEntry.address && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                        Address
                      </p>
                      <p className="text-sm text-[#7A7B7B] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                        {viewEntry.address}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Information Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                    <Phone className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">
                    Contact Information
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                      Primary Phone
                    </p>
                    <p className="text-lg font-mono font-semibold text-[#1F56A3] bg-[#1F56A3]/10 px-4 py-2 rounded-lg border border-[#1F56A3]/30">
                      {viewEntry.phone_1}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                      Secondary Phone
                    </p>
                    <p className="text-lg font-mono font-semibold text-[#1F56A3] bg-[#1F56A3]/10 px-4 py-2 rounded-lg border border-[#1F56A3]/30">
                      {viewEntry.phone_2 || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Information Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] rounded-xl">
                    <Activity className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">
                    Status Information
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                      Current Status
                    </p>
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold shadow-md ${viewEntry.status === "active"
                          ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white"
                          : viewEntry.status === "inactive"
                            ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white"
                            : "bg-gradient-to-r from-red-500 to-red-600 text-white"
                          }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full bg-white animate-pulse`}
                        ></div>
                        {viewEntry.status ? (
                          viewEntry.status.charAt(0).toUpperCase() +
                          viewEntry.status.slice(1)
                        ) : (
                          'Unknown'
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                      Added By
                    </p>
                    <p className="text-lg font-semibold text-[#192B42] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                      {viewEntry.created_by_name}
                    </p>
                  </div>
                </div>
              </div>

              {/* Remarks Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#FFC20E] to-[#BA2C2C] rounded-xl">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">
                    Remarks
                  </h3>
                </div>
                <div className="bg-gradient-to-br from-[#F8F9FA] to-white rounded-xl p-4 border border-[#1F56A3]/20">
                  <p className="text-[#7A7B7B] leading-relaxed">
                    {viewEntry.remarks ? viewEntry.remarks : "N/A"}
                  </p>
                </div>
              </div>

              {/* Timestamp Information Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">
                    Timestamp Information
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                      Created At
                    </p>
                    <p className="text-sm font-medium text-[#7A7B7B] bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                      {viewEntry.created_at ? new Date(viewEntry.created_at).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                  {viewEntry.updated_at && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                        Updated At
                      </p>
                      <p className="text-sm font-medium text-[#7A7B7B] bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                        {viewEntry.updated_at
                          ? new Date(viewEntry.updated_at).toLocaleString()
                          : "Never Updated"}
                      </p>
                    </div>
                  )}
                  {viewEntry.removed_at && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                        Removed At
                      </p>
                      <p className="text-sm font-medium text-[#7A7B7B] bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                        {new Date(viewEntry.removed_at).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Enhanced Close Button */}
            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setViewEntry(null)}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/80 hover:to-[#192B42]/80 text-white rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Status Confirmation Dialog - Enhanced */}
      {toggleStatusId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-2">
              {entries.find((e) => e.id === toggleStatusId)?.status === "active"
                ? "Request Entry Deactivation"
                : "Activate Entry"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {entries.find((e) => e.id === toggleStatusId)?.status === "active"
                ? "This will submit a deactivation request for admin review. You'll need to provide supporting documents and notes explaining why this entry should be deactivated."
                : "Are you sure you want to activate this entry? It will be marked as active."}
            </p>
            <div className="flex gap-3 justify-end">
              <Button onClick={() => setToggleStatusId(null)} variant="outline">
                Cancel
              </Button>
              <Button
                onClick={handleToggleStatus}
                disabled={isTogglingStatus}
                className={
                  entries.find((e) => e.id === toggleStatusId)?.status ===
                    "active"
                    ? "bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                }
              >
                {isTogglingStatus ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    {entries.find((e) => e.id === toggleStatusId)?.status ===
                      "active"
                      ? "Request Deactivation"
                      : "Activate"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog - Enhanced */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-2">Delete Entry</h2>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this entry? This action cannot be
              undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button onClick={() => setDeleteId(null)} variant="outline">
                Cancel
              </Button>
              <Button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Entry Right Drawer - Outside DashboardLayout */}
      {editEntry && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleCancelEdit}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-background shadow-2xl z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-xl">
                    <Edit className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">
                      Edit IDNC Entry
                    </h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Update entry information
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCancelEdit}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Edit Form */}
              <form onSubmit={handleEditSubmit} className="space-y-6">
                {/* Entry ID Display */}
                <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Entry ID
                    </p>
                  </div>
                  <p className="font-mono text-sm text-foreground">
                    {editEntry.id}
                  </p>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <User className="h-4 w-4 text-emerald-600" />
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={firstNameRef}
                      type="text"
                      value={editFormData.consumer_first_name}
                      onChange={(e) =>
                        updateEditField("consumer_first_name", e.target.value)
                      }
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${editFieldErrors.consumer_first_name
                        ? "border-red-400 bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                    />
                    {editFieldErrors.consumer_first_name && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {editFieldErrors.consumer_first_name}
                      </p>
                    )}
                  </div>
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <User className="h-4 w-4 text-emerald-600" />
                      Last Name
                    </label>
                    <input
                      ref={lastNameRef}
                      type="text"
                      value={editFormData.consumer_last_name}
                      onChange={(e) =>
                        updateEditField("consumer_last_name", e.target.value)
                      }
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${editFieldErrors.consumer_last_name
                        ? "border-red-400 bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                    />
                    {editFieldErrors.consumer_last_name && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {editFieldErrors.consumer_last_name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone Numbers */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <Phone className="h-4 w-4 text-emerald-600" />
                      Phone Number 1 <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={phone1Ref}
                      type="tel"
                      value={editFormData.phone_1}
                      onChange={(e) =>
                        handleEditPhoneChange("phone_1", e.target.value)
                      }
                      placeholder="XXX-XXX-XXXX"
                      maxLength={12}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base font-mono transition-all duration-200 ${editFieldErrors.phone_1
                        ? "border-red-400 bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                    />
                    {editFieldErrors.phone_1 && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {editFieldErrors.phone_1}
                      </p>
                    )}
                  </div>
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      Phone Number 2
                    </label>
                    <input
                      ref={phone2Ref}
                      type="tel"
                      value={editFormData.phone_2}
                      onChange={(e) =>
                        handleEditPhoneChange("phone_2", e.target.value)
                      }
                      placeholder="XXX-XXX-XXXX"
                      maxLength={12}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base font-mono transition-all duration-200 ${editFieldErrors.phone_2
                        ? "border-red-400 bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                    />
                    {editFieldErrors.phone_2 && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {editFieldErrors.phone_2}
                      </p>
                    )}
                  </div>
                </div>

                {/* Address */}
                <div className="group/input">
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                    Address
                  </label>
                  <input
                    ref={addressRef}
                    type="text"
                    value={editFormData.address}
                    onChange={(e) => updateEditField("address", e.target.value)}
                    placeholder="Enter complete address"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${editFieldErrors.address
                      ? "border-red-400 bg-red-50/50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                  />
                  {editFieldErrors.address && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                      <AlertCircle className="h-4 w-4" />
                      {editFieldErrors.address}
                    </p>
                  )}
                </div>

                {/* Remarks */}
                <div className="group/input">
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                    Remarks
                  </label>
                  <textarea
                    ref={remarksRef}
                    value={editFormData.remarks}
                    onChange={(e) => updateEditField("remarks", e.target.value)}
                    placeholder="Add any additional notes or remarks"
                    rows={4}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none text-base transition-all duration-200 ${editFieldErrors.remarks
                      ? "border-red-400 bg-red-50/50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                  />
                  {editFieldErrors.remarks && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                      <AlertCircle className="h-4 w-4" />
                      {editFieldErrors.remarks}
                    </p>
                  )}
                </div>

                {/* Status Display */}
                <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Current Status
                      </p>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${editEntry.status === "active"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                          }`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${editEntry.status === "active"
                            ? "bg-emerald-500"
                            : "bg-gray-500"
                            }`}
                        ></div>
                        {editEntry.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Created By
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {editEntry.created_by_name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    onClick={handleCancelEdit}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Update Entry
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Right-Side Drawer for Advanced Filters */}
      {isDrawerOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-full w-96 bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <SlidersHorizontal className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Advanced Filters
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Fine-tune your search
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Phone Number Filter */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <Phone className="h-4 w-4 text-primary" />
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="Search phone numbers..."
                    value={advancedFilters.phoneNumber}
                    onChange={(e) =>
                      setAdvancedFilters({
                        ...advancedFilters,
                        phoneNumber: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  />
                </div>

                {/* Name Contains Filter */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <User className="h-4 w-4 text-primary" />
                    Name Contains
                  </label>
                  <input
                    type="text"
                    placeholder="Search in names..."
                    value={advancedFilters.nameContains}
                    onChange={(e) =>
                      setAdvancedFilters({
                        ...advancedFilters,
                        nameContains: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  />
                </div>

                {/* Remarks Contains Filter */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <FileSpreadsheet className="h-4 w-4 text-primary" />
                    Remarks Contains
                  </label>
                  <textarea
                    placeholder="Search in remarks..."
                    value={advancedFilters.remarksContains}
                    onChange={(e) =>
                      setAdvancedFilters({
                        ...advancedFilters,
                        remarksContains: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background resize-none"
                  />
                </div>

                {/* Sort Options */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Sort By
                  </label>
                  <select
                    value={advancedFilters.sortBy}
                    onChange={(e) =>
                      setAdvancedFilters({
                        ...advancedFilters,
                        sortBy: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  >
                    <option value="created_at">Date Created</option>
                    <option value="updated_at">Last Updated</option>
                    <option value="consumer_first_name">First Name</option>
                    <option value="consumer_last_name">Last Name</option>
                    <option value="phone_1">Phone Number</option>
                  </select>
                </div>

                {/* Sort Order */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <ChevronRight className="h-4 w-4 text-primary" />
                    Sort Order
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        setAdvancedFilters({
                          ...advancedFilters,
                          sortOrder: "asc",
                        })
                      }
                      className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${advancedFilters.sortOrder === "asc"
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background hover:bg-muted border-border"
                        }`}
                    >
                      Ascending
                    </button>
                    <button
                      onClick={() =>
                        setAdvancedFilters({
                          ...advancedFilters,
                          sortOrder: "desc",
                        })
                      }
                      className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${advancedFilters.sortOrder === "desc"
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background hover:bg-muted border-border"
                        }`}
                    >
                      Descending
                    </button>
                  </div>
                </div>

                {/* Entries Per Page */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <FileSpreadsheet className="h-4 w-4 text-primary" />
                    Entries Per Page
                  </label>
                  <select
                    value={advancedFilters.entriesPerPage}
                    onChange={(e) =>
                      setAdvancedFilters({
                        ...advancedFilters,
                        entriesPerPage: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  >
                    <option value={5}>5 entries</option>
                    <option value={10}>10 entries</option>
                    <option value={25}>25 entries</option>
                    <option value={50}>50 entries</option>
                    <option value={100}>100 entries</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t bg-gradient-to-r from-muted/30 to-transparent">
                <div className="flex gap-3">
                  <Button
                    onClick={() => {
                      setAdvancedFilters({
                        phoneNumber: "",
                        nameContains: "",
                        remarksContains: "",
                        createdBy: "",
                        sortBy: "created_at",
                        sortOrder: "desc",
                        entriesPerPage: 10,
                      });
                      setIsDrawerOpen(false);
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Reset All
                  </Button>
                  <Button
                    onClick={() => {
                      setIsDrawerOpen(false);
                      fetchEntries();
                    }}
                    className="flex-1 bg-gradient-to-r from-primary to-primary/80"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Apply Filters
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add Entry Drawer */}
      {addEntryDrawerOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={handleCancelAddEntry}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-full w-[500px] bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl">
                      <Plus className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Add New IDNC Entry
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Create a new IDNC registry entry
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCancelAddEntry}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddEntry();
                  }}
                  className="space-y-6"
                >
                  {/* Consumer Name */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <User className="h-4 w-4 text-primary" />
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newEntry.consumer_first_name}
                        onChange={(e) =>
                          handleNewEntryChange(
                            "consumer_first_name",
                            e.target.value
                          )
                        }
                        placeholder="John"
                        className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${addEntryErrors.consumer_first_name
                          ? "border-red-500"
                          : ""
                          }`}
                      />
                      {addEntryErrors.consumer_first_name && (
                        <p className="text-xs text-red-500 mt-1">
                          {addEntryErrors.consumer_first_name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <User className="h-4 w-4 text-primary" />
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={newEntry.consumer_last_name}
                        onChange={(e) =>
                          handleNewEntryChange(
                            "consumer_last_name",
                            e.target.value
                          )
                        }
                        placeholder="Doe"
                        className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${addEntryErrors.consumer_last_name
                          ? "border-red-500"
                          : ""
                          }`}
                      />
                      {/* {addEntryErrors.consumer_last_name && (
                          <p className="text-xs text-red-500 mt-1">{addEntryErrors.consumer_last_name}</p>
                        )} */}
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <Phone className="h-4 w-4 text-primary" />
                        Phone Number 1 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={newEntry.phone_1}
                        onChange={(e) =>
                          handleNewEntryChange("phone_1", e.target.value)
                        }
                        placeholder="555-123-4567"
                        maxLength={12}
                        className={`w-full px-4 py-3 font-mono border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${addEntryErrors.phone_1 ? "border-red-500" : ""
                          }`}
                      />
                      {addEntryErrors.phone_1 && (
                        <p className="text-xs text-red-500 mt-1">
                          {addEntryErrors.phone_1}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        Phone Number 2
                      </label>
                      <input
                        type="tel"
                        value={newEntry.phone_2}
                        onChange={(e) =>
                          handleNewEntryChange("phone_2", e.target.value)
                        }
                        placeholder="555-987-6543"
                        maxLength={12}
                        className={`w-full px-4 py-3 font-mono border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${addEntryErrors.phone_2 ? "border-red-500" : ""
                          }`}
                      />
                      {addEntryErrors.phone_2 && (
                        <p className="text-xs text-red-500 mt-1">
                          {addEntryErrors.phone_2}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <svg
                        className="w-4 h-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Address
                    </label>
                    <input
                      type="text"
                      value={newEntry.address}
                      onChange={(e) =>
                        handleNewEntryChange("address", e.target.value)
                      }
                      placeholder="123 Main St, City, State"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200"
                    />
                  </div>

                  {/* Remarks */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                      Remarks
                    </label>
                    <textarea
                      value={newEntry.remarks}
                      onChange={(e) =>
                        handleNewEntryChange("remarks", e.target.value)
                      }
                      placeholder="Additional notes or comments..."
                      rows={4}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 resize-none"
                    />
                  </div>
                </form>
              </div>

              {/* Footer */}
              <div className="p-6 border-t bg-gradient-to-r from-muted/30 to-transparent">
                <div className="flex gap-3">
                  <Button
                    onClick={handleCancelAddEntry}
                    variant="outline"
                    className="flex-1"
                    disabled={addEntryLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddEntry}
                    className="flex-1 bg-gradient-to-r from-primary to-primary/80"
                    disabled={addEntryLoading}
                  >
                    {addEntryLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Adding...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Add Entry
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUpload && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleCancelBulkUpload}
          />
          <div className="fixed inset-y-0 right-0 w-full max-w-xl bg-background shadow-2xl z-50 flex flex-col">
            {/* Header */}
            <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
                    <Upload className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Bulk Upload Entries</h2>
                    <p className="text-sm text-muted-foreground">
                      Upload a CSV file with IDNC entries
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCancelBulkUpload}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Download Sample */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                <div>
                  <p className="font-medium">Need a template?</p>
                  <p className="text-sm text-muted-foreground">
                    Download our sample CSV file
                  </p>
                </div>
                <Button
                  onClick={downloadSample}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Sample
                </Button>
              </div>

              {/* Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
                  }`}
              >
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="font-medium mb-2">
                  Drag and drop your CSV file here
                </p>
                <p className="text-sm text-muted-foreground mb-4">or</p>
                <label className="cursor-pointer">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={(e) =>
                      e.target.files?.[0] && handleFileSelect(e.target.files[0])
                    }
                  />
                  <span className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                    Browse Files
                  </span>
                </label>
              </div>

              {/* Selected File */}
              {csvFile && (
                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800 dark:text-green-200">
                        {csvFile.name}
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        {parsedEntries.length} entries parsed
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setCsvFile(null);
                      setParsedEntries([]);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="p-2 hover:bg-green-100 dark:hover:bg-green-900 rounded-lg transition-colors"
                  >
                    <X className="h-4 w-4 text-green-600" />
                  </button>
                </div>
              )}

              {/* Preview */}
              {parsedEntries.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold">Preview (First 5 entries)</h3>
                  <div className="border rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          <th className="p-3 text-left font-medium">Name</th>
                          <th className="p-3 text-left font-medium">Phone 1</th>
                          <th className="p-3 text-left font-medium">Phone 2</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedEntries.slice(0, 5).map((entry, idx) => (
                          <tr key={idx} className="border-t">
                            <td className="p-3">
                              {entry.consumer_first_name}{" "}
                              {entry.consumer_last_name}
                            </td>
                            <td className="p-3 font-mono">{entry.phone_1}</td>
                            <td className="p-3 font-mono">
                              {entry.phone_2 || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {parsedEntries.length > 5 && (
                    <p className="text-sm text-muted-foreground text-center">
                      And {parsedEntries.length - 5} more entries...
                    </p>
                  )}
                </div>
              )}

              {/* Format Info */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  CSV Format Requirements
                </h4>
                <ul className="text-sm text-blue-600 dark:text-blue-400 space-y-1">
                  <li>
                    • Headers: consumer_first_name, consumer_last_name, phone_1,
                    phone_2, address, remarks
                  </li>
                  <li>• First name and phone_1 are required</li>
                  <li>• Phone numbers must be 10 digits</li>
                  <li>• Address max 250 chars, remarks max 200 chars</li>
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t bg-gradient-to-r from-muted/30 to-transparent">
              <div className="flex gap-3">
                <Button
                  onClick={handleCancelBulkUpload}
                  variant="outline"
                  className="flex-1"
                  disabled={bulkUploadLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleBulkUpload}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700"
                  disabled={bulkUploadLoading || parsedEntries.length === 0}
                >
                  {bulkUploadLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload {parsedEntries.length} Entries
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Upload Results Modal */}
      {showResults && uploadResults && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="text-center mb-6">
              <div
                className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${uploadResults.failedCount === 0
                  ? "bg-green-100"
                  : "bg-yellow-100"
                  }`}
              >
                {uploadResults.failedCount === 0 ? (
                  <CheckCircle className="h-8 w-8 text-green-600" />
                ) : (
                  <AlertCircle className="h-8 w-8 text-yellow-600" />
                )}
              </div>
              <h3 className="text-xl font-bold mb-2">Upload Complete</h3>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <span className="text-green-700 dark:text-green-300">
                  Successful
                </span>
                <span className="font-bold text-green-700 dark:text-green-300">
                  {uploadResults.successCount}
                </span>
              </div>
              {uploadResults.duplicateCount > 0 && (
                <div className="flex justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <span className="text-yellow-700 dark:text-yellow-300">
                    Duplicates
                  </span>
                  <span className="font-bold text-yellow-700 dark:text-yellow-300">
                    {uploadResults.duplicateCount}
                  </span>
                </div>
              )}
              {uploadResults.failedCount > 0 && (
                <div className="flex justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <span className="text-red-700 dark:text-red-300">Failed</span>
                  <span className="font-bold text-red-700 dark:text-red-300">
                    {uploadResults.failedCount}
                  </span>
                </div>
              )}
            </div>

            <Button onClick={() => setShowResults(false)} className="w-full">
              Close
            </Button>
          </div>
        </div>
      )}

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
