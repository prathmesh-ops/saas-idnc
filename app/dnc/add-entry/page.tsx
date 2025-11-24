"use client";

import { useState } from "react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../BrandingContext";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { UserSidebar } from "@/components/user-sidebar";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";

interface EntryForm {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
  status: string;
}

export default function AddEntryPage() {
  const { tenant } = useTenant();
  const { branding } = useBranding();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const [entries, setEntries] = useState<EntryForm[]>([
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
    newEntries[index][field] = value;
    setEntries(newEntries);
  };

  const validateName = (name: string): boolean => {
    // Name should contain only letters, spaces, hyphens, and apostrophes
    // Minimum 2 characters, maximum 50 characters
    const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]{1,49}$/;
    return nameRegex.test(name.trim());
  };

  const validatePhone = (phone: string): boolean => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');
    // Phone should be 10-15 digits (supports international formats)
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  };

  const formatPhoneNumber = (value: string): string => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, '');
    
    // Limit to 10 digits
    const limitedDigits = digitsOnly.slice(0, 10);
    
    // Format as XXX-XXX-XXXX
    if (limitedDigits.length <= 3) {
      return limitedDigits;
    } else if (limitedDigits.length <= 6) {
      return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3)}`;
    } else {
      return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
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

    try {
      // Validate required fields for each entry
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        
        // First Name validation
        if (!entry.consumer_first_name.trim()) {
          throw new Error(`Entry ${i + 1}: First Name is required`);
        }
        if (!validateName(entry.consumer_first_name)) {
          throw new Error(`Entry ${i + 1}: First Name must be 2-50 characters and contain only letters, spaces, hyphens, or apostrophes`);
        }

        // Last Name validation
        if (!entry.consumer_last_name.trim()) {
          throw new Error(`Entry ${i + 1}: Last Name is required`);
        }
        if (!validateName(entry.consumer_last_name)) {
          throw new Error(`Entry ${i + 1}: Last Name must be 2-50 characters and contain only letters, spaces, hyphens, or apostrophes`);
        }

        // Phone 1 validation
        if (!entry.phone_1.trim()) {
          throw new Error(`Entry ${i + 1}: Phone Number 1 is required`);
        }
        if (!validatePhone(entry.phone_1)) {
          throw new Error(`Entry ${i + 1}: Phone Number 1 must be a valid phone number (10-15 digits)`);
        }

        // Phone 2 validation (optional but must be valid if provided)
        if (entry.phone_2 && entry.phone_2.trim() && !validatePhone(entry.phone_2)) {
          throw new Error(`Entry ${i + 1}: Phone Number 2 must be a valid phone number (10-15 digits)`);
        }
      }

      // Submit all entries
      const response = await api.post("/dnc/entries", entries?.[0]);

      if (response.success) {
        toast.success(
          `Successfully added ${entries.length} ${
            entries.length === 1 ? "entry" : "entries"
          } to DNC list`
        );
        setSuccess(true);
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

    // Parse CSV file
    try {
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());
      const headers = lines[0].toLowerCase().split(",");

      const parsed: EntryForm[] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",");
        const entry: EntryForm = {
          consumer_first_name: "",
          consumer_last_name: "",
          phone_1: "",
          phone_2: "",
          address: "",
          remarks: "Customer requested to be added to DNC list",
          status: "active",
        };

        headers.forEach((header, index) => {
          const value = values[index]?.trim().replace(/^"|"$/g, "");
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

        if (entry.phone_1) {
          parsed.push(entry);
        }
      }

      setParsedEntries(parsed);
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
      <DashboardLayout
        title={`Add to ${branding?.organizationName || "West USA"} IDNC`}
        subtitle="Register phone numbers to the Internal Do Not Call registry"
        sidebar={
          <UserSidebar activeView={activeView} onViewChange={setActiveView} />
        }
      >
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header Section with Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-primary/5 via-primary/3 to-transparent rounded-2xl p-6 border border-primary/10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-primary to-primary/80 rounded-2xl shadow-lg">
                <Plus className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Add New Entries
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Register phone numbers to your Internal DNC list
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowBulkUpload(true)}
              variant="outline"
              className="gap-2 hover:shadow-md hover:scale-105 transition-all duration-200 border-primary/30 hover:border-primary"
            >
              <Upload className="h-4 w-4" />
              Bulk Upload
            </Button>
          </div>

          {/* Success Message with Animation */}
          {success && (
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl p-5 animate-in slide-in-from-top duration-300 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-xl animate-bounce">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-emerald-900">
                    Success! Entries Added
                  </h3>
                  <p className="text-sm text-emerald-700 mt-0.5">
                    The phone numbers have been successfully added to the
                    internal DNC registry.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message with Animation */}
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-2xl p-5 animate-in slide-in-from-top duration-300 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-xl animate-pulse">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-red-900">Error Occurred</h3>
                  <p className="text-sm text-red-700 mt-0.5">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Form with Enhanced UI */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {entries.map((entry, index) => (
              <div
                key={index}
                className="group relative bg-gradient-to-br from-card to-card/50 border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 animate-in fade-in-50 slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Decorative gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />

                {/* Remove Button */}
                {entries.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEntry(index)}
                    className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 z-10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}

                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="p-2.5 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">
                    Entry {index + 1}
                  </h3>
                </div>

                {/* Consumer Name with Icons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 relative z-10">
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <User className="h-4 w-4 text-primary" />
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={entry.consumer_first_name}
                      onChange={(e) =>
                        updateEntry(
                          index,
                          "consumer_first_name",
                          e.target.value
                        )
                      }
                      placeholder="John"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md"
                      required
                    />
                  </div>
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <User className="h-4 w-4 text-primary" />
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={entry.consumer_last_name}
                      onChange={(e) =>
                        updateEntry(index, "consumer_last_name", e.target.value)
                      }
                      placeholder="Doe"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md"
                      required
                    />
                  </div>
                </div>

                {/* Phone Numbers with Icons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 relative z-10">
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <Phone className="h-4 w-4 text-primary" />
                      Phone Number 1 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={entry.phone_1}
                      onChange={(e) =>
                        handlePhoneChange(index, "phone_1", e.target.value)
                      }
                      placeholder="555-123-4567"
                      maxLength={12}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md font-mono"
                      required
                    />
                  </div>
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      Phone Number 2
                    </label>
                    <input
                      type="tel"
                      value={entry.phone_2}
                      onChange={(e) =>
                        handlePhoneChange(index, "phone_2", e.target.value)
                      }
                      placeholder="555-987-6543"
                      maxLength={12}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md font-mono"
                    />
                  </div>
                </div>

                {/* Address Field */}
                <div className="mb-4 relative z-10">
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Address (Optional)
                    </label>
                    <textarea
                      value={entry.address || ""}
                      onChange={(e) =>
                        updateEntry(index, "address", e.target.value)
                      }
                      placeholder="123 Main St, City, State, ZIP"
                      rows={2}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md resize-none"
                    />
                  </div>
                </div>

                {/* Remarks Field */}
                <div className="mb-4 relative z-10">
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                      </svg>
                      Remarks (Optional)
                    </label>
                    <textarea
                      value={entry.remarks || ""}
                      onChange={(e) =>
                        updateEntry(index, "remarks", e.target.value)
                      }
                      placeholder="Customer requested to be added to DNC list"
                      rows={2}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 group-hover/input:shadow-md resize-none"
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* Add Another Entry Button with Animation */}
            <Button
              type="button"
              onClick={addEntry}
              variant="outline"
              className="w-full gap-2 group hover:shadow-lg hover:scale-[1.02] transition-all duration-300 border-2 border-dashed hover:border-solid hover:border-primary py-6"
            >
              <div className="p-1.5 bg-primary/10 rounded-lg group-hover:bg-primary group-hover:scale-110 transition-all duration-200">
                <Plus className="h-5 w-5 text-primary group-hover:text-white" />
              </div>
              <span className="font-semibold">Add Another Entry</span>
            </Button>

            {/* Submit Button with Gradient */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full py-6 text-lg font-bold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <LoadingSpinner size="sm" />
                  Processing Entries...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Submit All Entries
                </span>
              )}
            </Button>

            {/* Disclaimer with Icon */}
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-900 dark:text-amber-200">
                  <span className="font-semibold">Important:</span> By
                  submitting, you confirm these numbers should not be contacted
                  by {branding?.organizationName || "West USA"} and will be
                  added to the Internal DNC registry.
                </p>
              </div>
            </div>
          </form>
        </div>
      </DashboardLayout>

      {/* Bulk Upload Right Drawer - Outside DashboardLayout */}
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
                  <h2 className="text-xl font-bold">Bulk Upload Contacts</h2>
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
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      dragActive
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
                    style={{ backgroundColor: branding?.primaryColor }}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin">⏳</span>
                        Uploading...
                      </span>
                    ) : (
                      `Upload ${parsedEntries.length} ${
                        parsedEntries.length === 1 ? "Entry" : "Entries"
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
                <h2 className="text-xl font-bold">Bulk Upload Results</h2>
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
                  <div className="text-2xl font-bold text-gray-900">
                    {uploadResults.totalProcessed}
                  </div>
                  <div className="text-xs text-gray-600">Total Processed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {uploadResults.successCount}
                  </div>
                  <div className="text-xs text-gray-600">Success</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {uploadResults.duplicateCount}
                  </div>
                  <div className="text-xs text-gray-600">Duplicates</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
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
                style={{ backgroundColor: branding?.primaryColor }}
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
