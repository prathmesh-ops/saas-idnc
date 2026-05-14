"use client";

import { useState, useEffect, useCallback, memo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AgentLayout } from "@/components/agent/AgentLayout";
import {
  Upload,
  X,
  Plus,
  Download,
  AlertCircle,
  Phone,
  CheckCircle,
  XCircle,
  FileDown,
  Shield,
  User,
  Home,
  MapPin,
  MessageSquare,
  Delete,
  DeleteIcon,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import  StatCard from "@/components/admin/stat-card";
import api from "@/services/api";
import { toast } from "react-toastify";
import Head from "next/head";
import { generateVerificationPageSchema } from "@/lib/jsonld";
import * as XLSX from "xlsx";
import { usePermissions } from "@/contexts/PermissionContext";
import { AreaCodeDisclaimer } from "@/components/dnc/AreaCodeDisclaimer";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";
import { RemovalRequestForm } from "@/components/dnc/RemovalRequestForm";
import authService from "@/services/authService";

interface VerificationResult {
  phone_number: string;
  status: "Available To Call" | "Not Available To Call" | "Not Supported Area Code";
  in_idnc: boolean;
  in_national_dnc: boolean;
  isAreaCodeSupported?: boolean;
  is_this_number_added_by_me?: boolean;
  hasPendingDeactivationRequest?: boolean;
  checked_at?: string;
  entry?: {
    id: string;
    consumer_first_name: string;
    consumer_last_name: string;
    phone_1: string;
    phone_2: string | null;
    address: string | null;
    remarks: string;
    status: string;
    created_at: string;
  } | null;
  nationalDncInfo?: {
    phoneNumber: string;
    isInNationalDnc: boolean;
    verifiedAt: string;
    collectionUsed: string;
    listingDate?: string;
  };
}

function VerifyPage() {
  const [mounted, setMounted] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const { hasPermission, loading: permissionsLoading } = usePermissions();

  const canVerify = hasPermission("dnc_verification", "verify");
  const canBulkVerify = hasPermission("dnc_verification", "bulk_verify");

  const [activeView, setActiveView] = useState("verify");
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([""]);
  const [showAddToIdnc, setShowAddToIdnc] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState<string>("");
  const [removalRequestOpen, setRemovalRequestOpen] = useState(false);
  const [selectedEntryForRemoval, setSelectedEntryForRemoval] = useState<any>(null);
  const [submittingRemovalRequest, setSubmittingRemovalRequest] = useState(false);
  const [phoneErrors, setPhoneErrors] = useState<string[]>([""]);
  const [acknowledged, setAcknowledged] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [parsedNumbers, setParsedNumbers] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [results, setResults] = useState<VerificationResult[]>([]);
  const [filterStatus, setFilterStatus] = useState<
    "all" | "Available To Call" | "Not Available To Call" | "Not Supported Area Code"
  >("all");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [confirmationType, setConfirmationType] = useState<
    "individual" | "bulk"
  >("individual");
  const [confirmationTerms, setConfirmationTerms] = useState(false);
  const [pendingVerification, setPendingVerification] = useState<{
    type: "individual" | "bulk";
    numbers?: string[];
  } | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    phoneNumber: string;
    entry?: any;
  } | null>(null);
  const [subdomain, setSubdomain] = useState<string>("dnc");

  // Defer useSearchParams usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Enforce compliance check - redirect if pending compliances
  useComplianceGuard();

  // Extract subdomain from hostname
  useEffect(() => {
    if (!mounted) return;
    
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      const sub = host.split(".")[0] || "dnc";
      setSubdomain(sub);
    }
  }, [mounted]);

  // Handle URL parameter for pre-filled phone number
  useEffect(() => {
    if (!mounted) return;
    
    const numberParam = searchParams.get("number");
    if (numberParam) {
      setPhoneNumbers([numberParam]);
      setPhoneErrors([""]);
    }
  }, [searchParams, mounted]);

  useEffect(() => {
    if (!mounted) return;
    
    // Defer permission check to allow initial paint
    const checkTimeout = setTimeout(() => {
      if (!canVerify) {
        router.replace("/dnc/agent/no-access");
        return;
      }

      const mode = searchParams.get("mode");
      if (mode === "bulk" && !canBulkVerify) {
        router.replace("/dnc/agent/no-access");
      }
    }, 100); // Small delay to allow initial paint

    return () => clearTimeout(checkTimeout);
  }, [canBulkVerify, canVerify, router, searchParams, mounted]);

  // Generate JSON-LD schemas
  const verificationSchemas = generateVerificationPageSchema(subdomain);

  // useCallback wrappers for common event handlers (must be called before early return)
  const handleToggleBulkUpload = useCallback(() => {
    setShowBulkUpload(true);
  }, []);

  const handleSetFilterStatusAll = useCallback(() => {
    setFilterStatus("all");
  }, []);

  const handleSetFilterStatusNotAvailable = useCallback(() => {
    setFilterStatus("Not Available To Call");
  }, []);

  const handleSetFilterStatusAvailable = useCallback(() => {
    setFilterStatus("Available To Call");
  }, []);

  const handleSetFilterStatusNotSupported = useCallback(() => {
    setFilterStatus("Not Supported Area Code");
  }, []);

  const handleShowReminderFalse = useCallback(() => {
    setShowReminder(false);
  }, []);

  const handleCloseAddToIdnc = useCallback(() => {
    setShowAddToIdnc(false);
  }, []);

  // Don't render until mounted to avoid SSR issues
  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
        <div className="flex items-center justify-center h-screen">
          <div className="w-10 h-10 border-4 border-[#1F56A3] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // Regular event handlers (not hooks) - can be after early return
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

    // Parse CSV immediately
    try {
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());
      const rawNumbers = lines
        .slice(1)
        .map((line) => line.split(",")[0].trim())
        .filter(Boolean);

      if (rawNumbers.length === 0) {
        throw new Error("No valid phone numbers found in CSV");
      }

      // Bug #5, #6, #7: Validate and filter phone numbers during bulk upload
      const validatedNumbers: string[] = [];
      const invalidNumbers: string[] = [];
      const duplicates: string[] = [];
      const seenNumbers = new Set<string>();

      rawNumbers.forEach((num) => {
        // Remove all non-digit characters for validation
        const digitsOnly = num.replace(/\D/g, "");

        // Bug #5: Check for non-numeric characters (original had letters)
        if (!/^[\d\s\-().+]+$/.test(num) && digitsOnly.length === 0) {
          invalidNumbers.push(num);
          return;
        }

        // Bug #7: Check for phone number length (must be exactly 10 digits)
        if (digitsOnly.length !== 10) {
          invalidNumbers.push(num);
          return;
        }

        // Bug #6: Check for duplicates
        if (seenNumbers.has(digitsOnly)) {
          duplicates.push(num);
          return;
        }

        seenNumbers.add(digitsOnly);
        validatedNumbers.push(formatPhoneNumber(num));
      });

      // Show validation messages
      if (invalidNumbers.length > 0) {
        toast.warning(
          `Invalid Phone Numbers Length. Maximum 10 Digit Is Allowed. ${invalidNumbers.length} invalid phone number(s) removed`
        );
      }
      if (duplicates.length > 0) {
        toast.warning(
          `Duplicate entries were skipped. ${duplicates.length} duplicate phone number(s) removed`
        );
      }

      if (validatedNumbers.length === 0) {
        throw new Error("No valid phone numbers found in uploaded file");
      }

      // Validate row limit (Issue #10)
      if (validatedNumbers.length > 5000) {
        throw new Error(
          "File exceeds maximum limit of 5000 rows. Please split your file and try again."
        );
      }

      setParsedNumbers(validatedNumbers);
      toast.success(`Parsed ${validatedNumbers.length} valid phone numbers`);
    } catch (err: any) {
      toast.error(err.message || "Failed to parse CSV");
      setCsvFile(null);
    }
  };

  const addPhoneNumber = () => {
    setPhoneNumbers([...phoneNumbers, ""]);
    setPhoneErrors([...phoneErrors, ""]);
  };

  const removePhoneNumber = (index: number) => {
    if (phoneNumbers.length > 1) {
      setPhoneNumbers(phoneNumbers.filter((_, i) => i !== index));
      setPhoneErrors(phoneErrors.filter((_, i) => i !== index));
    }
  };

  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, "");

    // Limit to 10 digits
    const limitedDigits = digitsOnly.slice(0, 10);

    // Format as XXX-XXX-XXXX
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

  const updatePhoneNumber = (index: number, value: string) => {
    const formatted = formatPhoneNumber(value);
    const newNumbers = [...phoneNumbers];
    const newErrors = [...phoneErrors];

    newNumbers[index] = formatted;

    // Validate phone number
    if (formatted && !validatePhone(formatted)) {
      const digitsOnly = formatted.replace(/\D/g, "");
      if (digitsOnly.length < 10) {
        newErrors[index] = "Phone number must be at least 10 digits";
      } else if (digitsOnly.length > 15) {
        newErrors[index] = "Phone number cannot exceed 15 digits";
      } else {
        newErrors[index] = "Invalid phone number format";
      }
    } else if (formatted && formatted.replace(/\D/g, "").length === 10) {
      // Check for common invalid patterns for 10-digit numbers
      const digits = formatted.replace(/\D/g, "");
      if (
        digits === "0000000000" ||
        digits === "1111111111" ||
        digits === "2222222222" ||
        digits === "3333333333" ||
        digits === "4444444444" ||
        digits === "5555555555" ||
        digits === "6666666666" ||
        digits === "7777777777" ||
        digits === "8888888888" ||
        digits === "9999999999"
      ) {
        newErrors[index] = "Please enter a valid phone number";
      } else {
        newErrors[index] = "";
      }
    } else {
      newErrors[index] = "";
    }

    setPhoneNumbers(newNumbers);
    setPhoneErrors(newErrors);
  };

  const validatePhone = (phone: string): boolean => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, "");
    // Phone should be 10-15 digits (supports international formats)
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  };

  const isFormValid = (): boolean => {
    // Check if at least one phone number is entered and valid
    const hasValidNumber = phoneNumbers.some((number, index) => {
      const trimmedNumber = number.trim();
      return (
        trimmedNumber && validatePhone(trimmedNumber) && !phoneErrors[index]
      );
    });

    // Check if acknowledgment is checked
    const hasAcknowledgment = acknowledged;

    return hasValidNumber && hasAcknowledgment;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form before submission
    if (!isFormValid()) {
      const hasAnyNumber = phoneNumbers.some((n) => n.trim());
      if (!hasAnyNumber) {
        toast.error("Please enter at least one phone number to verify");
      } else if (!acknowledged) {
        setShowReminder(true);
      } else {
        toast.error("Please enter valid phone numbers (10 digits minimum)");
      }
      return;
    }

    if (!acknowledged) {
      setShowReminder(true);
      return;
    }

    // Show confirmation modal instead of proceeding directly
    const validNumbers = phoneNumbers.filter((n) => n.trim());
    setPendingVerification({
      type: "individual",
      numbers: validNumbers,
    });
    setConfirmationType("individual");
    setConfirmationTerms(false);
    setShowConfirmationModal(true);
    return;
  };

  const handleBulkVerify = async () => {
    if (!canBulkVerify) {
      toast.error("You don't have permission to bulk verify.");
      return;
    }

    if (parsedNumbers.length === 0) {
      toast.error("No phone numbers to verify");
      return;
    }

    // Prevent double execution
    if (isVerifying) {
      return;
    }

    // Show confirmation modal instead of proceeding directly
    setPendingVerification({
      type: "bulk",
      numbers: parsedNumbers,
    });
    setConfirmationType("bulk");
    setConfirmationTerms(false);
    setShowConfirmationModal(true);
    return;
  };

  const handleCancelBulkUpload = () => {
    setShowBulkUpload(false);
    setCsvFile(null);
    setParsedNumbers([]);
  };

  const removeNumber = (index: number) => {
    setParsedNumbers(parsedNumbers.filter((_, i) => i !== index));
  };

  const handleConfirmVerification = async () => {
    if (!confirmationTerms || !pendingVerification) {
      toast.error("Please accept the terms to continue");
      return;
    }

    setShowConfirmationModal(false);
    setConfirmationTerms(false);

    try {
      setLoading(true);
      setIsVerifying(true);

      const numbers = pendingVerification.numbers || [];

      // Check network connectivity first (Bug #8)
      if (!navigator.onLine) {
        toast.error(
          "No internet connection. Please check your network and try again."
        );
        return;
      }

      // Filter out empty phone numbers
      const validNumbers = numbers.filter((num) => num.trim());

      if (validNumbers.length === 0) {
        throw new Error("Please enter at least one phone number");
      }

      // Check for duplicate phone numbers (Bug #3)
      const uniqueNumbers = Array.from(new Set(validNumbers));
      if (uniqueNumbers.length !== validNumbers.length) {
        toast.warning("Duplicate phone numbers detected and removed");
      }

      // Validate phone number format
      for (let i = 0; i < uniqueNumbers.length; i++) {
        if (!validatePhone(uniqueNumbers[i])) {
          throw new Error(
            `Phone number ${i + 1} must be a valid phone number (10-15 digits)`
          );
        }
      }

      // Call API for each phone number (using unique numbers only)
      const verificationPromises: any = uniqueNumbers.map(
        async (phoneNumber) => {
          try {
            const response = await api.get(`/dnc/check/${phoneNumber}`);
            return {
              phone_number: phoneNumber,
              status: (
                !response.data.isAreaCodeSupported && !response.data.isInAnyDnc
                  ? "Not Supported Area Code"
                  : response.data.isInAnyDnc
                    ? "Not Available To Call"
                    : "Available To Call"
              ) as
                | "Available To Call"
                | "Not Available To Call"
                | "Not Supported Area Code",
              in_idnc: response.data.isInInternalDnc || false,
              in_national_dnc: response.data.isInNationalDnc || false,
              isAreaCodeSupported: response.data.isAreaCodeSupported ?? (response.data.areaCodeSupported || false),
              is_this_number_added_by_me: response.data.is_this_number_added_by_me || false,
              hasPendingDeactivationRequest: response.data.hasPendingDeactivationRequest || false,
              checked_at: new Date().toISOString(),
              entry: response.data.internalDncEntry || null,
              nationalDncInfo: response.data.nationalDncInfo || null,
            };
          } catch (error) {
            return {
              phone_number: phoneNumber,
              status: "Available To Call" as const,
              in_idnc: false,
              in_national_dnc: false,
              isAreaCodeSupported: false,
              is_this_number_added_by_me: false,
              hasPendingDeactivationRequest: false,
              checked_at: new Date().toISOString(),
              entry: null,
              nationalDncInfo: null,
            };
          }
        }
      );

      const verificationResults = await Promise.all(verificationPromises);
      setResults(verificationResults);

      // Close bulk upload drawer if it's bulk verification
      if (pendingVerification.type === "bulk") {
        setShowBulkUpload(false);
      }

      toast.success(`Verified ${verificationResults.length} number(s)`);
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Verification failed";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setIsVerifying(false);
      setPendingVerification(null);
    }
  };

  const handleCancelConfirmation = () => {
    setShowConfirmationModal(false);
    setConfirmationTerms(false);
    setPendingVerification(null);
  };

  const downloadSample = () => {
    const csvContent = "phone_number\n(555) 123-4567\n(555) 987-6543";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_verify_numbers.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleAddToIdnc = (phoneNumber: string) => {
    setSelectedNumber(phoneNumber);
    setShowAddToIdnc(true);
  };

  const handleAddToIdncSubmit = async (formData: {
    consumer_first_name: string;
    consumer_last_name: string;
    phone_1: string;
    phone_2: string;
    address: string;
    remarks: string;
    status: string;
  }) => {
    if (!hasPermission("dnc_entries", "create")) {
      toast.error("You don't have permission to add entries.");
      setShowAddToIdnc(false);
      setSelectedNumber("");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/dnc/entries", formData);

      if (response.success) {
        toast.success("Number successfully added to Internal DNC registry!");
        setShowAddToIdnc(false);
        setSelectedNumber("");

        // Re-verify the number to update results
        const verifyResponse = await api.get(`/dnc/check/${formData.phone_1}`);
        if (verifyResponse.data) {
          const updatedResult: VerificationResult = {
            phone_number: formData.phone_1,
            status: (
              !verifyResponse.data.isAreaCodeSupported && !verifyResponse.data.isInAnyDnc
                ? "Not Supported Area Code"
                : verifyResponse.data.isInAnyDnc
                  ? "Not Available To Call"
                  : "Available To Call"
            ) as
              | "Available To Call"
              | "Not Available To Call"
              | "Not Supported Area Code",
            in_idnc: verifyResponse.data.isInInternalDnc || false,
            in_national_dnc: verifyResponse.data.isInNationalDnc || false,
            isAreaCodeSupported: verifyResponse.data.isAreaCodeSupported ?? (verifyResponse.data.areaCodeSupported || false),
            is_this_number_added_by_me: verifyResponse.data.is_this_number_added_by_me || false,
            hasPendingDeactivationRequest: verifyResponse.data.hasPendingDeactivationRequest || false,
            checked_at: new Date().toISOString(),
            entry: verifyResponse.data.internalDncEntry || null,
            nationalDncInfo: verifyResponse.data.nationalDncInfo || null,
          };

          // Update the results array
          setResults((prevResults) =>
            prevResults.map((r) =>
              r.phone_number === formData.phone_1 ? updatedResult : r
            )
          );
        }
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to add to Internal DNC";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovalRequest = (phoneNumber: string, entry?: any) => {
    // if (!hasPermission("dnc_entries", "deactivate")) {
    //   toast.error("You don't have permission to request removal.");
    //   return;
    // }

    setSelectedEntryForRemoval(entry);
    setRemovalRequestOpen(true);
  };

  const handleDelete = (phoneNumber: string, entry?: any, hasPendingDeactivationRequest?: boolean) => {
    if (!hasPermission("dnc_entries", "deactivate")) {
      toast.error("You don't have permission to delete entries.");
      return;
    }

    if (!entry?.id) {
      toast.error("Entry ID not found.");
      return;
    }

    if (hasPendingDeactivationRequest) {
      toast.error("Delete request is pending at admin side for this number");
      return;
    }

    // Show confirmation modal
    setPendingDelete({ phoneNumber, entry });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    const { phoneNumber, entry } = pendingDelete;

    try {
      setLoading(true);
      setShowDeleteModal(false);
      
      const response = await api.delete(`/dnc/entries/${entry.id}`);
      
      // Check for success - handle different response structures
      const isSuccess = response.data?.success || response.success || response.status === 200 || response.status === 204;
      
      if (isSuccess) {
        toast.success("Removed successfully!");
        
        // Re-verify the number to update results
        const verifyResponse = await api.get(`/dnc/check/${phoneNumber}`);

        if (verifyResponse.data) {
          const updatedResult: VerificationResult = {
            phone_number: phoneNumber,
            status: (
              !verifyResponse.data.isAreaCodeSupported && !verifyResponse.data.isInAnyDnc
                ? "Not Supported Area Code"
                : verifyResponse.data.isInAnyDnc
                  ? "Not Available To Call"
                  : "Available To Call"
            ) as
              | "Available To Call"
              | "Not Available To Call"
              | "Not Supported Area Code",
            in_idnc: verifyResponse.data.isInInternalDnc || false,
            in_national_dnc: verifyResponse.data.isInNationalDnc || false,
            isAreaCodeSupported: verifyResponse.data.isAreaCodeSupported ?? (verifyResponse.data.areaCodeSupported || false),
            is_this_number_added_by_me: verifyResponse.data.is_this_number_added_by_me || false,
            hasPendingDeactivationRequest: verifyResponse.data.hasPendingDeactivationRequest || false,
            checked_at: new Date().toISOString(),
            entry: verifyResponse.data.internalDncEntry || null,
            nationalDncInfo: verifyResponse.data.nationalDncInfo || null,
          };

          // Update the results array
          setResults((prevResults) =>
            prevResults.map((r) =>
              r.phone_number === phoneNumber ? updatedResult : r
            )
          );
        }
      } else {
        toast.error("Failed to delete entry");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete entry";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setPendingDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setPendingDelete(null);
  };

  const handleRemovalRequestSubmit = async (requestData: any) => {
    if (!selectedEntryForRemoval) return;

    // if (!hasPermission("dnc_entries", "delete")) {
    //   toast.error("You don't have permission to request removal.");
    //   setRemovalRequestOpen(false);
    //   setSelectedEntryForRemoval(null);
    //   return;
    // }

    setSubmittingRemovalRequest(true);

    try {
      toast.success('Removal request submitted successfully. Admin will review it shortly.');
      setRemovalRequestOpen(false);
      setSelectedEntryForRemoval(null);

      // Re-verify only the submitted phone number to update its result
      const phoneNumber = requestData.internal_dnc_id ? 
        selectedEntryForRemoval.phone_number : 
        requestData.phoneNumber || selectedNumber;
      
      if (phoneNumber) {
        const verifyResponse = await api.get(`/dnc/check/${phoneNumber}`);
        if (verifyResponse.data) {
          const updatedResult: VerificationResult = {
            phone_number: phoneNumber,
            status: (
              !verifyResponse.data.isAreaCodeSupported && !verifyResponse.data.isInAnyDnc
                ? "Not Supported Area Code"
                : verifyResponse.data.isInAnyDnc
                  ? "Not Available To Call"
                  : "Available To Call"
            ) as
              | "Available To Call"
              | "Not Available To Call"
              | "Not Supported Area Code",
            in_idnc: verifyResponse.data.isInInternalDnc || false,
            in_national_dnc: verifyResponse.data.isInNationalDnc || false,
            isAreaCodeSupported: verifyResponse.data.isAreaCodeSupported ?? (verifyResponse.data.areaCodeSupported || false),
            is_this_number_added_by_me: verifyResponse.data.is_this_number_added_by_me || false,
            hasPendingDeactivationRequest: verifyResponse.data.hasPendingDeactivationRequest || false,
            checked_at: new Date().toISOString(),
            entry: verifyResponse.data.internalDncEntry || null,
            nationalDncInfo: verifyResponse.data.nationalDncInfo || null,
          };

          // Update only the specific phone number in the results array
          setResults((prevResults) =>
            prevResults.map((r) =>
              r.phone_number === phoneNumber ? updatedResult : r
            )
          );
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to submit removal request');
    } finally {
      setSubmittingRemovalRequest(false);
    }
  };

  const exportResults = (format: "csv" | "excel") => {
    if (results.length === 0) {
      toast.error("No results to export");
      return;
    }

    // Prepare data for export
    const headers = [
      "Phone Number",
      "Status",
      "In IDNC",
      "In National DNC",
      "Checked At",
      "Consumer Name",
      "Address",
      "Remarks",
      "National DNC Verified At",
    ];

    const exportData = results.map((r) => {
      const consumerName = r.entry
        ? `${r.entry.consumer_first_name} ${r.entry.consumer_last_name}`.trim()
        : "";
      const address = r.entry?.address || "";
      const remarks = r.entry?.remarks || "";
      const checkedAt = r.checked_at
        ? new Date(r.checked_at).toLocaleString()
        : "";
      const nationalDncVerifiedAt = r.nationalDncInfo?.verifiedAt
        ? new Date(r.nationalDncInfo.verifiedAt).toLocaleString()
        : "";

      return [
        r.phone_number,
        r.status,
        r.in_idnc ? "Yes" : "No",
        r.in_national_dnc ? "Yes" : "No",
        checkedAt,
        consumerName,
        address,
        remarks,
        nationalDncVerifiedAt,
      ];
    });

    if (format === "excel") {
      // Create Excel workbook with proper formatting
      const wb = XLSX.utils.book_new();
      const wsData = [headers, ...exportData];
      const ws = XLSX.utils.aoa_to_sheet(wsData);

      // Set column widths for better readability
      const colWidths = [
        { wch: 15 }, // Phone Number
        { wch: 20 }, // Status
        { wch: 10 }, // In IDNC
        { wch: 15 }, // In National DNC
        { wch: 20 }, // Checked At
        { wch: 25 }, // Consumer Name
        { wch: 30 }, // Address
        { wch: 30 }, // Remarks
        { wch: 20 }, // National DNC Verified At
      ];
      ws["!cols"] = colWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, "Verification Results");

      // Generate Excel file
      const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Download file
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `verification_results_${new Date().toISOString().split("T")[0]
        }.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);

      toast.success("Results exported as Excel");
    } else {
      // CSV export with proper formatting
      const headerRow = headers.join(",") + "\n";

      // Escape quotes and wrap fields containing commas in quotes
      const escapeField = (field: string) => {
        if (
          field.includes(",") ||
          field.includes('"') ||
          field.includes("\n")
        ) {
          return `"${field.replace(/"/g, '""')}"`;
        }
        return field;
      };

      const rows = exportData
        .map((row) => row.map((field) => escapeField(String(field))).join(","))
        .join("\n");

      // Add BOM for Excel compatibility
      const BOM = "\uFEFF";
      const csvContent = BOM + headerRow + rows;

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `verification_results_${new Date().toISOString().split("T")[0]
        }.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      toast.success("Results exported as CSV");
    }
  };
  const filteredResults = results.filter((r) => {
    if (filterStatus === "all") return true;
    return r.status === filterStatus;
  });
  return (
    <>
      <Head>
        {verificationSchemas.map((schema, index) => (
          <script
            key={`jsonld-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema),
            }}
          />
        ))}
      </Head>
      <AgentLayout
        title="Verify Numbers"
        subtitle="Check phone numbers against DNC registries"
        activeView="verify"
      >
        <div className="space-y-8">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-md">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">
                    Verify Phone Numbers
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    Check against IDNC and Federal DNC registries
                  </p>
                </div>
              </div>

              {hasPermission("dnc_verification", "bulk_verify") && <Button
                onClick={() => setShowBulkUpload(true)}
                className="gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              >
                <Upload className="h-4 w-4" />
                Bulk Verify
              </Button>}
            </div>
          </div>

          {/* Verification Form */}
          {results.length === 0 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {phoneNumbers.map((number, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 lg:p-8 shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Entry Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-gray-100 gap-3 sm:gap-0">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-md">
                        <Phone className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          Phone Number {index + 1}
                        </h3>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Enter the number to verify against DNC registries
                        </p>
                      </div>
                    </div>
                    {phoneNumbers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePhoneNumber(index)}
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-lg transition-all duration-200"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    )}
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={number}
                      onChange={(e) => updatePhoneNumber(index, e.target.value)}
                      placeholder="XXX-XXX-XXXX"
                      maxLength={12}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none text-base font-mono transition-all duration-200 bg-white ${phoneErrors[index]
                        ? "border-red-300 hover:border-red-400 focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                        : "border-gray-200 hover:border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        }`}
                    />
                    {phoneErrors[index] && (
                      <div className="mt-2 flex items-center gap-2 text-red-600 text-sm">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{phoneErrors[index]}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Acknowledgment Section */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-6">
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    id="acknowledgment"
                    checked={acknowledged}
                    onChange={(e) => setAcknowledged(e.target.checked)}
                    className="mt-1 w-5 h-5 text-amber-600 border-amber-300 rounded focus:ring-amber-500 focus:ring-2 cursor-pointer"
                  />
                  <div className="flex-1">
                    <label
                      htmlFor="acknowledgment"
                      className="block text-sm font-semibold text-amber-900 cursor-pointer"
                    >
                      Important Notice
                    </label>
                    <p className="text-sm text-amber-800 mt-2 leading-relaxed">
                      I understand that phone number verification is for
                      reference purposes only and should not be considered as
                      legal advice. I acknowledge that DNC registry information
                      may change frequently and I should verify the current
                      status before making any calls.
                    </p>
                    <p className="text-xs text-amber-700 mt-2">
                      By checking this box, you confirm that you understand and
                      agree to these terms.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <Button
                      type="button"
                      onClick={addPhoneNumber}
                      className="gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      <Plus className="h-4 w-4" />
                      Add Another Number
                    </Button>
                    <span className="text-sm font-medium text-[#7A7B7B] bg-[#F8FAFC] px-3 py-1.5 rounded-full border border-[#1F56A3]/20">
                      {phoneNumbers.length}{" "}
                      {phoneNumbers.length === 1 ? "number" : "numbers"} ready
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <Button
                      type="button"
                      onClick={() => window.history.back()}
                      variant="ghost"
                      className="px-5 py-2.5 text-[#7A7B7B] hover:text-[#1F56A3] hover:bg-[#F8FAFC] rounded-xl transition-all duration-300 border border-[#1F56A3]/20 hover:border-[#1F56A3]/30"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || !isFormValid()}
                      className="gap-2 bg-gradient-to-r from-[#FFC20E] to-[#1F56A3] hover:from-[#FFC20E]/90 hover:to-[#1F56A3]/90 text-white px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <LoadingSpinner size="sm" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4" />
                          Verify {phoneNumbers.length}{" "}
                          {phoneNumbers.length === 1 ? "Number" : "Numbers"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Verification Results */}
          {results.length > 0 && (
            <div className="space-y-6">
              {/* Results Header with Stats */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-md">
                        <CheckCircle className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-semibold text-gray-900">
                          Verification Results
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                          {results.length} number(s) verified successfully
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        setResults([]);
                        setPhoneNumbers([""]);
                        setAcknowledged(false);
                      }}
                      className="gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      <Plus className="h-4 w-4" />
                      New Search
                    </Button>
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="p-4 sm:p-6 bg-gray-50 border-b border-gray-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Available Stat Card */}
                    <StatCard
                      title="Available"
                      value={
                        results.filter((r) => r.status === "Available To Call")
                          .length
                      }
                      icon={CheckCircle}
                      gradient="from-emerald-500 to-emerald-600"
                      subtitle="Can be called"
                    />

                    {/* Not Available Stat Card */}
                    <StatCard
                      title="Not Available"
                      value={
                        results.filter(
                          (r) => r.status === "Not Available To Call"
                        ).length
                      }
                      icon={XCircle}
                      gradient="from-red-500 to-red-600"
                      subtitle="Do not call"
                    />

                    {/* In IDNC Stat Card */}
                    <StatCard
                      title="In IDNC"
                      value={results.filter((r) => r.in_idnc).length}
                      icon={Phone}
                      gradient="from-blue-500 to-blue-600"
                      subtitle="Internal DNC"
                    />

                    {/* In National DNC Stat Card */}
                    <StatCard
                      title="In National DNC"
                      value={results.filter((r) => r.in_national_dnc).length}
                      icon={Shield}
                      gradient="from-purple-500 to-purple-600"
                      subtitle="Federal Registry"
                    />

                    {/* Export Stat Card */}
                    <div className="relative overflow-hidden bg-card border rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group">
                      {/* Gradient Background */}
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-purple-600 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300"></div>

                      {/* Decorative Circle */}
                      <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-purple-500 to-purple-600 opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>

                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                            <FileDown className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm font-medium text-muted-foreground">
                            Export
                          </h3>
                          <p className="text-3xl font-semibold text-foreground tracking-tight">
                            {results.length}
                          </p>
                          <div className="flex gap-2 pt-2">
                            <Button
                              onClick={() => exportResults("csv")}
                              variant="outline"
                              size="sm"
                              className="gap-1 px-3 py-1 text-xs rounded-lg border-purple-200 text-purple-700 hover:bg-purple-50 hover:text-purple-700"
                            >
                              <FileDown className="h-3 w-3" />
                              CSV
                            </Button>
                            <Button
                              onClick={() => exportResults("excel")}
                              variant="outline"
                              size="sm"
                              className="gap-1 px-3 py-1 text-xs rounded-lg border-purple-200 text-purple-700 hover:bg-purple-50 hover:text-purple-700"
                            >
                              <FileDown className="h-3 w-3" />
                              Excel
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Filters */}
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Showing{" "}
                        <span className="font-semibold text-gray-900">
                          {filteredResults.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-gray-900">
                          {results.length}
                        </span>{" "}
                        results
                      </p>
                      {filterStatus !== "all" && (
                        <p className="text-xs text-gray-500 mt-1">
                          Filtered by:{" "}
                          <span className="font-medium">{filterStatus}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <Button
                        onClick={handleSetFilterStatusAll}
                        variant={filterStatus === "all" ? "default" : "ghost"}
                        size="sm"
                        className="px-4 py-2 rounded-lg transition-colors"
                      >
                        All Results
                      </Button>
                      <Button
                        onClick={() => setFilterStatus("Not Available To Call")}
                        variant={
                          filterStatus === "Not Available To Call"
                            ? "default"
                            : "ghost"
                        }
                        size="sm"
                        className="gap-2 px-4 py-2 rounded-lg transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Not Available
                      </Button>
                      <Button
                        onClick={() => setFilterStatus("Available To Call")}
                        variant={
                          filterStatus === "Available To Call"
                            ? "default"
                            : "ghost"
                        }
                        size="sm"
                        className="gap-2 px-4 py-2 rounded-lg transition-colors"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Available
                      </Button>
                      <Button
                        onClick={() => setFilterStatus("Not Supported Area Code")}
                        variant={
                          filterStatus === "Not Supported Area Code"
                            ? "default"
                            : "ghost"
                        }
                        size="sm"
                        className="gap-2 px-4 py-2 rounded-lg transition-colors"
                      >
                        <AlertCircle className="h-4 w-4" />
                        Not Supported
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Results List */}
              {filteredResults.length > 0 ? (
                <>
                  {/* Area Code Disclaimer - Show if any results have unsupported area codes */}
                  {results.some(r => r.isAreaCodeSupported === false) && (
                    <div className="mb-6">
                      <AreaCodeDisclaimer
                        phoneNumber={
                          results.filter(r => r.isAreaCodeSupported === false).length === 1
                            ? results.find(r => r.isAreaCodeSupported === false)?.phone_number
                            : undefined
                        }
                      />
                      {results.filter(r => r.isAreaCodeSupported === false).length > 1 && (
                        <p className="mt-2 text-sm text-amber-700 px-4">
                          {results.filter(r => r.isAreaCodeSupported === false).length} numbers have unsupported area codes
                        </p>
                      )}
                    </div>
                  )}

                  <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                    <div className="divide-y divide-gray-100">
                      {filteredResults.map((result, index) => {
                        return (
                          <div
                            key={index}
                            className="p-4 hover:bg-gray-50 transition-colors duration-150"
                          >
                            <div className="flex items-center gap-3">
                              {/* Compact Status Icon */}
                              <div
                                className={`p-2 rounded-lg flex-shrink-0 ${
                                  (result.status === "Available To Call" && result.isAreaCodeSupported !== false)
                                    ? "bg-emerald-100 text-emerald-600"
                                    : result.status === "Not Supported Area Code"
                                      ? "bg-amber-100 text-amber-600"
                                      : "bg-red-100 text-red-600"
                                  }`}
                              >
                                <Phone className="h-4 w-4" />
                              </div>

                              {/* Main Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-3">
                                    <span className="text-lg font-mono font-semibold text-gray-900">
                                      {result.phone_number}
                                    </span>
                                    <span
                                      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                        (result.status === "Available To Call" && result.isAreaCodeSupported !== false)
                                          ? "bg-emerald-100 text-emerald-700"
                                          : result.status === "Not Supported Area Code"
                                            ? "bg-amber-100 text-amber-700"
                                            : "bg-red-100 text-red-700"
                                        }`}
                                    >
                                      {(result.status === "Available To Call" && result.isAreaCodeSupported !== false)
                                        ? "Available"
                                        : result.status === "Not Supported Area Code"
                                          ? "Not Supported Area Code"
                                          : "Not Available"}
                                    </span>
                                  </div>

                                  {/* Compact Status Badges */}
                                  <div className="flex gap-1">
                                    {result.in_idnc && (
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-red-500 text-white border-2 border-red-600 shadow-sm">
                                        <AlertCircle className="w-3 h-3 mr-1" />
                                        DO NOT CALL
                                      </span>
                                    )}
                                    {result.in_national_dnc && (
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-red-600 text-white border-2 border-red-700 shadow-sm">
                                        <AlertCircle className="w-3 h-3 mr-1" />
                                        RESTRICTED – DNC
                                      </span>
                                    )}
                                    {!result.in_idnc && !result.in_national_dnc && result.isAreaCodeSupported !== false && (
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                                        Available to Call
                                      </span>
                                    )}
                                    {!result.in_idnc && !result.in_national_dnc && result.isAreaCodeSupported === false && (
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-amber-500 text-white border-2 border-amber-600 shadow-sm">
                                        <AlertCircle className="w-3 h-3 mr-1" />
                                        UNSUPPORTED AREA CODE
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Compact Entry Details */}
                                {(result.entry || (result.in_national_dnc && result.nationalDncInfo)) && (
                                  <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50/60 p-3">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                                      {/* Internal DNC Details */}
                                      {result.entry && (
                                        <>
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-600">Name:</span>
                                            <span className="text-gray-900 truncate">
                                              {result.entry.consumer_first_name}{" "}
                                              {result.entry.consumer_last_name}
                                            </span>
                                          </div>
                                          {result.entry.phone_2 && (
                                            <div className="flex items-center gap-2">
                                              <span className="font-medium text-gray-600">Phone 2:</span>
                                              <span className="text-gray-900 font-mono">
                                                {result.entry.phone_2}
                                              </span>
                                            </div>
                                          )}
                                          {result.entry.address && (
                                            <div className="md:col-span-2 flex items-center gap-2">
                                              <span className="font-medium text-gray-600">Address:</span>
                                              <span className="text-gray-900 truncate">
                                                {result.entry.address}
                                              </span>
                                            </div>
                                          )}
                                          {result.entry.remarks && (
                                            <div className="md:col-span-2 flex items-center gap-2">
                                              <span className="font-medium text-gray-600">Remarks:</span>
                                              <span className="text-gray-900 truncate">
                                                {result.entry.remarks}
                                              </span>
                                            </div>
                                          )}
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-600">Added:</span>
                                            <span className="text-gray-900">
                                              {new Date(result.entry.created_at).toLocaleDateString()}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-600">Status:</span>
                                            {result.entry.status === "active" && result.in_idnc && (
                                              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-bold bg-red-500 text-white border-2 border-red-600 shadow-sm">
                                                <AlertCircle className="w-3 h-3 mr-1" />
                                                DO NOT CALL
                                              </span>
                                            )}
                                            {result.entry.status === "active" && !result.in_idnc && (
                                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                                                {result.entry.status}
                                              </span>
                                            )}
                                            {result.entry.status !== "active" && (
                                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                                                {result.entry.status}
                                              </span>
                                            )}
                                          </div>
                                        </>
                                      )}

                                      {/* National DNC Details */}
                                      {result.in_national_dnc && result.nationalDncInfo && (
                                        <>
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-600">Verified:</span>
                                            <span className="text-gray-900">
                                              {result.nationalDncInfo.verifiedAt
                                                ? new Date(result.nationalDncInfo.verifiedAt).toLocaleDateString()
                                                : "Not available to call"}
                                            </span>
                                          </div>
                                          {result.nationalDncInfo.listingDate && (
                                            <div className="flex items-center gap-2">
                                              <span className="font-medium text-gray-600">Listed:</span>
                                              <span className="text-gray-900">
                                                {new Date(result.nationalDncInfo.listingDate).toLocaleDateString()}
                                              </span>
                                            </div>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  </div>
                                )}
                                {!result.in_idnc && !result.in_national_dnc && result.isAreaCodeSupported === false && (
                                  <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                                    <div className="min-w-0">
                                      <div className="text-xs font-medium text-blue-900">
                                        Not in IDNC
                                      </div>
                                      <div className="text-xs text-blue-700 truncate">
                                        Add this number to Internal DNC registry.
                                      </div>
                                    </div>
                                    <Button
                                      onClick={() =>
                                        handleAddToIdnc(result.phone_number)
                                      }
                                      size="sm"
                                      className="h-8 px-3 gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                    >
                                      <Plus className="h-3 w-3" />
                                      Add to IDNC
                                    </Button>
                                  </div>
                                )}
                                {/* Available to Call banner for numbers NOT in area code 480 */}
                                {result.status === "Available To Call" && !result.in_idnc && !result.in_national_dnc && result.isAreaCodeSupported === true && (
                                  <div className="mt-3 flex items-center gap-3 rounded-lg border border-emerald-300 bg-gradient-to-r from-emerald-50 to-green-50 p-3 shadow-sm">
                                    <div className="p-1.5 bg-emerald-100 rounded-lg flex-shrink-0">
                                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-semibold text-emerald-800">
                                        Available to Call
                                      </div>
                                      <div className="text-xs text-emerald-700">
                                        This number is not in fed DNC area code <span className="font-medium text-gray-900">{result?.phone_number.split("-")[0]}</span>.
                                      </div>
                                    </div>
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm flex-shrink-0">
                                      Available
                                    </span>
                                  </div>
                                )}

                                {/* Add to IDNC Button - Only for Available To Call numbers not in IDNC and with supported area codes */}
                                {result.status === "Available To Call" && !result.in_idnc && result.isAreaCodeSupported !== false && (
                                  <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                                    <div className="min-w-0">
                                      <div className="text-xs font-medium text-blue-900">
                                        Not in IDNC
                                      </div>
                                      <div className="text-xs text-blue-700 truncate">
                                        Add this number to Internal DNC registry.
                                      </div>
                                    </div>
                                    <Button
                                      onClick={() =>
                                        handleAddToIdnc(result.phone_number)
                                      }
                                      size="sm"
                                      className="h-8 px-3 gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                    >
                                      <Plus className="h-3 w-3" />
                                      Add to IDNC
                                    </Button>
                                  </div>
                                )}

                                {/* Removal/Delete Button - Only for numbers in Internal DNC */}
                                {result.in_idnc && (
                                  <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-orange-200 bg-orange-50/50 p-3">
                                    <div className="min-w-0">
                                      <div className="text-xs font-medium text-orange-900">
                                        {result.is_this_number_added_by_me ? "Delete Entry" : "Removal Request"}
                                      </div>
                                      <div className="text-xs text-orange-700 truncate">
                                        {result.hasPendingDeactivationRequest
                                          ? "Delete request is pending at admin side for this number"
                                          : result.is_this_number_added_by_me
                                          ? "Remove this number from Internal DNC registry."
                                          : "Request removal from Internal DNC registry."}
                                      </div>
                                    </div>
                                    {result.hasPendingDeactivationRequest ? (
                                      <Button
                                        size="sm"
                                        disabled
                                        className="h-8 px-3 gap-2 bg-gray-400 text-gray-700 cursor-not-allowed shadow-sm"
                                      >
                                        <AlertCircle className="h-3 w-3" />
                                        Pending
                                      </Button>
                                    ) : (
                                      <Button
                                        onClick={() =>
                                          result.is_this_number_added_by_me
                                            ? handleDelete(result.phone_number, result.entry, result.hasPendingDeactivationRequest)
                                            : handleRemovalRequest(result.phone_number, result.entry)
                                        }
                                        size="sm"
                                        className={`h-8 px-3 gap-2 ${
                                          result.is_this_number_added_by_me
                                            ? "bg-red-600 hover:bg-red-700"
                                            : "bg-orange-600 hover:bg-orange-700"
                                        } text-white shadow-sm`}
                                      >
                                        <X className="h-3 w-3" />
                                        {result.is_this_number_added_by_me ? "Delete" : "Request Removal"}
                                      </Button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* Empty State for Filtered Results */
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12">
                  <div className="text-center">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <XCircle className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No Results Found
                    </h3>
                    <p className="text-gray-600 mb-4">
                      No numbers match the current filter:{" "}
                      <span className="font-medium">{filterStatus}</span>
                    </p>
                    <Button
                      onClick={() => setFilterStatus("all")}
                      variant="outline"
                      className="gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Show All Results
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Important Reminder Dialog */}
          {showReminder && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-2xl w-full p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[#BA2C2C]/20 to-[#1F56A3]/20">
                    <AlertCircle className="h-6 w-6 text-[#BA2C2C]" />
                  </div>
                  <h2 className="text-xl font-semibold text-[#BA2C2C]">
                    Important Reminder
                  </h2>
                </div>

                <div className="bg-gradient-to-r from-[#BA2C2C]/10 to-transparent border border-[#BA2C2C]/30 rounded-lg p-4 mb-4">
                  <p className="font-semibold mb-2 text-[#192B42]">
                    Before viewing results, please remember:
                  </p>
                  <ul className="space-y-2 text-sm text-[#7A7B7B]">
                    <li className="flex items-start gap-2">
                      <span className="text-[#BA2C2C] font-semibold mt-0.5">
                        •
                      </span>
                      <span>
                        You MUST also check the{" "}
                        <strong>National Do Not Call Registry</strong> at{" "}
                        <a
                          href="https://www.donotcall.gov"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1F56A3] underline hover:text-[#1F56A3]/80"
                        >
                          donotcall.gov
                        </a>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 font-semibold mt-0.5">
                        •
                      </span>
                      <span>
                        This tool only searches the Internal DNC (IDNC) database
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 font-semibold mt-0.5">
                        •
                      </span>
                      <span>
                        You are personally liable for any TCPA violations
                        resulting from calls to numbers on the National DNC
                        Registry
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#BA2C2C] font-semibold mt-0.5">
                        •
                      </span>
                      <span>
                        This tool only searches the Internal DNC (IDNC) database
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#BA2C2C] font-semibold mt-0.5">
                        •
                      </span>
                      <span>
                        Always verify you have proper consent before making
                        marketing calls
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowReminder(false)}
                    variant="outline"
                    className="flex-1 border-[#7A7B7B]/30 hover:bg-[#7A7B7B]/10"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      setShowReminder(false);
                      setAcknowledged(true);
                      // If there are parsed numbers, proceed with bulk verification
                      if (parsedNumbers.length > 0) {
                        handleBulkVerify();
                      }
                    }}
                    className="flex-1 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/80 hover:to-[#192B42]/80 text-white"
                  >
                    I Understand, Continue
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </AgentLayout>

      {/* Bulk Upload Right Drawer - Outside AgentLayout */}
      {showBulkUpload && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleCancelBulkUpload}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-white shadow-2xl z-50 overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold">Bulk Verify Numbers</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Upload a CSV file with phone numbers to verify
                  </p>
                </div>
                <button
                  onClick={handleCancelBulkUpload}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* CSV Format Info */}
              {parsedNumbers.length === 0 && (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          CSV Format:
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          phone_number
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          Example: (555) 123-4567
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={downloadSample}
                      variant="outline"
                      size="sm"
                      className="mt-2 w-full gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download sample
                    </Button>
                  </div>

                  {/* File Upload Area */}
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                      ? "border-primary bg-primary/5"
                      : "border-gray-300"
                      }`}
                  >
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-sm font-medium mb-2">
                      Drag and drop CSV file here
                    </p>
                    <p className="text-xs text-gray-500 mb-4">or</p>
                    <label className="cursor-pointer">
                      <span className="inline-flex items-center gap-2 px-2 py-1 bg-primary text-white rounded-lg hover:opacity-90">
                        <Upload className="h-4 w-4" />
                        Select CSV File
                      </span>
                      <input
                        type="file"
                        accept=".csv"
                        onChange={(e) =>
                          e.target.files && handleFileSelect(e.target.files[0])
                        }
                        className="hidden"
                      />
                    </label>
                  </div>
                </>
              )}

              {/* Parsed Numbers Preview */}
              {parsedNumbers.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">
                      Phone Numbers ({parsedNumbers.length})
                    </h3>
                    <Button
                      onClick={handleCancelBulkUpload}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>

                  {/* Numbers List */}
                  <div className="max-h-[400px] overflow-y-auto space-y-2">
                    {parsedNumbers.map((number, index) => (
                      <div
                        key={index}
                        className="p-2 bg-gray-50 rounded-lg border flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span className="font-mono text-xs">{number}</span>
                          <span className="text-xs text-gray-500">
                            #{index + 1}
                          </span>
                        </div>
                        <button
                          onClick={() => removeNumber(index)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Verify Button */}
                  <Button
                    onClick={handleBulkVerify}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin">⏳</span>
                        Verifying...
                      </span>
                    ) : (
                      `Verify ${parsedNumbers.length} ${parsedNumbers.length === 1 ? "Number" : "Numbers"
                      }`
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Confirmation Modal */}
      {showConfirmationModal && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={handleCancelConfirmation}
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Verification Confirmation
                    </h2>
                    <p className="text-sm text-gray-600">
                      {confirmationType === "bulk" ? "Bulk" : "Individual"}{" "}
                      Verification
                    </p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Numbers Summary */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertCircle className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-blue-900">
                      Ready to Verify
                    </span>
                  </div>
                  <p className="text-sm text-blue-800">
                    {pendingVerification?.numbers?.length || 0} phone number(s)
                    will be verified
                  </p>
                </div>

                {/* Terms and Conditions */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="confirmationTerms"
                      checked={confirmationTerms}
                      onChange={(e) => setConfirmationTerms(e.target.checked)}
                      className="mt-1 w-5 h-5 text-amber-600 border-amber-300 rounded focus:ring-amber-500 focus:ring-2 cursor-pointer"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor="confirmationTerms"
                        className="block text-sm font-semibold text-amber-900 cursor-pointer"
                      >
                        Verification Terms & Conditions
                      </label>
                      <div className="text-sm text-amber-800 mt-2 space-y-2">
                        <p>
                          I understand that phone number verification is for
                          reference purposes only and should not be considered
                          as legal advice.
                        </p>
                        <p>
                          I acknowledge that DNC registry information may change
                          frequently and I should verify the current status
                          before making any calls.
                        </p>
                        <p>
                          I confirm that I have the proper authorization to
                          verify these phone numbers and will use the results in
                          compliance with all applicable laws and regulations.
                        </p>
                      </div>
                      <p className="text-xs text-amber-700 mt-3 font-medium">
                        By checking this box, you confirm that you understand
                        and agree to these terms.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                <div className="flex gap-3">
                  <Button
                    onClick={handleCancelConfirmation}
                    variant="ghost"
                    className="flex-1 px-4 py-2.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all duration-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleConfirmVerification}
                    disabled={!confirmationTerms || isVerifying}
                    className="flex-1 gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2.5 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isVerifying ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Confirm Verification
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add to IDNC Modal */}
      {showAddToIdnc && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={handleCloseAddToIdnc}
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                      <Plus className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">
                        Add to Internal DNC
                      </h2>
                      <p className="text-sm text-gray-600">
                        Add {selectedNumber} to Internal DNC registry
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseAddToIdnc}
                    className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleAddToIdncSubmit({
                    consumer_first_name: formData.get(
                      "consumer_first_name"
                    ) as string,
                    consumer_last_name: formData.get(
                      "consumer_last_name"
                    ) as string,
                    phone_1: selectedNumber,
                    phone_2: formData.get("phone_2") as string,
                    address: formData.get("address") as string,
                    remarks: formData.get("remarks") as string,
                    status: "active",
                  });
                }}
                className="p-6 space-y-5"
              >
                {/* First Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                      <User className="w-3 h-3 text-blue-600" />
                    </div>
                    First Name <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="consumer_first_name"
                      required
                      className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400"
                      placeholder="Enter first name"
                      onChange={(e) => {
                        // Only allow letters and spaces
                        e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                      }}
                    />
                    <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                      <User className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                      <User className="w-3 h-3 text-blue-600" />
                    </div>
                    Last Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="consumer_last_name"
                      className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400"
                      placeholder="Enter last name"
                      onChange={(e) => {
                        // Only allow letters and spaces
                        e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                      }}
                    />
                    <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                      <User className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>

                {/* Phone Number (Read-only) */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-green-50 flex items-center justify-center">
                      <Phone className="w-3 h-3 text-green-600" />
                    </div>
                    Phone Number <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={selectedNumber}
                      disabled
                      className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 cursor-not-allowed font-mono text-sm"
                      readOnly
                    />
                    <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
                      <Phone className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>

                {/* Phone 2 */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                      <Phone className="w-3 h-3 text-blue-600" />
                    </div>
                    Alternate Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      name="phone_2"
                      className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400"
                      placeholder="Enter alternate phone number"
                    />
                    <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                      <Phone className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-purple-50 flex items-center justify-center">
                      <MapPin className="w-3 h-3 text-purple-600" />
                    </div>
                    Address
                  </label>
                  <div className="relative">
                    <textarea
                      name="address"
                      rows={3}
                      maxLength={250}
                      className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400 resize-none"
                      placeholder="Enter address (optional)"
                      onChange={(e) => {
                        // Allow letters, numbers, spaces, and common address characters
                        e.target.value = e.target.value.replace(/[^a-zA-Z0-9\s,#.-]/g, '');
                      }}
                    />
                    <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                      <MapPin className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>

                {/* Remarks */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-orange-50 flex items-center justify-center">
                      <MessageSquare className="w-3 h-3 text-orange-600" />
                    </div>
                    Remarks <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <textarea
                      name="remarks"
                      required
                      rows={2}
                      maxLength={200}
                      className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400 resize-none"
                      placeholder="Customer requested to be added to DNC list"
                      defaultValue="Customer requested to be added to DNC list"
                      onChange={(e) => {
                        // Allow letters, numbers, spaces, and common punctuation
                        e.target.value = e.target.value.replace(/[^a-zA-Z0-9\s.,!?'-]/g, '');
                      }}
                    />
                    <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                      <MessageSquare className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-8 border-t border-gray-100">
                  <Button
                    type="button"
                    onClick={handleCloseAddToIdnc}
                    variant="ghost"
                    className="flex-1 px-6 py-3.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg font-medium transition-all duration-200 border border-gray-200 hover:border-gray-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Add to IDNC
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Removal Request Form */}
      {selectedEntryForRemoval && (
        <RemovalRequestForm
          phoneNumber={selectedEntryForRemoval.phone_number || selectedNumber}
          entry={selectedEntryForRemoval}
          currentUser={{
            id: authService.getCurrentUser()?.id || "unknown",
            name: `${authService.getCurrentUser()?.first_name || ""} ${authService.getCurrentUser()?.last_name || ""}`.trim() || "Current Agent",
            email: authService.getCurrentUser()?.email || "agent@example.com",
          }}
          isOpen={removalRequestOpen}
          onClose={() => {
            setRemovalRequestOpen(false);
            setSelectedEntryForRemoval(null);
          }}
          onSubmit={handleRemovalRequestSubmit}
          loading={submittingRemovalRequest}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && pendingDelete && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={cancelDelete}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Confirm Delete
                  </h3>
                  <p className="text-sm text-gray-500">
                    Are you sure you want to remove this entry?
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span className="font-mono font-medium text-gray-900">
                    {pendingDelete.phoneNumber}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={cancelDelete}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                  disabled={loading}
                >
                  {loading ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(VerifyPage);
