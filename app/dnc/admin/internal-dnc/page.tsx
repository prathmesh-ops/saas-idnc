//@ts-nocheck
"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  FileText,
  CheckCircle,
  XCircle,
  TrendingUp,
  Calendar,
  Download,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Phone,
  User,
  Clock,
  AlertCircle,
  X,
  Power,
  Upload,
  Activity,
  ChevronDown,
  ChevronUp,
  Filter,
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { StatCard } from "@/components/admin/stat-card";
import {
  GlobalFilter,
  GlobalFilterState,
} from "@/components/admin/global-filter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  InternalDNCSidebar,
  InternalDNCFormValues,
  emptyInternalDNCValues,
} from "@/components/admin/internal-dnc-sidebar";
import { AIInsightsButton } from "@/components/admin/ai-insights-button";
import { AIInsightsSheet } from "@/components/admin/ai-insights-sheet";
import { DNCAIInsights } from "@/components/admin/dnc-ai-insights";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { DeactivationRequestForm } from "@/components/dnc/DeactivationRequestForm";
import { formatDistanceToNow } from "date-fns";
import { toast } from "react-toastify";
import api from "@/services/api";
import { useAdminPermissions } from "@/hooks/useAdminPermissions";

interface DNCEntry {
  id: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address?: string;
  created_by_name: string;
  created_by_email: string;
  remarks: string;
  created_at: string;
  status: "active" | "inactive" | "removed";
  removed_at?: string;
}

interface EntryForm {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
}

