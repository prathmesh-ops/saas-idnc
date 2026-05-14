"use client";

import { useState, useEffect, useRef, memo } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Upload,
  X,
  Plus,
  Download,
  AlertCircle,
  CheckCircle,
  XCircle,
  User,
  Phone,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";
import { usePermissions } from "@/contexts/PermissionContext";
import { useComplianceGuard } from "@/hooks/useComplianceGuard";

interface EntryForm {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
  status: string;
}

function AddEntryPage() {
  const [mounted, setMounted] = useState(false);

  // Defer useSearchParams usage to avoid SSR context issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Enforce compliance check - redirect if pending compliances
  useComplianceGuard();

  const searchParams = useSearchParams();
  const router = useRouter();
  const { hasPermission, loading: permissionsLoading } = usePermissions();

  const canCreateEntry = hasPermission("dnc_entries", "create");
  const canBulkImport = hasPermission("dnc_entries", "bulk_import");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [federalDncResults, setFederalDncResults] = useState<Array<{
    phone: string;
    inFederalDnc: boolean;
    inInternalDnc: boolean;
    internalDncEntry: any;
    federalDncInfo: any;
    error?: boolean;
  }>>([]);
  const [activeView, setActiveView] = useState("add");
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [parsedEntries, setParsedEntries] = useState<EntryForm[]>([]);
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
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const [entries, setEntries] = useState<EntryForm[]>([
    {
      consumer_first_name: "",
      consumer_last_name: "",
      phone_1: "",
      phone_2: "",
      address: "",
      remarks: "Customer requested to be added to IDNC list",
      status: "active",
    },
  ]);

  const [fieldErrors, setFieldErrors] = useState<{
    [key: string]: {
      consumer_first_name?: string;
      consumer_last_name?: string;
      phone_1?: string;
      phone_2?: string;
      address?: string;
      remarks?: string;
    };
  }>({});

  // Create refs for all input fields
  const fieldRefs = useRef<{
    [key: string]: {
      consumer_first_name?: HTMLInputElement | null;
      consumer_last_name?: HTMLInputElement | null;
      phone_1?: HTMLInputElement | null;
      phone_2?: HTMLInputElement | null;
      address?: HTMLTextAreaElement | null;
      remarks?: HTMLTextAreaElement | null;
    };
  }>({});

  // Don't render until mounted to avoid SSR issues
  if (!mounted) {
    return null;
  }

  // Validate name (letters and spaces only)
  // const validateName = (name: string): boolean => {
  //   return /^[a-zA-Z\s]+$/.test(name.trim()) && name.trim().length >= 2;
  // };

  // Validate phone number (extract last 10 digits from full numbers)
  const validatePhoneNumber = (phone: string): boolean => {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10; // Accept numbers with 10 or more digits
  };

  // Check for duplicate phone numbers
  const checkDuplicatePhone = (phone: string, existingEntries: EntryForm[]): boolean => {
    return existingEntries.some(entry => entry.phone_1 === phone);
  };

  // Check for bulk mode parameter and open bulk upload sidebar
  useEffect(() => {
    // Defer permission check to allow initial paint
    const checkTimeout = setTimeout(() => {
      const mode = searchParams.get("mode");
      const isBulkMode = mode === "bulk";

      if (isBulkMode) {
        if (!canBulkImport) {
          router.replace("/dnc/agent/no-access");
          return;
        }

        setActiveView("bulk");
        setShowBulkUpload(true);
        return;
      }

      if (!canCreateEntry) {
        router.replace("/dnc/agent/no-access");
      }
    }, 100); // Small delay to allow initial paint

    return () => clearTimeout(checkTimeout);
  }, [canBulkImport, canCreateEntry, router, searchParams]);

  const addEntry = () => {
    setEntries([
      ...entries,
      {
        consumer_first_name: "",
        consumer_last_name: "",
        phone_1: "",
        phone_2: "",
        address: "",
        remarks: "Customer requested to be added to DNC list",
        status: "active",
      },
    ]);

    // Auto scroll to top after adding new entry
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }, 100);
  };

  const removeEntry = (index: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter((_, i) => i !== index));
    }
  };

  const updateEntry = (
    index: number,
    field: keyof EntryForm,
    value: string
  ) => {
    const newEntries = [...entries];

    // Apply validation and formatting based on field
    if (field === 'consumer_first_name' || field === 'consumer_last_name') {
      // Only allow letters and spaces, no hyphens or apostrophes
      const cleanedValue = value.replace(/[^a-zA-Z\s]/g, '');
      newEntries[index][field] = cleanedValue;
    } else if (field === 'phone_1' || field === 'phone_2') {
      // Format phone number as XXX-XXX-XXXX
      const formattedValue = formatPhoneNumber(value);
      newEntries[index][field] = formattedValue;
    } else if (field === 'address') {
      // Limit address to 250 characters
      newEntries[index][field] = value.slice(0, 250);
    } else if (field === 'remarks') {
      // Limit remarks to 200 characters
      newEntries[index][field] = value.slice(0, 200);
    } else {
      newEntries[index][field] = value;
    }

    // Clear field error when user starts typing
    if (fieldErrors[index] && fieldErrors[index][field as keyof typeof fieldErrors[typeof index]]) {
      const newFieldErrors = { ...fieldErrors };
      delete newFieldErrors[index][field as keyof typeof fieldErrors[typeof index]];
      setFieldErrors(newFieldErrors);
    }

    setEntries(newEntries);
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
    if (!/^[a-zA-Z\s]+$/.test(cleanName)) {
      return { valid: false, error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
    }

    return { valid: true };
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

  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, '');

    // Extract last 10 digits (for full numbers like +1-xxx-xxx-xxxx)
    const last10Digits = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;

    // Format as XXX-XXX-XXXX
    if (last10Digits.length <= 3) {
      return last10Digits;
    } else if (last10Digits.length <= 6) {
      return `${last10Digits.slice(0, 3)}-${last10Digits.slice(3)}`;
    } else {
      return `${last10Digits.slice(0, 3)}-${last10Digits.slice(3, 6)}-${last10Digits.slice(6)}`;
    }
  };

  const handlePhoneChange = (index: number, field: 'phone_1' | 'phone_2', value: string) => {
    const formatted = formatPhoneNumber(value);
    updateEntry(index, field, formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Clear previous field errors
    setFieldErrors({});

    // Validate all fields and collect errors
    const newFieldErrors: typeof fieldErrors = {};
    let hasErrors = false;

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const errors: any = {};

      // First Name validation
      if (!entry.consumer_first_name.trim()) {
        errors.consumer_first_name = "Enter Valid Name";
        hasErrors = true;
      } else if (!validateName(entry.consumer_first_name, "First name").valid) {
        errors.consumer_first_name = "Enter Valid Name";
        hasErrors = true;
      }

      // Last Name validation (optional but must be valid if provided)
      if (entry.consumer_last_name.trim() && !validateName(entry.consumer_last_name, "Last name").valid) {
        errors.consumer_last_name = "Enter Valid Name";
        hasErrors = true;
      }

      // Phone 1 validation
      if (!entry.phone_1.trim()) {
        errors.phone_1 = "Enter a valid 10-digit phone number.";
        hasErrors = true;
      } else if (!validateAndFormatPhone(entry.phone_1).valid) {
        errors.phone_1 = "Enter a valid 10-digit phone number.";
        hasErrors = true;
      }

      // Phone 2 validation (optional but must be valid if provided)
      if (entry.phone_2 && entry.phone_2.trim() && !validateAndFormatPhone(entry.phone_2).valid) {
        errors.phone_2 = "Enter a valid 10-digit phone number.";
        hasErrors = true;
      }

      // Address validation (optional, max 250 chars)
      if (entry.address && entry.address.length > 250) {
        errors.address = "Address should not exceed 250 characters.";
        hasErrors = true;
      }

      // Remarks validation (required, max 200 chars)
      if (!entry.remarks.trim()) {
        errors.remarks = "Remarks are required.";
        hasErrors = true;
      } else if (entry.remarks.length > 200) {
        errors.remarks = "Remarks should not exceed 200 characters.";
        hasErrors = true;
      }

      if (Object.keys(errors).length > 0) {
        newFieldErrors[i] = errors;
      }
    }

    if (hasErrors) {
      setFieldErrors(newFieldErrors);
      setLoading(false);

      // Auto-focus on the first field with an error
      const firstErrorEntryIndex = Object.keys(newFieldErrors)[0];
      const firstErrorField = Object.keys(newFieldErrors[firstErrorEntryIndex])[0];

      // Focus on the first error field
      const fieldRef = fieldRefs.current[firstErrorEntryIndex]?.[firstErrorField as keyof typeof fieldRefs.current[typeof firstErrorEntryIndex]];
      if (fieldRef) {
        fieldRef.focus();
        // Scroll the field into view smoothly
        fieldRef.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      return;
    }

    try {
      // Step 1: Check DNC status (both Federal and Internal)
      const federalDncChecks = await Promise.all(
        entries.map(async (entry) => {
          try {
            const response = await api.get(`/dnc/check/${entry.phone_1}`);
            return {
              phone: entry.phone_1,
              inFederalDnc: response.data.isInNationalDnc,
              inInternalDnc: response.data.isInInternalDnc,
              internalDncEntry: response.data.internalDncEntry,
              federalDncInfo: response.data.nationalDncInfo
            };
          } catch (error) {
            return {
              phone: entry.phone_1,
              inFederalDnc: false,
              inInternalDnc: false,
              internalDncEntry: null,
              federalDncInfo: null,
              error: true
            };
          }
        })
      );

      // Step 2: Submit entries one by one with progress tracking
      toast.info(`Processing ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}...`);

      let successCount = 0;
      let failedEntries: Array<{ index: number; entry: any; error: string }> = [];

      // Process each entry individually
      for (let i = 0; i < entries.length; i++) {
        try {
          const response = await api.post("/dnc/entries", entries[i]);

          if (response.success) {
            successCount++;
            // Update progress message
            if (i < entries.length - 1) {
              toast.info(`Processed ${i + 1}/${entries.length} entries...`);
            }
          } else {
            failedEntries.push({
              index: i + 1,
              entry: entries[i],
              error: response.message || "Unknown error"
            });
          }
        } catch (error: any) {
          failedEntries.push({
            index: i + 1,
            entry: entries[i],
            error: error.response?.data?.message || error.message || "Failed to add entry"
          });
        }
      }

      // Step 3: Handle results
      if (successCount > 0) {
        // Set comprehensive success data
        setFederalDncResults(federalDncChecks);
        setSuccess(true);

        // Enhanced success message
        const federalDncCount = federalDncChecks.filter(check => check.inFederalDnc).length;
        let message = `${successCount} ${successCount === 1 ? 'entry' : 'entries'} successfully added to Internal DNC`;

        if (federalDncCount > 0) {
          message += `. Warning: ${federalDncCount} number(s) already exist in Federal DNC.`;
        } else {
          message += ` and verified against Federal DNC.`;
        }

        toast.success(message);

        // Show failed entries if any
        if (failedEntries.length > 0) {
          failedEntries.forEach(failed => {
            toast.error(`Entry ${failed.index} (${failed.entry.phone_1}): ${failed.error}`);
          });
        }

        // Reset to single empty entry
        setEntries([
          {
            consumer_first_name: "",
            consumer_last_name: "",
            phone_1: "",
            phone_2: "",
            address: "",
            remarks: "Customer requested to be added to DNC list",
            status: "active",
          },
        ]);
      } else {
        // All entries failed
        const errorMessage = failedEntries.map(failed =>
          `Entry ${failed.index}: ${failed.error}`
        ).join('; ');
        setError(errorMessage);
        toast.error(`${errorMessage}`);
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Failed to add entries";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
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

      // Check for required headers (matching internal-dnc validation)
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

        // Validate first name (matching internal-dnc validation)
        const firstNameValidation = validateName(entry.consumer_first_name, "First name");
        if (!firstNameValidation.valid) {
          rowErrors.push(firstNameValidation.error!);
        }

        // Validate last name (optional field - only validate if provided)
        if (entry.consumer_last_name) {
          const lastNameValidation = validateName(entry.consumer_last_name, "Last name");
          if (!lastNameValidation.valid) {
            rowErrors.push(lastNameValidation.error!);
          }
        }

        // Validate phone 1 (matching internal-dnc validation)
        const phone1Validation = validateAndFormatPhone(entry.phone_1);
        if (!phone1Validation.valid) {
          rowErrors.push(phone1Validation.error!);
        } else {
          entry.phone_1 = phone1Validation.formatted;
        }

        // Validate phone 2 (optional, matching internal-dnc validation)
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
          //@ts-ignore
          parsed.push(entry);
        }
      }

      // Show validation results (matching internal-dnc validation)
      if (invalidEntries.length > 0) {
        const errorSummary = invalidEntries.slice(0, 5).map(
          entry => `Row ${entry.row}: ${entry.errors.join(', ')}`
        ).join('; ');

        toast.error(
          `Found ${invalidEntries.length} invalid entries. ${invalidEntries.length > 5 ? 'First 5 errors: ' : ''}${errorSummary}`
        );

        // Store entries for display
        setParsedEntries(parsed);
        setValidationErrors(invalidEntries.map(e => `Row ${e.row}: ${e.errors.join(', ')}`));
        return;
      }

      setParsedEntries(parsed);
      setValidationErrors([]);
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

    setLoading(true);
    try {
      const response = await api.post("/dnc/bulk/create", {
        entries: parsedEntries,
      });

      if (response.success && response.data) {
        setUploadResults(response.data);
        setShowBulkUpload(false);
        setShowResults(true);

        // Show summary toast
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
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to upload entries");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBulkUpload = () => {
    setShowBulkUpload(false);
    setCsvFile(null);
    setParsedEntries([]);
  };

  const downloadSample = () => {
    const csvContent =
      "consumer_first_name,consumer_last_name,phone_1,phone_2,address,remarks\nJohn,Doe,+12345678790,+10987654321,123 Main St New York NY,Customer requested DNC\nJane,Smith,+11122334455,,456 Oak Ave Los Angeles CA,Do not contact";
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
        title="Add Entry"
        subtitle="Register phone numbers to the Internal DNC"
        activeView="add"
      >
        <div className="space-y-3">

          {/* Header Section */}
          <div className="bg-gradient-to-r from-[#1F56A3]/10 to-[#192B42]/10 border border-[#1F56A3]/30 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-md">
                  <Plus className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">
                    Add IDNC Entry
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    Register new phone numbers to the Internal DNC registry
                  </p>
                </div>
              </div>

              {hasPermission("dnc_entries", "bulk_import") && <Button
                onClick={() => setShowBulkUpload(true)}
                className="gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
              >
                <Upload className="h-4 w-4" />
                Bulk Upload
              </Button>}
            </div>
          </div>

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-green-900 mb-3">
                    Entry Successfully Added
                  </h3>

                  {/* DNC Verification Status Summary */}
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg p-4 border border-green-200">
                      <h4 className="font-semibold text-gray-900 mb-3">DNC Verification Status</h4>
                      <div className="space-y-2">
                        {federalDncResults.map((result, index) => (
                          <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-medium text-gray-900">{result.phone}</span>
                              <div className="flex items-center gap-2">
                                {result.inInternalDnc ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm text-orange-600 font-medium">In Internal DNC</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-sm text-green-600 font-medium">Not in Internal DNC</span>
                                  </div>
                                )}
                                {result.inFederalDnc ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                    <span className="text-sm text-red-600 font-medium">In Federal DNC</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span className="text-sm text-green-600 font-medium">Not in Federal DNC</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Internal DNC Entry Details */}
                            {result.inInternalDnc && result.internalDncEntry && (
                              <div className="mt-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                                <h5 className="text-sm font-semibold text-orange-800 mb-2">Internal DNC Entry Details:</h5>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                                  <div>
                                    <span className="font-medium text-gray-600">Name:</span>
                                    <span className="ml-2 text-gray-900">
                                      {result.internalDncEntry.consumer_first_name} {result.internalDncEntry.consumer_last_name}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="font-medium text-gray-600">Status:</span>
                                    <span className="ml-2 text-gray-900 uppercase">{result.internalDncEntry.status.toUpperCase()}</span>
                                  </div>
                                  <div>
                                    <span className="font-medium text-gray-600">Created:</span>
                                    <span className="ml-2 text-gray-900">
                                      {new Date(result.internalDncEntry.created_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                  {result.internalDncEntry.address && (
                                    <div className="md:col-span-2">
                                      <span className="font-medium text-gray-600">Address:</span>
                                      <span className="ml-2 text-gray-900">{result.internalDncEntry.address}</span>
                                    </div>
                                  )}
                                  {result.internalDncEntry.remarks && (
                                    <div className="md:col-span-2">
                                      <span className="font-medium text-gray-600">Remarks:</span>
                                      <span className="ml-2 text-gray-900">{result.internalDncEntry.remarks}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                      <Button
                        onClick={() => {
                          setSuccess(false);
                          setFederalDncResults([]);
                        }}
                        variant="outline"
                        className="gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        Add Another Entry
                      </Button>
                      <Button
                        onClick={() => router.push('/dnc/agent/my-entries')}
                        variant="outline"
                        className="gap-2"
                      >
                        <User className="h-4 w-4" />
                        View My Entries
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className={`${error.includes('already present') || error.includes('already exists')
              ? 'bg-amber-50 border-amber-200'
              : 'bg-red-50 border-red-200'
              } border rounded-xl p-5 shadow-sm`}>
              <div className="flex items-start gap-4">
                <div className={`p-2.5 ${error.includes('already present') || error.includes('already exists')
                  ? 'bg-amber-100'
                  : 'bg-red-100'
                  } rounded-xl flex-shrink-0`}>
                  <AlertCircle className={`h-5 w-5 ${error.includes('already present') || error.includes('already exists')
                    ? 'text-amber-600'
                    : 'text-red-600'
                    }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-sm font-semibold ${error.includes('already present') || error.includes('already exists')
                    ? 'text-amber-900'
                    : 'text-red-900'
                    }`}>
                    {error.includes('already present') || error.includes('already exists')
                      ? 'Phone Number Already Registered'
                      : 'Error Occurred'
                    }
                  </h3>
                  <p className={`text-sm mt-2 ${error.includes('already present') || error.includes('already exists')
                    ? 'text-amber-800'
                    : 'text-red-700'
                    }`}>
                    {error}
                  </p>
                  {error.includes('already present') && (
                    <div className="mt-4 p-3 bg-amber-100/50 rounded-lg border border-amber-200">
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-amber-600 rounded-full mt-1.5 flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="text-xs text-amber-700 mb-3">
                            This phone number is already in the DNC registry. You can search for it in the verify page to view or update its details.
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                // Extract phone number from error message
                                const phoneMatch = error.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/);
                                const phoneNumber = phoneMatch ? phoneMatch[0].replace(/[-.\s]/g, '') : '';

                                // Navigate to verify page with the phone number
                                if (phoneNumber) {
                                  window.location.href = `/dnc/agent/verify?search=${phoneNumber}`;
                                } else {
                                  window.location.href = '/dnc/agent/verify';
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors duration-200"
                            >
                              <Phone className="w-3 h-3" />
                              Verify Number
                            </button>
                            <button
                              onClick={() => setError(null)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-800 text-xs font-medium rounded-lg transition-colors duration-200"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Form Section */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {entries.map((entry, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-xl p-8 shadow-md hover:shadow-lg transition-shadow duration-200"
              >
                {/* Entry Header */}
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-md">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        Entry {index + 1}
                      </h3>
                      <p className="text-sm text-gray-500 mt-0.5">Complete all required consumer details</p>
                    </div>
                  </div>
                  {entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEntry(index)}
                      className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-lg transition-all duration-200"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* First Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={(el) => {
                        if (!fieldRefs.current[index]) fieldRefs.current[index] = {};
                        fieldRefs.current[index].consumer_first_name = el;
                      }}
                      type="text"
                      value={entry.consumer_first_name}
                      onChange={(e) =>
                        updateEntry(index, "consumer_first_name", e.target.value)
                      }
                      placeholder="Enter first name"
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-base transition-all duration-200 ${fieldErrors[index]?.consumer_first_name
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    />
                    {fieldErrors[index]?.consumer_first_name && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {fieldErrors[index].consumer_first_name}
                      </p>
                    )}
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Last Name
                    </label>
                    <input
                      ref={(el) => {
                        if (!fieldRefs.current[index]) fieldRefs.current[index] = {};
                        fieldRefs.current[index].consumer_last_name = el;
                      }}
                      type="text"
                      value={entry.consumer_last_name}
                      onChange={(e) =>
                        updateEntry(index, "consumer_last_name", e.target.value)
                      }
                      placeholder="Enter last name"
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-base transition-all duration-200 ${fieldErrors[index]?.consumer_last_name
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    />
                    {fieldErrors[index]?.consumer_last_name && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {fieldErrors[index].consumer_last_name}
                      </p>
                    )}
                  </div>

                  {/* Phone Number 1 */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Phone Number 1 <span className="text-red-500">*</span>
                    </label>
                    <input
                      ref={(el) => {
                        if (!fieldRefs.current[index]) fieldRefs.current[index] = {};
                        fieldRefs.current[index].phone_1 = el;
                      }}
                      type="tel"
                      value={entry.phone_1}
                      onChange={(e) =>
                        handlePhoneChange(index, "phone_1", e.target.value)
                      }
                      placeholder="XXX-XXX-XXXX"
                      maxLength={12}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-base font-mono transition-all duration-200 ${fieldErrors[index]?.phone_1
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    />
                    {fieldErrors[index]?.phone_1 && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {fieldErrors[index].phone_1}
                      </p>
                    )}
                  </div>

                  {/* Phone Number 2 */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Phone Number 2
                    </label>
                    <input
                      ref={(el) => {
                        if (!fieldRefs.current[index]) fieldRefs.current[index] = {};
                        fieldRefs.current[index].phone_2 = el;
                      }}
                      type="tel"
                      value={entry.phone_2}
                      onChange={(e) =>
                        handlePhoneChange(index, "phone_2", e.target.value)
                      }
                      placeholder="XXX-XXX-XXXX"
                      maxLength={12}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-base font-mono transition-all duration-200 ${fieldErrors[index]?.phone_2
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    />
                    {fieldErrors[index]?.phone_2 && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {fieldErrors[index].phone_2}
                      </p>
                    )}
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Address
                    </label>
                    <textarea
                      ref={(el) => {
                        if (!fieldRefs.current[index]) fieldRefs.current[index] = {};
                        fieldRefs.current[index].address = el;
                      }}
                      value={entry.address || ""}
                      onChange={(e) =>
                        updateEntry(index, "address", e.target.value)
                      }
                      placeholder="Enter complete address"
                      rows={4}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-base transition-all duration-200 ${fieldErrors[index]?.address
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    />
                    {fieldErrors[index]?.address && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {fieldErrors[index].address}
                      </p>
                    )}
                  </div>

                  {/* Remarks */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Remarks <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      ref={(el) => {
                        if (!fieldRefs.current[index]) fieldRefs.current[index] = {};
                        fieldRefs.current[index].remarks = el;
                      }}
                      value={entry.remarks || ""}
                      onChange={(e) =>
                        updateEntry(index, "remarks", e.target.value)
                      }
                      placeholder="Add any additional notes or remarks"
                      rows={4}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-base transition-all duration-200 ${fieldErrors[index]?.remarks
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                    />
                    {fieldErrors[index]?.remarks && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" />
                        {fieldErrors[index].remarks}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Form Actions */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50/30 border border-gray-200 rounded-xl p-6 shadow-md">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    onClick={addEntry}
                    className="gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <Plus className="h-4 w-4" />
                    Add Another Entry
                  </Button>
                  <span className="text-sm font-medium text-gray-700">
                    {entries.length} {entries.length === 1 ? 'entry' : 'entries'} ready
                  </span>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    onClick={() => window.history.back()}
                    variant="ghost"
                    className="px-5 py-2.5 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-all duration-200 border border-gray-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        Submit {entries.length} {entries.length === 1 ? 'Entry' : 'Entries'}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </form>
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
                  <h2 className="text-xl font-semibold">Bulk Upload Contacts</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Upload a CSV file with contact information
                  </p>
                </div>
                <button
                  onClick={handleCancelBulkUpload}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-red-800 mb-2">
                        CSV Validation Errors ({validationErrors.length})
                      </h4>
                      <div className="max-h-40 overflow-y-auto">
                        {validationErrors.slice(0, 5).map((error, index) => (
                          <p key={index} className="text-sm text-red-700 mb-1">
                            {error}
                          </p>
                        ))}
                        {validationErrors.length > 5 && (
                          <p className="text-sm text-red-600 italic">
                            ... and {validationErrors.length - 5} more errors
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => setValidationErrors([])}
                        className="text-xs text-red-600 hover:text-red-800 mt-2 underline"
                      >
                        Clear errors
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* CSV Format Info */}
              {parsedEntries.length === 0 && (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          CSV Format:
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          consumer_first_name, consumer_last_name, phone_1,
                          phone_2, address
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={downloadSample}
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full gap-2"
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
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90">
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

              {/* Parsed Entries Preview */}
              {parsedEntries.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">
                      Parsed Entries ({parsedEntries.length})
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

                  {/* Entries List */}
                  <div className="max-h-[400px] overflow-y-auto space-y-2">
                    {parsedEntries.map((entry, index) => (
                      <div
                        key={index}
                        className="p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">
                              {entry.consumer_first_name}{" "}
                              {entry.consumer_last_name}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">
                              Phone 1: {entry.phone_1}
                            </p>
                            {entry.phone_2 && (
                              <p className="text-xs text-gray-600">
                                Phone 2: {entry.phone_2}
                              </p>
                            )}
                            {entry.address && (
                              <p className="text-xs text-gray-600">
                                Address: {entry.address}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Upload Button */}
                  <Button
                    onClick={handleBulkUpload}
                    disabled={loading}
                    className="w-full"
                    style={{ backgroundColor: "#000" }}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin">⏳</span>
                        Uploading...
                      </span>
                    ) : (
                      `Upload ${parsedEntries.length} ${parsedEntries.length === 1 ? "Entry" : "Entries"
                      }`
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Upload Results Dialog */}
      {showResults && uploadResults && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Bulk Upload Results</h2>
                <button
                  onClick={() => {
                    setShowResults(false);
                    setUploadResults(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="p-6 border-b bg-gray-50">
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-semibold text-gray-900">
                    {uploadResults.totalProcessed}
                  </div>
                  <div className="text-xs text-gray-600">Total Processed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-green-600">
                    {uploadResults.successCount}
                  </div>
                  <div className="text-xs text-gray-600">Success</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-yellow-600">
                    {uploadResults.duplicateCount}
                  </div>
                  <div className="text-xs text-gray-600">Duplicates</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-red-600">
                    {uploadResults.failedCount}
                  </div>
                  <div className="text-xs text-gray-600">Failed</div>
                </div>
              </div>
            </div>

            {/* Results Details */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Success Entries */}
                {uploadResults.successEntries.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5" />
                      Successfully Created (
                      {uploadResults.successEntries.length})
                    </h3>
                    <div className="space-y-2">
                      {uploadResults.successEntries.map(
                        (entry: any, index: number) => (
                          <div
                            key={index}
                            className="p-3 bg-green-50 border border-green-200 rounded-lg"
                          >
                            <p className="font-medium text-sm">
                              {entry.consumer_first_name}{" "}
                              {entry.consumer_last_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {entry.phone_1}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Duplicate Entries */}
                {uploadResults.duplicateEntries.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-yellow-700 mb-3 flex items-center gap-2">
                      <AlertCircle className="h-5 w-5" />
                      Duplicate Entries ({uploadResults.duplicateEntries.length}
                      )
                    </h3>
                    <div className="space-y-2">
                      {uploadResults.duplicateEntries.map(
                        (entry: any, index: number) => (
                          <div
                            key={index}
                            className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                          >
                            <p className="font-medium text-sm">
                              {entry.consumer_first_name}{" "}
                              {entry.consumer_last_name || ""}
                            </p>
                            <p className="text-xs text-gray-600">
                              {entry.phone_1}
                            </p>
                            <p className="text-xs text-yellow-700 mt-1">
                              {entry.reason}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Failed Entries */}
                {uploadResults.failedEntries.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-red-700 mb-3 flex items-center gap-2">
                      <XCircle className="h-5 w-5" />
                      Failed Entries ({uploadResults.failedEntries.length})
                    </h3>
                    <div className="space-y-2">
                      {uploadResults.failedEntries.map(
                        (entry: any, index: number) => (
                          <div
                            key={index}
                            className="p-3 bg-red-50 border border-red-200 rounded-lg"
                          >
                            <p className="font-medium text-sm">
                              {entry.consumer_first_name}{" "}
                              {entry.consumer_last_name || ""}
                            </p>
                            <p className="text-xs text-gray-600">
                              {entry.phone_1}
                            </p>
                            <p className="text-xs text-red-700 mt-1">
                              {entry.reason}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t bg-gray-50">
              <Button
                onClick={() => {
                  setShowResults(false);
                  setUploadResults(null);
                }}
                className="w-full"
                style={{ backgroundColor: "#124fc0ff373ff" }}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Memoize the component to prevent unnecessary re-renders
export default memo(AddEntryPage);