export default function InternalDNCPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [entries, setEntries] = useState<DNCEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("internal-dnc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [pageLimit, setPageLimit] = useState(10);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">(
    "add"
  );
  const [editValues, setEditValues] = useState<
    InternalDNCFormValues | undefined
  >(undefined);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [entryToUpdate, setEntryToUpdate] = useState<DNCEntry | null>(null);
  const [statusAction, setStatusAction] = useState<"activate" | "deactivate" | "remove" | "recover">("remove");
  const [viewEntry, setViewEntry] = useState<DNCEntry | null>(null);
  const [showAddDrawer, setShowAddDrawer] = useState(false);
  const [addEntries, setAddEntries] = useState<EntryForm[]>([{ consumer_first_name: "", consumer_last_name: "", phone_1: "", phone_2: "", address: "", remarks: "" }]);
  const [addEntryErrors, setAddEntryErrors] = useState<Record<number, Record<string, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadMode, setUploadMode] = useState<"manual" | "bulk">("manual");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [parsedEntries, setParsedEntries] = useState<EntryForm[]>([]);
  const [invalidEntries, setInvalidEntries] = useState<Array<{ row: number; data: any; errors: string[] }>>([]);
  const [dragActive, setDragActive] = useState(false);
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
  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);
  const [deactivationRequestOpen, setDeactivationRequestOpen] = useState(false);
  const [selectedEntryForDeactivation, setSelectedEntryForDeactivation] = useState<DNCEntry | null>(null);
  const [submittingDeactivationRequest, setSubmittingDeactivationRequest] = useState(false);
  const { canAccess } = useAdminPermissions();

  // Collapsible Filters state
  const [filtersCollapsed, setFiltersCollapsed] = useState(true);
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    searchName: "",
    searchPhone: "",
  });
  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([]);

  // Refs for auto-focus on error fields in manual entry
  const fieldRefs = useRef<Record<number, Record<string, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  // Auto-focus on first field with error in manual entry
  useEffect(() => {
    const errorEntries = Object.keys(addEntryErrors);
    if (errorEntries.length > 0) {
      // Find the first entry with errors
      const firstEntryIndex = parseInt(errorEntries[0]);
      const entryErrors = addEntryErrors[firstEntryIndex];

      if (entryErrors) {
        // Find the first field with an error in this entry
        const firstErrorField = Object.keys(entryErrors)[0];

        const element = fieldRefs.current[firstEntryIndex]?.[firstErrorField as keyof typeof fieldRefs.current[0]];
        if (element) {
          setTimeout(() => {
            element.focus();
          }, 100); // Small delay to ensure the drawer is rendered
        }
      }
    }
  }, [addEntryErrors]);

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(() => {
    fetchEntries();

  }, [currentPage, pageLimit, globalFilters]);

  const handlePageLimitChange = (newLimit: number) => {
    setPageLimit(newLimit);
    setCurrentPage(1); // Reset to first page when changing page limit
  };

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );

      const response = await dncInternalService.getEntries(
        currentPage,
        pageLimit,
        globalFilters.searchName || globalFilters.searchPhone,
        globalFilters.agentFilter,
        globalFilters.statusFilter,
        globalFilters.dateRange,
        globalFilters.startDate,
        globalFilters.endDate
      );

      const mappedEntries = (response.data || []).map((entry: any) => ({
        id: entry.id.toString(),
        consumer_first_name: entry.consumer_first_name,
        consumer_last_name: entry.consumer_last_name,
        phone_1: entry.phone_1,
        phone_2: entry.phone_2,
        address: entry.address,
        created_by_name: entry.created_by_name,
        created_by_email: entry.created_by_email,
        remarks: entry.remarks,
        created_at: entry.created_at,
        status: (entry.status || "active") as "active" | "inactive" | "removed",
        removed_at: entry.removed_at,
      }));

      setEntries(mappedEntries);
      setTotalPages(response.pagination?.totalPages || 1);
      setTotalEntries(response.pagination?.total || 0);
    } catch (error: any) {
      console.error("Failed to fetch entries:", error);
      toast.error(error.message || "Failed to fetch DNC entries");
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const response = await dncAgentsService.getAgents();
      const agentsList = (response.data || []).map((a: any) => ({
        id: a.id.toString(),
        name: `${a.first_name} ${a.last_name}`,
      }));
      setAgents(agentsList);
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    }
  };

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    removed: 0,
    recentAdditions: 0,
    thisWeekCount: 0,
    thisMonthCount: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);
  const fetchStats = async () => {
    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );
      const statsData = await dncInternalService.getDNCStats();
      console.log(statsData, "stats");
      setStats(statsData);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      // Fallback to calculating from current entries
      const total = totalEntries;
      const active = entries.filter((e) => e.status === "active").length;
      const removed = entries.filter((e) => e.status === "removed").length;
      const oneDayAgo = new Date(Date.now() - 86400000);
      const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
      const oneMonthAgo = new Date(Date.now() - 30 * 86400000);
      const recentAdditions = entries.filter(
        (e) => new Date(e.created_at) > oneDayAgo
      ).length;
      const thisWeekCount = entries.filter(
        (e) => new Date(e.created_at) > oneWeekAgo
      ).length;
      const thisMonthCount = entries.filter(
        (e) => new Date(e.created_at) > oneMonthAgo
      ).length;
      setStats({
        total,
        active,
        removed,
        recentAdditions,
        thisWeekCount,
        thisMonthCount,
      });
    }
  };

  // Since filtering is done server-side, we just use the entries directly
  const filteredEntries = entries;

  const handleAddEntry = () => {
    setShowAddDrawer(true);
    setAddEntries([{ consumer_first_name: "", consumer_last_name: "", phone_1: "", phone_2: "", address: "", remarks: "" }]);
  };

  const addNewEntry = () => {
    setAddEntries([...addEntries, { consumer_first_name: "", consumer_last_name: "", phone_1: "", phone_2: "", address: "", remarks: "" }]);
  };

  const removeEntry = (index: number) => {
    if (addEntries.length > 1) {
      setAddEntries(addEntries.filter((_, i) => i !== index));
    }
  };

  const validateAndFormatPhone = (phone: string): { valid: boolean; formatted: string; error?: string } => {
    if (!phone.trim()) {
      return { valid: false, formatted: "", error: "Phone number is required" };
    }

    // Remove all non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');

    // Handle country codes (+1, +44, etc.)
    if (phone.startsWith('+')) {
      // For international numbers, accept 11-15 digits (country code + number)
      if (cleanPhone.length >= 10 && cleanPhone.length <= 15) {
        return { valid: true, formatted: phone };
      } else {
        return { valid: false, formatted: "", error: "Invalid international phone number format" };
      }
    } else {
      // For US numbers without country code, expect exactly 10 digits
      if (cleanPhone.length === 10) {
        // Format as XXX-XXX-XXXX
        const formatted = `${cleanPhone.slice(0, 3)}-${cleanPhone.slice(3, 6)}-${cleanPhone.slice(6)}`;
        return { valid: true, formatted };
      } else {
        return { valid: false, formatted: "", error: "US phone numbers must be exactly 10 digits" };
      }
    }
  };

  const validateName = (name: string, fieldName: string): { valid: boolean; error?: string } => {
    if (!name.trim()) {
      return { valid: false, error: `${fieldName} is required` };
    }

    const cleanName = name.trim();

    // Check length
    if (cleanName.length < 2) {
      return { valid: false, error: `${fieldName} must be at least 2 characters` };
    }

    if (cleanName.length > 50) {
      return { valid: false, error: `${fieldName} must not exceed 50 characters` };
    }

    // Check for valid characters (letters, spaces, hyphens, apostrophes)
    if (!/^[a-zA-Z\s'-]+$/.test(cleanName)) {
      return { valid: false, error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
    }

    return { valid: true };
  };

  const updateEntry = (index: number, field: keyof EntryForm, value: string) => {
    const updated = [...addEntries];

    // Apply validation and formatting
    if (field === 'consumer_first_name' || field === 'consumer_last_name') {
      // Remove special characters, numbers, and hyphens - allow only letters and spaces
      updated[index][field] = value.replace(/[^a-zA-Z\s]/g, '');
    } else if (field === 'remarks') {
      // Remove numbers, special characters, and hyphens - allow only letters and spaces
      updated[index][field] = value.replace(/[^a-zA-Z\s]/g, '');
    } else if (field === 'phone_1' || field === 'phone_2') {
      // Format phone number to xxx-xxx-xxxx
      const digits = value.replace(/\D/g, '');
      if (digits.length <= 3) {
        updated[index][field] = digits;
      } else if (digits.length <= 6) {
        updated[index][field] = `${digits.slice(0, 3)}-${digits.slice(3)}`;
      } else {
        updated[index][field] = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
      }
    } else {
      updated[index][field] = value;
    }

    setAddEntries(updated);

    // Clear validation error for this field when user starts typing
    if (addEntryErrors[index]?.[field]) {
      setAddEntryErrors(prev => ({
        ...prev,
        [index]: {
          ...prev[index],
          [field]: ''
        }
      }));
    }
  };

  const validateEntry = (entry: EntryForm, index: number): Record<string, string> => {
    const errors: Record<string, string> = {};

    // Validate first name
    if (!entry.consumer_first_name.trim()) {
      errors.consumer_first_name = 'First name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(entry.consumer_first_name)) {
      errors.consumer_first_name = 'Invalid first name';
    }


    // Validate phone 1
    if (!entry.phone_1.trim()) {
      errors.phone_1 = 'Phone number is required';
    } else if (!/^\d{3}-\d{3}-\d{4}$/.test(entry.phone_1)) {
      errors.phone_1 = 'Invalid phone format';
    }

    // Validate phone 2 (optional)
    if (entry.phone_2 && !/^\d{3}-\d{3}-\d{4}$/.test(entry.phone_2)) {
      errors.phone_2 = 'Invalid phone format';
    }

    return errors;
  };

  const handleSubmitEntries = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Validate all entries
    const newErrors: Record<number, Record<string, string>> = {};
    let hasErrors = false;

    addEntries.forEach((entry, index) => {
      const errors = validateEntry(entry, index);
      if (Object.keys(errors).length > 0) {
        newErrors[index] = errors;
        hasErrors = true;
      }
    });

    if (hasErrors) {
      setAddEntryErrors(newErrors);
      setSubmitting(false);
      return;
    }

    // Clear any existing errors
    setAddEntryErrors({});

    try {
      const { default: dncInternalService } = await import("@/services/dncInternalService");

      for (const entry of addEntries) {
        await dncInternalService.createEntry({
          consumer_first_name: entry.consumer_first_name,
          consumer_last_name: entry.consumer_last_name,
          phone_1: entry.phone_1,
          phone_2: entry.phone_2,
          address: entry.address,
          remarks: entry.remarks,
        });
      }

      toast.success(`${addEntries.length} ${addEntries.length === 1 ? 'entry' : 'entries'} added successfully`);
      setShowAddDrawer(false);
      setAddEntries([{ consumer_first_name: "", consumer_last_name: "", phone_1: "", phone_2: "", address: "", remarks: "" }]);
      setAddEntryErrors({});
      await fetchEntries();
      await fetchStats();
    } catch (error: any) {
      console.error("Failed to add entries:", error);
      toast.error(error.message || "Failed to add DNC entries");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAdd = () => {
    setShowAddDrawer(false);
    setAddEntries([{ consumer_first_name: "", consumer_last_name: "", phone_1: "", phone_2: "", address: "", remarks: "" }]);
    setAddEntryErrors({});
    setUploadMode("manual");
    setCsvFile(null);
    setParsedEntries([]);
    setInvalidEntries([]);
    setShowResults(false);
  };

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
      const lines = text.split("\n").filter(line => line.trim());
      const headers = lines[0].toLowerCase().split(",");

      // Check for required headers
      const requiredHeaders = ['consumer_first_name', 'phone_1'];
      const hasRequiredHeaders = requiredHeaders.some(header =>
        headers.some(h => h.includes(header))
      );

      if (!hasRequiredHeaders) {
        toast.error("Invalid file format or missing required headers");
        setCsvFile(null);
        return;
      }

      const parsed: EntryForm[] = [];
      const errors: string[] = [];
      const invalidEntries: Array<{ row: number; data: any; errors: string[] }> = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",");
        const entry = {
          consumer_first_name: "",
          consumer_last_name: "",
          phone_1: "",
          phone_2: "",
          address: "",
          remarks: "Customer requested to be added to DNC list",
        };

        headers.forEach((header, index) => {
          const value = values[index]?.trim().replace(/^"|"$/g, "") || "";
          if (header.includes("first") || header.includes("firstname")) {
            entry.consumer_first_name = value;
          } else if (header.includes("last") || header.includes("lastname")) {
            entry.consumer_last_name = value;
          } else if (header.includes("phone_1") || header.includes("phone1")) {
            entry.phone_1 = value;
          } else if (header.includes("phone_2") || header.includes("phone2")) {
            entry.phone_2 = value;
          } else if (header.includes("address")) {
            entry.address = value;
          } else if (header.includes("remarks")) {
            entry.remarks = value;
          }
        });

        const rowErrors: string[] = [];

        // Validate first name
        const firstNameValidation = validateName(entry.consumer_first_name, "First name");
        if (!firstNameValidation.valid) {
          rowErrors.push(firstNameValidation.error!);
        }

        // // Validate last name
        // const lastNameValidation = validateName(entry.consumer_last_name, "Last name");
        // if (!lastNameValidation.valid) {
        //   rowErrors.push(lastNameValidation.error!);
        // }

        // Validate phone 1
        const phone1Validation = validateAndFormatPhone(entry.phone_1);
        if (!phone1Validation.valid) {
          rowErrors.push(phone1Validation.error!);
        } else {
          entry.phone_1 = phone1Validation.formatted;
        }

        // Validate phone 2 (optional)
        if (entry.phone_2) {
          const phone2Validation = validateAndFormatPhone(entry.phone_2);
          if (!phone2Validation.valid) {
            rowErrors.push(`Phone 2: ${phone2Validation.error}`);
          } else {
            entry.phone_2 = phone2Validation.formatted;
          }
        }

        // If there are errors, add to invalid entries
        if (rowErrors.length > 0) {
          invalidEntries.push({
            row: i + 1,
            data: { ...entry },
            errors: rowErrors
          });
        } else {
          parsed.push(entry);
        }
      }
      console.log(invalidEntries, "invalidEntries");
      // Show validation results
      if (invalidEntries.length > 0) {
        const errorSummary = invalidEntries.slice(0, 5).map(
          entry => `Row ${entry.row}: ${entry.errors.join(', ')}`
        ).join('; ');

        toast.error(
          `Found ${invalidEntries.length} invalid entries. ${invalidEntries.length > 5 ? 'First 5 errors: ' : ''}${errorSummary}`
        );

        // Store entries for display
        setParsedEntries(parsed);
        setInvalidEntries(invalidEntries);
        return;
      }

      setParsedEntries(parsed);
      setInvalidEntries([]);
      toast.success(`Parsed ${parsed.length} entries from CSV`);
    } catch (err) {
      toast.error("Failed to parse CSV file");
      setCsvFile(null);
    }
  };

  const handleBulkUpload = async () => {
    if (parsedEntries.length === 0) {
      toast.error("No entries to upload");
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post("/dnc/bulk/create", { entries: parsedEntries });

      if (response.success && response.data) {
        setUploadResults(response.data);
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

        setShowAddDrawer(false);
        setCsvFile(null);
        setParsedEntries([]);
        setUploadMode("manual");
        await fetchEntries();
        await fetchStats();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to upload entries");
    } finally {
      setSubmitting(false);
    }
  };

  const downloadSample = () => {
    const csvContent = "consumer_first_name,consumer_last_name,phone_1,phone_2,address,remarks\nJohn,Doe,3456787901,0987654321,123 Main St New York NY,Customer requested DNC\nJane,Smith,1112233445,,456 Oak Ave Los Angeles CA,Do not contact";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_dnc_entries.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleViewEntry = (entry: DNCEntry) => {
    setViewEntry(entry);
  };

  const handleEditEntry = (entry: DNCEntry) => {
    setEditValues({
      id: entry.id,
      consumer_first_name: entry.consumer_first_name,
      consumer_last_name: entry.consumer_last_name,
      phone_1: entry.phone_1,
      phone_2: entry.phone_2,
      created_by_name: entry.created_by_name,
      created_by_email: entry.created_by_email,
      remarks: entry.remarks,
      created_at: entry.created_at,
      status: entry.status,
      removed_at: entry.removed_at,
      address: entry.address
    });
    setSidebarMode("edit");
    setSidebarOpen(true);
  };

  const handleStatusChange = (entry: DNCEntry, action: "activate" | "deactivate" | "remove" | "recover") => {
    if (action === "remove") {
      // detailed check for permission to decide flow
      if (canAccess("dnc_internal_registry", "manage")) {
        setEntryToUpdate(entry);
        setStatusAction("remove");
        setStatusDialogOpen(true);
      } else {
        // Open deactivation request form for non-admins
        setSelectedEntryForDeactivation(entry);
        setDeactivationRequestOpen(true);
      }
    } else {
      // Keep existing behavior for other actions
      setEntryToUpdate(entry);
      setStatusAction(action);
      setStatusDialogOpen(true);
    }
  };

  const handleDeactivationRequestSubmit = async (requestData: any) => {
    setSubmittingDeactivationRequest(true);
    try {
      await api.post("/deactivation-requests", requestData);
      toast.success("Deactivation request submitted successfully for admin review");
      setDeactivationRequestOpen(false);
      setSelectedEntryForDeactivation(null);
    } catch (error: any) {
      console.error("Failed to submit deactivation request:", error);
      toast.error(error.message || "Failed to submit deactivation request");
    } finally {
      setSubmittingDeactivationRequest(false);
    }
  };

  const confirmStatusChange = async () => {
    if (!entryToUpdate) return;

    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );

      let newStatus: "active" | "inactive" | "removed";
      let successMessage: string;

      switch (statusAction) {
        case "activate":
          newStatus = "active";
          successMessage = "Entry activated successfully";
          break;
        case "deactivate":
          newStatus = "inactive";
          successMessage = "Entry deactivated successfully";
          break;
        case "remove":
          // Hard delete for admins
          await dncInternalService.deleteEntry(parseInt(entryToUpdate.id));
          toast.success("Entry permanently deleted");
          setStatusDialogOpen(false);
          setEntryToUpdate(null);
          await fetchEntries(); // Refresh list to remove deleted item
          await fetchStats();
          return; // Exit early as we don't need update logic below
        case "recover":
          newStatus = "active";
          successMessage = "Entry recovered successfully";
          break;
        default:
          return;
      }

      // Issue #20: Optimistic update to maintain row position
      const updatedEntries = entries.map(entry =>
        entry.id === entryToUpdate.id
          ? { ...entry, status: newStatus, removed_at: newStatus === "removed" ? new Date().toISOString() : entry.removed_at }
          : entry
      );
      setEntries(updatedEntries);

      await dncInternalService.updateEntry(parseInt(entryToUpdate.id), {
        status: newStatus,
      });

      toast.success(successMessage);
      setStatusDialogOpen(false);
      setEntryToUpdate(null);

      // Update stats without refetching entire list
      await fetchStats();
    } catch (error: any) {
      console.error("Failed to update entry status:", error);
      toast.error(error.message || "Failed to update DNC entry status");
      // Revert optimistic update on error
      await fetchEntries();
    }
  };

  const handleSaveEntry = async (values: InternalDNCFormValues) => {
    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );



      if (sidebarMode === "add") {
        await dncInternalService.createEntry({
          consumer_first_name: values.consumer_first_name,
          consumer_last_name: values.consumer_last_name,
          phone_1: values.phone_1,
          phone_2: values.phone_2,
          address: values.address,
          remarks: values.remarks,
        });
        toast.success("DNC entry added successfully");
      } else if (sidebarMode === "edit" && values.id) {
        await dncInternalService.updateEntry(parseInt(values.id), {
          consumer_first_name: values.consumer_first_name,
          consumer_last_name: values.consumer_last_name,
          phone_1: values.phone_1,
          phone_2: values.phone_2,
          address: values.address,
          remarks: values.remarks,
          status: values.status,
        });
        toast.success("Record details updated successfully");
      }

      setSidebarOpen(false);
      await fetchEntries();
      await fetchStats();
    } catch (error: any) {
      console.error("Failed to save entry:", error);
      toast.error(error.message || "Failed to save DNC entry");
    }
  };

  const handleExport = async () => {
    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );
      const blob = await dncInternalService.exportToCSV(
        globalFilters.agentFilter,
        globalFilters.statusFilter
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dnc-entries-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("DNC entries exported successfully");
    } catch (error: any) {
      console.error("Failed to export:", error);
      toast.error(error.message || "Failed to export DNC entries");
    }
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "internal-dnc") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };

  return (
    <>
      <DashboardLayout
        title="Internal DNC Registry"
        subtitle="Manage DNC entries"
        sidebar={
          <AdminSidebar
            activeView={activeView}
          />
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard
              title="Total Entries"
              value={stats.total}
              icon={FileText}
              gradient="from-[#1F56A3] to-[#192B42]"
              iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20"
              iconColor="text-[#1F56A3]"
            />
            <StatCard
              title="Active Entries"
              value={stats.active}
              icon={CheckCircle}
              gradient="from-[#1F56A3] to-[#192B42]"
              iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20"
              iconColor="text-[#1F56A3]"
            />
            <StatCard
              title="Deactivated Entries"
              value={stats.removed}
              icon={XCircle}
              gradient="from-[#BA2C2C] to-[#192B42]"
              iconBg="bg-gradient-to-br from-[#BA2C2C]/20 to-[#192B42]/20"
              iconColor="text-[#BA2C2C]"
            />
            <StatCard
              title="Today's Added Entries"
              value={stats.recentAdditions}
              icon={TrendingUp}
              gradient="from-[#FFC20E] to-[#1F56A3]"
              iconBg="bg-gradient-to-br from-[#FFC20E]/20 to-[#1F56A3]/20"
              iconColor="text-[#FFC20E]"
            />
            <StatCard
              title="This Week Entries"
              value={stats.thisWeekCount}
              icon={Calendar}
              gradient="from-[#1F56A3] to-[#FFC20E]"
              iconBg="bg-gradient-to-br from-[#1F56A3]/20 to-[#FFC20E]/20"
              iconColor="text-[#1F56A3]"
            />
            <StatCard
              title="This Month Entries"
              value={stats.thisMonthCount}
              icon={Calendar}
              gradient="from-[#192B42] to-[#1F56A3]"
              iconBg="bg-gradient-to-br from-[#192B42]/20 to-[#1F56A3]/20"
              iconColor="text-[#192B42]"
            />
          </div>

          {/* Collapsible Global Filter */}
          <div className="bg-card border rounded-2xl shadow-sm">
            {/* Filter Header */}
            <button
              onClick={() => setFiltersCollapsed(!filtersCollapsed)}
              className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-muted/50 transition-colors rounded-t-2xl focus:outline-none"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                  <Filter className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-semibold text-foreground">Filters & Search</h3>
                  <p className="text-xs text-muted-foreground">
                    {Object.entries(globalFilters).filter(([key, value]) => value && value !== "all").length > 0
                      ? `${Object.entries(globalFilters).filter(([key, value]) => value && value !== "all").length} filters active`
                      : "No filters applied"
                    }
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {Object.entries(globalFilters).filter(([key, value]) => value && value !== "all" && key !== "searchName" && key !== "searchPhone").length > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setGlobalFilters({
                        searchName: "",
                        searchPhone: "",
                        dateRange: "7days",
                        agentFilter: "all",
                        statusFilter: "all",
                      });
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
            <div className={`transition-all duration-300 ease-in-out ${filtersCollapsed ? 'max-h-0 overflow-hidden' : 'max-h-[1000px] overflow-visible'
              }`}>
              <div className="px-4 sm:px-6 pb-4 sm:pb-6" tabIndex={-1}>
                <GlobalFilter
                  filters={globalFilters}
                  onFiltersChange={(filters) => { setGlobalFilters(filters); setCurrentPage(1); }}
                  availableAgents={agents}
                  statusOptions={[
                    { value: "all", label: "All Status" },
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                  autoFocus={false}
                  hideHeader={true}
                  showActivityTypeFilter={false}
                  showAgentFilter={false}
                />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1 flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  IDNC Registry Entries
                </h2>
                <p className="text-sm text-muted-foreground ml-14">
                  {totalEntries} total entries in internal registry
                </p>
              </div>
              <div className="flex gap-3">
                {canAccess("dnc_internal_registry", "export") && <button
                  onClick={handleExport}
                  className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
                >
                  <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Export CSV
                </button>}
                {canAccess("dnc_agents", "create") && <button
                  onClick={handleAddEntry}
                  className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2 group"
                >
                  <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                  Add Entry
                </button>}
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-2xl overflow-hidden shadow-xl">
            {loading ? (
              <div className="p-16 text-center">
                <LoadingSpinner size="lg" message="Loading DNC entries..." />
                <p className="text-xs text-muted-foreground mt-1">Please wait</p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="p-16 text-center">
                <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-10 h-10 text-muted-foreground" />
                </div>
                {globalFilters.searchName || globalFilters.searchPhone ? (
                  <>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No DNC entries match your filters</h3>
                    <p className="text-sm text-muted-foreground mb-6">Try adjusting your search criteria or clear filters to see all entries</p>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No DNC entries found</h3>
                    <p className="text-sm text-muted-foreground mb-6">Get started by adding your first entry</p>
                    <button
                      onClick={handleAddEntry}
                      className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all inline-flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Add Your First Entry
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Consumer Name
                      </th>
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Phone Numbers
                      </th>
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Added By</th>
                      <th className="text-left p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Date Added
                      </th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Status</th>
                      <th className="text-center p-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map((entry) => (
                      <tr
                        key={entry.id}
                        className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center font-semibold text-primary">
                              {entry?.consumer_first_name?.charAt(0).toUpperCase()}{entry?.consumer_last_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                {entry?.consumer_first_name} {entry?.consumer_last_name}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-sm font-mono">
                              <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                              <span className="text-foreground">{entry?.phone_1}</span>
                            </div>
                            {entry?.phone_2 && (
                              <div className="flex items-center gap-2 text-xs font-mono">
                                <Phone className="w-3 h-3 text-muted-foreground" />
                                <span className="text-muted-foreground">{entry?.phone_2}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-sm text-foreground">{entry?.created_by_name}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {formatDistanceToNow(new Date(entry?.created_at), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          {/* Show DO NOT CALL indicator for active entries */}
                          {entry?.status === "active" ? (
                            <div className="flex flex-col items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 capitalize rounded-full text-xs font-bold bg-red-500 text-white border-2 border-red-600 shadow-sm">
                                <AlertCircle className="w-1.5 h-1.5" />
                                DO NOT CALL
                              </span>
                              <span className="text-xs text-gray-500">IDNC Entry</span>
                            </div>
                          ) : entry?.status === "inactive" ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 uppercase rounded-full text-xs font-semibold shadow-sm bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                              INACTIVE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 uppercase rounded-full text-xs font-semibold shadow-sm bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                              <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                              {entry?.status}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-1">
                            {canAccess("dnc_internal_registry", "view") && <button
                              onClick={() => handleViewEntry(entry)}
                              className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 group/btn"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                            </button>}
                            {canAccess("dnc_internal_registry", "manage") && <button
                              onClick={() => handleEditEntry(entry)}
                              className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                              title="Edit Entry"
                            >
                              <Edit className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                            </button>}
                            {canAccess("dnc_internal_registry", "manage") && <button
                              onClick={() => handleStatusChange(entry, entry?.status === "active" ? "deactivate" : "activate")}
                              className={`p-2 rounded-lg transition-all duration-200 group/btn ${entry?.status === "active"
                                ? "hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                                : "hover:bg-green-100 dark:hover:bg-green-900/30"
                                }`}
                              title={entry?.status === "active" ? "Deactivate" : "Activate"}
                            >
                              <Power className={`w-4 h-4 group-hover/btn:scale-110 transition-transform ${entry?.status === "active" ? "text-yellow-600" : "text-green-600"
                                }`} />
                            </button>}
                            <button
                              onClick={() => handleStatusChange(entry, "remove")}
                              className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 group/btn"
                              title={canAccess("dnc_internal_registry", "manage") ? "Hard Remove" : "Request Deactivation"}
                            >
                              <Trash2 className="w-4 h-4 text-red-600 group-hover/btn:scale-110 transition-transform" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {!loading && filteredEntries.length > 0 && (
              <div className="p-5 border-t bg-gradient-to-r from-muted/30 to-muted/50">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-muted-foreground font-medium">
                      Page <span className="text-foreground font-semibold">{currentPage}</span> of <span className="text-foreground font-semibold">{totalPages}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Show</span>
                      <Select
                        value={pageLimit.toString()}
                        onValueChange={(value) => handlePageLimitChange(Number(value))}
                      >
                        <SelectTrigger className="w-16 px-3 py-1 h-8 text-sm font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                          <SelectItem value="50">50</SelectItem>
                          <SelectItem value="100">100</SelectItem>
                        </SelectContent>
                      </Select>
                      <span className="text-sm text-muted-foreground">per page</span>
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
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </button>

                    {/* Page numbers */}
                    <div className="hidden sm:flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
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
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-lg font-semibold transition-all ${currentPage === pageNum
                              ? "bg-primary text-primary-foreground shadow-md"
                              : "hover:bg-muted border"
                              }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border rounded-lg font-semibold hover:bg-muted hover:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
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
      </DashboardLayout>

      {/* View Entry Modal - Enhanced UI */}
      {viewEntry && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-white to-[#F8F9FA] h-[90vh] overflow-y-auto [scrollbar-width:none] border border-[#1F56A3]/20 rounded-3xl max-w-2xl w-full p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Enhanced Header */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#1F56A3]/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl shadow-lg">
                  <Eye className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-[#192B42] to-[#1F56A3] bg-clip-text text-transparent">Entry Details</h2>
                  <p className="text-sm text-[#7A7B7B] mt-1">Complete DNC entry information</p>
                </div>
              </div>
              <button
                onClick={() => setViewEntry(null)}
                className="p-3 hover:bg-[#1F56A3]/10 rounded-xl transition-all duration-200 group"
              >
                <X className="h-6 w-6 text-[#7A7B7B] group-hover:text-[#BA2C2C] transition-colors" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Consumer Information Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-xl">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">Consumer Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Full Name</p>
                    <p className="text-lg font-semibold text-[#192B42] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                      {viewEntry.consumer_first_name} {viewEntry.consumer_last_name}
                    </p>
                  </div>
                  {viewEntry.address && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Address</p>
                      <p className="text-sm text-[#7A7B7B] bg-[#F8F9FA] px-4 py-2 rounded-lg">{viewEntry.address}</p>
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
                  <h3 className="text-lg font-semibold text-[#192B42]">Contact Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Primary Phone</p>
                    <p className="text-lg font-mono font-semibold text-[#1F56A3] bg-[#1F56A3]/10 px-4 py-2 rounded-lg border border-[#1F56A3]/30">
                      {viewEntry.phone_1}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Secondary Phone</p>
                    <p className="text-lg font-mono font-semibold text-[#1F56A3] bg-[#1F56A3]/10 px-4 py-2 rounded-lg border border-[#1F56A3]/30">
                      {viewEntry.phone_2 || 'N/A'}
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
                  <h3 className="text-lg font-semibold text-[#192B42]">Status Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Current Status</p>
                    <div className="flex items-center gap-3">
                      {viewEntry.status === "active" ? (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-red-500 text-white border-2 border-red-600 shadow-md">
                          <AlertCircle className="w-4 h-4" />
                          DO NOT CALL
                        </span>
                      ) : viewEntry.status === "inactive" ? (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md">
                          INACTIVE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md">
                          {viewEntry.status?.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Added By</p>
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
                  <h3 className="text-lg font-semibold text-[#192B42]">Remarks</h3>
                </div>
                <div className="bg-gradient-to-br from-[#F8F9FA] to-white rounded-xl p-4 border border-[#1F56A3]/20">
                  <p className="text-[#7A7B7B] leading-relaxed">{viewEntry.remarks ? viewEntry.remarks : 'N/A'}</p>
                </div>
              </div>

              {/* Timestamp Information Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#192B42]">Timestamp Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Created At</p>
                    <p className="text-sm font-medium text-[#7A7B7B] bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                      {new Date(viewEntry.created_at).toLocaleString()}
                    </p>
                  </div>
                  {viewEntry.updated_at && <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Updated At</p>
                    <p className="text-sm font-medium text-[#7A7B7B] bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                      {viewEntry.updated_at
                        ? new Date(viewEntry.updated_at).toLocaleString()
                        : 'Never Updated'
                      }
                    </p>
                  </div>}
                  {viewEntry.removed_at && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">Removed At</p>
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

      {/* Status Change Confirmation Dialog - Enhanced for All Actions */}
      {statusDialogOpen && entryToUpdate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-2">
              {statusAction === "activate" && "Activate Entry"}
              {statusAction === "deactivate" && "Deactivate Entry"}
              {statusAction === "remove" && "Remove Entry"}
              {statusAction === "recover" && "Recover Entry"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {statusAction === "activate" && (
                <>
                  Are you sure you want to activate{" "}
                  <span className="font-semibold text-foreground">{entryToUpdate.consumer_first_name} {entryToUpdate.consumer_last_name}</span>{" "}
                  (<span className="font-mono font-semibold">{entryToUpdate.phone_1}</span>)? This will mark the entry as <span className="font-semibold text-emerald-600">active</span>.
                </>
              )}
              {statusAction === "deactivate" && (
                <>
                  Are you sure you want to deactivate{" "}
                  <span className="font-semibold text-foreground">{entryToUpdate.consumer_first_name} {entryToUpdate.consumer_last_name}</span>{" "}
                  (<span className="font-mono font-semibold">{entryToUpdate.phone_1}</span>)? This will mark the entry as <span className="font-semibold text-yellow-600">inactive</span>.
                </>
              )}
              {statusAction === "remove" && (
                <>
                  Are you sure you want to remove{" "}
                  <span className="font-semibold text-foreground">{entryToUpdate.consumer_first_name} {entryToUpdate.consumer_last_name}</span>{" "}
                  (<span className="font-mono font-semibold">{entryToUpdate.phone_1}</span>)? This will permanently mark the entry as <span className="font-semibold text-red-600">removed</span>.
                </>
              )}
              {statusAction === "recover" && (
                <>
                  Are you sure you want to recover{" "}
                  <span className="font-semibold text-foreground">{entryToUpdate.consumer_first_name} {entryToUpdate.consumer_last_name}</span>{" "}
                  (<span className="font-mono font-semibold">{entryToUpdate.phone_1}</span>)? This will restore the entry to <span className="font-semibold text-emerald-600">active</span> status.
                </>
              )}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setStatusDialogOpen(false);
                  setEntryToUpdate(null);
                }}
                className="px-4 py-2 border rounded-xl font-semibold hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmStatusChange}
                className={`px-4 py-2 text-white rounded-xl font-semibold transition-colors ${statusAction === "activate" ? "bg-green-600 hover:bg-green-700" :
                  statusAction === "deactivate" ? "bg-yellow-600 hover:bg-yellow-700" :
                    statusAction === "remove" ? "bg-red-600 hover:bg-red-700" :
                      "bg-blue-600 hover:bg-blue-700"
                  }`}
              >
                {statusAction === "activate" && "Activate"}
                {statusAction === "deactivate" && "Deactivate"}
                {statusAction === "remove" && "Remove"}
                {statusAction === "recover" && "Recover"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Entry Right Drawer */}
      {showAddDrawer && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleCancelAdd}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-full w-full md:w-[700px] bg-background shadow-2xl z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                    <Plus className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Add IDNC Entries</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">Register phone numbers to the Internal DNC registry</p>
                  </div>
                </div>
                <button
                  onClick={handleCancelAdd}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Mode Toggle */}
              <div className="flex gap-2 p-1 bg-muted rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => setUploadMode("manual")}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-semibold transition-all duration-200 ${uploadMode === "manual"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  Manual Entry
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode("bulk")}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-semibold transition-all duration-200 ${uploadMode === "bulk"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <Upload className="inline h-4 w-4 mr-1.5" />
                  Bulk Upload
                </button>
              </div>

              {/* Manual Entry Form */}
              {uploadMode === "manual" && (
                <form onSubmit={handleSubmitEntries} className="space-y-6">
                  {addEntries.map((entry, index) => (
                    <div
                      key={index}
                      className="group relative bg-gradient-to-br from-card to-card/50 border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 animate-in fade-in-50 slide-in-from-bottom-4"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      {/* Decorative gradient */}
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />

                      {/* Remove Button */}
                      {addEntries.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeEntry(index);
                          }}
                          className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 z-20 cursor-pointer"
                          title="Remove this entry"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      )}

                      <div className="flex items-center gap-3 mb-6 relative z-10">
                        <div className="p-2.5 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground">Entry {index + 1}</h3>
                      </div>

                      {/* Consumer Name */}
                      <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                        <div className="group/input">
                          <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                            <User className="h-4 w-4 text-primary" />
                            First Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            ref={(el) => {
                              if (!fieldRefs.current[index]) {
                                fieldRefs.current[index] = {} as any;
                              }
                              fieldRefs.current[index].consumer_first_name = el;
                            }}
                            type="text"
                            value={entry.consumer_first_name}
                            onChange={(e) => updateEntry(index, "consumer_first_name", e.target.value)}
                            placeholder="John"
                            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md ${addEntryErrors[index]?.consumer_first_name
                              ? 'border-red-400 bg-red-50/50 focus:ring-red-500 focus:border-red-500'
                              : 'border-border focus:ring-primary focus:border-primary'
                              }`}
                          />
                          {addEntryErrors[index]?.consumer_first_name && (
                            <p className="text-red-500 text-sm mt-1.5 flex items-center gap-1.5">
                              <AlertCircle className="h-4 w-4" />
                              {addEntryErrors[index].consumer_first_name}
                            </p>
                          )}
                        </div>
                        <div className="group/input">
                          <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                            <User className="h-4 w-4 text-primary" />
                            Last Name
                          </label>
                          <input
                            ref={(el) => {
                              if (!fieldRefs.current[index]) {
                                fieldRefs.current[index] = {} as any;
                              }
                              fieldRefs.current[index].consumer_last_name = el;
                            }}
                            type="text"
                            value={entry.consumer_last_name}
                            onChange={(e) => updateEntry(index, "consumer_last_name", e.target.value)}
                            placeholder="Doe"
                            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md ${'border-border focus:ring-primary focus:border-primary'
                              }`}
                          />
                        </div>
                      </div>

                      {/* Phone Numbers */}
                      <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                        <div className="group/input">
                          <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                            <Phone className="h-4 w-4 text-primary" />
                            Phone Number 1 <span className="text-red-500">*</span>
                          </label>
                          <input
                            ref={(el) => {
                              if (!fieldRefs.current[index]) {
                                fieldRefs.current[index] = {} as any;
                              }
                              fieldRefs.current[index].phone_1 = el;
                            }}
                            type="tel"
                            value={entry.phone_1}
                            onChange={(e) => updateEntry(index, "phone_1", e.target.value)}
                            placeholder="555-123-4567"
                            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md font-mono ${addEntryErrors[index]?.phone_1
                              ? 'border-red-400 bg-red-50/50 focus:ring-red-500 focus:border-red-500'
                              : 'border-border focus:ring-primary focus:border-primary'
                              }`}
                          />
                          {addEntryErrors[index]?.phone_1 && (
                            <p className="text-red-500 text-sm mt-1.5 flex items-center gap-1.5">
                              <AlertCircle className="h-4 w-4" />
                              {addEntryErrors[index].phone_1}
                            </p>
                          )}
                        </div>
                        <div className="group/input">
                          <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            Phone Number 2
                          </label>
                          <input
                            ref={(el) => {
                              if (!fieldRefs.current[index]) {
                                fieldRefs.current[index] = {} as any;
                              }
                              fieldRefs.current[index].phone_2 = el;
                            }}
                            type="tel"
                            value={entry.phone_2}
                            onChange={(e) => updateEntry(index, "phone_2", e.target.value)}
                            placeholder="555-987-6543"
                            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md font-mono ${addEntryErrors[index]?.phone_2
                              ? 'border-red-400 bg-red-50/50 focus:ring-red-500 focus:border-red-500'
                              : 'border-border focus:ring-primary focus:border-primary'
                              }`}
                          />
                          {addEntryErrors[index]?.phone_2 && (
                            <p className="text-red-500 text-sm mt-1.5 flex items-center gap-1.5">
                              <AlertCircle className="h-4 w-4" />
                              {addEntryErrors[index].phone_2}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Address & Remarks */}
                      <div className="space-y-4 relative z-10">
                        <div className="group/input">
                          <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                            <FileText className="h-4 w-4 text-primary" />
                            Address
                          </label>
                          <input
                            ref={(el) => {
                              if (!fieldRefs.current[index]) {
                                fieldRefs.current[index] = {} as any;
                              }
                              fieldRefs.current[index].address = el;
                            }}
                            type="text"
                            value={entry.address}
                            onChange={(e) => updateEntry(index, "address", e.target.value)}
                            placeholder="123 Main St, City, State 12345"
                            className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md"
                          />
                        </div>
                        <div className="group/input">
                          <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                            <FileText className="h-4 w-4 text-primary" />
                            Remarks
                          </label>
                          <textarea
                            ref={(el) => {
                              if (!fieldRefs.current[index]) {
                                fieldRefs.current[index] = {} as any;
                              }
                              fieldRefs.current[index].remarks = el;
                            }}
                            value={entry.remarks}
                            onChange={(e) => updateEntry(index, "remarks", e.target.value)}
                            placeholder="Additional notes..."
                            rows={3}
                            className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Add Another Entry Button */}
                  <button
                    type="button"
                    onClick={addNewEntry}
                    className="w-full gap-2 group hover:shadow-lg hover:scale-[1.02] transition-all duration-300 border-2 border-dashed hover:border-solid hover:border-primary py-2 rounded-xl bg-card flex items-center justify-center"
                  >
                    <div className="p-1.5 bg-primary/10 rounded-lg group-hover:bg-primary group-hover:scale-110 transition-all duration-200">
                      <Plus className="h-5 w-5 text-primary group-hover:text-white" />
                    </div>
                    <span className="font-semibold">Add Another Entry</span>
                  </button>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2 text-lg font-bold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group text-primary-foreground rounded-xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                    {submitting ? (
                      <span className="flex items-center justify-center gap-3">
                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting Entries...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        Submit {addEntries.length} {addEntries.length === 1 ? 'Entry' : 'Entries'}
                      </span>
                    )}
                  </button>
                </form>
              )}

              {/* Bulk Upload Section */}
              {uploadMode === "bulk" && (
                <div className="space-y-6">
                  {!csvFile ? (
                    <>
                      {/* Instructions */}
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6">
                        <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2">
                          <Upload className="h-5 w-5" />
                          CSV Format Requirements
                        </h3>
                        <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                          <p>Your CSV file should contain the following columns:</p>
                          <ul className="list-disc list-inside space-y-1 ml-2">
                            <li><strong>consumer_first_name</strong> (required)</li>
                            <li><strong>consumer_last_name</strong> (optional)</li>
                            <li><strong>phone_1</strong> (required)</li>
                            <li><strong>phone_2</strong> (optional)</li>
                            <li><strong>address</strong> (optional)</li>
                            <li><strong>remarks</strong> (optional)</li>
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={downloadSample}
                          className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors"
                        >
                          <Download className="h-4 w-4" />
                          Download Sample CSV
                        </button>
                      </div>

                      {/* File Upload Area */}
                      <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 ${dragActive
                          ? "border-primary bg-primary/5 scale-[1.02]"
                          : "border-border hover:border-primary/50"
                          }`}
                      >
                        <div className="flex flex-col items-center gap-4">
                          <div className="p-4 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl">
                            <Upload className="h-12 w-12 text-primary" />
                          </div>
                          <div>
                            <p className="text-lg font-semibold mb-1">Drag and drop CSV file here</p>
                            <p className="text-sm text-muted-foreground">or click to browse</p>
                          </div>
                          <label className="cursor-pointer">
                            <span className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity">
                              <Upload className="h-4 w-4" />
                              Select CSV File
                            </span>
                            <input
                              type="file"
                              accept=".csv"
                              onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* File Selected */}
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800 rounded-2xl p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                              <p className="font-semibold text-green-900 dark:text-green-100">{csvFile.name}</p>
                              <p className="text-xs text-green-700 dark:text-green-300">
                                {parsedEntries.length} entries parsed successfully
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setCsvFile(null);
                              setParsedEntries([]);
                              setInvalidEntries([]);
                            }}
                            className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors"
                          >
                            <X className="h-5 w-5 text-red-600" />
                          </button>
                        </div>
                      </div>

                      {/* Parsed Entries Preview */}
                      {parsedEntries.length > 0 && (
                        <div className="space-y-3">
                          <h3 className="font-semibold text-foreground">Preview Entries ({parsedEntries.length})</h3>
                          <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
                            {parsedEntries.slice(0, 10).map((entry, index) => (
                              <div key={index} className="p-4 bg-card border rounded-xl hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <p className="font-semibold text-foreground">
                                      {entry.consumer_first_name} {entry.consumer_last_name}
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1 font-mono">
                                      📞 {entry.phone_1}
                                    </p>
                                    {entry.phone_2 && (
                                      <p className="text-sm text-muted-foreground font-mono">
                                        📞 {entry.phone_2}
                                      </p>
                                    )}
                                    {entry.address && (
                                      <p className="text-xs text-muted-foreground mt-1">
                                        📍 {entry.address}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {parsedEntries.length > 10 && (
                              <p className="text-center text-sm text-muted-foreground py-2">
                                ... and {parsedEntries.length - 10} more entries
                              </p>
                            )}
                          </div>

                          {/* Invalid Entries Display */}
                          {invalidEntries.length > 0 && (
                            <div className="space-y-3">
                              <h3 className="font-semibold text-red-600 dark:text-red-400">
                                Invalid Entries ({invalidEntries.length})
                              </h3>
                              <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
                                {invalidEntries.slice(0, 10).map((entry, index) => (
                                  <div key={index} className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                          <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                                            Row {entry.row}
                                          </span>
                                          <XCircle className="h-4 w-4 text-red-500" />
                                        </div>
                                        <div className="space-y-1">
                                          <p className="text-sm text-red-700 dark:text-red-300">
                                            <span className="font-medium">Name:</span> {entry.data.consumer_first_name} {entry.data.consumer_last_name}
                                          </p>
                                          <p className="text-sm text-red-700 dark:text-red-300">
                                            <span className="font-medium">Phone:</span> {entry.data.phone_1}
                                          </p>
                                          {entry.data.phone_2 && (
                                            <p className="text-sm text-red-700 dark:text-red-300">
                                              <span className="font-medium">Phone 2:</span> {entry.data.phone_2}
                                            </p>
                                          )}
                                        </div>
                                        <div className="mt-2 space-y-1">
                                          {entry.errors.map((error, errorIndex) => (
                                            <p key={errorIndex} className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                                              <AlertCircle className="h-3 w-3" />
                                              {error}
                                            </p>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {invalidEntries.length > 10 && (
                                  <p className="text-sm text-red-600 dark:text-red-400 text-center">
                                    ... and {invalidEntries.length - 10} more invalid entries
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Upload Button */}
                          <button
                            type="button"
                            onClick={handleBulkUpload}
                            disabled={submitting}
                            className="w-full py-3 text-lg font-bold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group text-primary-foreground rounded-xl"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                            {submitting ? (
                              <span className="flex items-center justify-center gap-3">
                                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                Uploading {parsedEntries.length} Entries...
                              </span>
                            ) : (
                              <span className="flex items-center justify-center gap-2">
                                <Upload className="h-5 w-5" />
                                Upload {parsedEntries.length} {parsedEntries.length === 1 ? 'Entry' : 'Entries'}
                              </span>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

          </div>
        </>
      )}

      {/* Upload Results Modal */}
      {showResults && uploadResults && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Bulk Upload Results</h2>
                <p className="text-sm text-muted-foreground mt-1">Review the upload summary and details</p>
              </div>
              <button
                onClick={() => {
                  setShowResults(false);
                  setUploadResults(null);
                }}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Summary Stats */}
            <div className="p-6 border-b bg-muted/30">
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-card rounded-xl border">
                  <div className="text-3xl font-bold text-foreground">{uploadResults.totalProcessed}</div>
                  <div className="text-sm text-muted-foreground mt-1">Total Processed</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-xl border border-green-200 dark:border-green-800">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400">{uploadResults.successCount}</div>
                  <div className="text-sm text-green-700 dark:text-green-300 mt-1">✓ Success</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/20 dark:to-amber-950/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                  <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{uploadResults.duplicateCount}</div>
                  <div className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">⚠ Duplicates</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/20 dark:to-rose-950/20 rounded-xl border border-red-200 dark:border-red-800">
                  <div className="text-3xl font-bold text-red-600 dark:text-red-400">{uploadResults.failedCount}</div>
                  <div className="text-sm text-red-700 dark:text-red-300 mt-1">✕ Failed</div>
                </div>
              </div>
            </div>

            {/* Details Tabs */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Success Entries */}
              {uploadResults.successCount > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 dark:bg-green-900 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">Successfully Added ({uploadResults.successCount})</h3>
                  </div>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                    {uploadResults.successEntries.map((entry: any, index: number) => (
                      <div key={index} className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-green-900 dark:text-green-100">
                              {entry.consumer_first_name} {entry.consumer_last_name}
                            </p>
                            <p className="text-sm text-green-700 dark:text-green-300 font-mono mt-0.5">
                              📞 {entry.phone_1}
                            </p>
                          </div>
                          <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Duplicate Entries */}
              {uploadResults.duplicateCount > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">Duplicate Entries ({uploadResults.duplicateCount})</h3>
                  </div>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                    {uploadResults.duplicateEntries.map((entry: any, index: number) => (
                      <div key={index} className="p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-yellow-900 dark:text-yellow-100">
                              {entry.consumer_first_name} {entry.consumer_last_name || ''}
                            </p>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300 font-mono mt-0.5">
                              📞 {entry.phone_1}
                            </p>
                            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2 flex items-start gap-1.5">
                              <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                              <span>{entry.reason}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed Entries */}
              {uploadResults.failedCount > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-red-100 dark:bg-red-900 rounded-lg">
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">Failed Entries ({uploadResults.failedCount})</h3>
                  </div>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                    {uploadResults.failedEntries.map((entry: any, index: number) => (
                      <div key={index} className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-red-900 dark:text-red-100">
                              {entry.consumer_first_name} {entry.consumer_last_name || ''}
                            </p>
                            <p className="text-sm text-red-700 dark:text-red-300 font-mono mt-0.5">
                              📞 {entry.phone_1}
                            </p>
                            <p className="text-xs text-red-600 dark:text-red-400 mt-2 flex items-start gap-1.5">
                              <XCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                              <span>{entry.reason}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t bg-muted/30">
              <button
                onClick={() => {
                  setShowResults(false);
                  setUploadResults(null);
                }}
                className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <InternalDNCSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        mode={sidebarMode}
        values={editValues}
        onSave={handleSaveEntry}
        availableAgents={agents}
      />

      {/* Deactivation Request Form */}
      {selectedEntryForDeactivation && (
        <DeactivationRequestForm
          entry={selectedEntryForDeactivation}
          currentUser={{
            id: "current_user_id", // This should come from auth context
            name: "Current User",
            email: "user@example.com",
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
