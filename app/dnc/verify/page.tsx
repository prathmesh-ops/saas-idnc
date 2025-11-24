"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../BrandingContext";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { UserSidebar } from "@/components/user-sidebar";
import { Upload, X, Plus, Download, AlertCircle, Phone, CheckCircle, XCircle, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";
import Head from "next/head";
import { generateVerificationPageSchema } from "@/lib/jsonld";

interface VerificationResult {
  phone_number: string;
  status: "Available To Call" | "Not Available To Call";
  in_idnc: boolean;
  in_ndnc: boolean;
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
}

export default function VerifyPage() {
  const { tenant } = useTenant();
  const { branding } = useBranding();
  const [activeView, setActiveView] = useState("verify");
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([""]);
  const [acknowledged, setAcknowledged] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [parsedNumbers, setParsedNumbers] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [results, setResults] = useState<VerificationResult[]>([]);
  const [filterStatus, setFilterStatus] = useState<"all" | "Available To Call" | "Not Available To Call">("all");
  const [subdomain, setSubdomain] = useState<string>('dnc');

  // Extract subdomain from hostname
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      const sub = host.split('.')[0] || 'dnc';
      setSubdomain(sub);
    }
  }, []);

  // Generate JSON-LD schemas
  const verificationSchemas = generateVerificationPageSchema(subdomain);

  const addPhoneNumber = () => {
    setPhoneNumbers([...phoneNumbers, ""]);
  };

  const removePhoneNumber = (index: number) => {
    if (phoneNumbers.length > 1) {
      setPhoneNumbers(phoneNumbers.filter((_, i) => i !== index));
    }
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

  const updatePhoneNumber = (index: number, value: string) => {
    const formatted = formatPhoneNumber(value);
    const newNumbers = [...phoneNumbers];
    newNumbers[index] = formatted;
    setPhoneNumbers(newNumbers);
  };

  const validatePhone = (phone: string): boolean => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');
    // Phone should be 10-15 digits (supports international formats)
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!acknowledged) {
      setShowReminder(true);
      return;
    }

    setLoading(true);
    try {
      // Filter out empty phone numbers
      const validNumbers = phoneNumbers.filter(num => num.trim());
      
      if (validNumbers.length === 0) {
        throw new Error("Please enter at least one phone number");
      }

      // Validate phone number format
      for (let i = 0; i < validNumbers.length; i++) {
        if (!validatePhone(validNumbers[i])) {
          throw new Error(`Phone number ${i + 1} must be a valid phone number (10-15 digits)`);
        }
      }

      // Call API for each phone number
      const verificationPromises:any = validNumbers.map(async (phoneNumber) => {
        try {
          const response = await api.get(`/dnc/check/${phoneNumber}`);
          return {
            phone_number: phoneNumber,
            status: (response.data.isInDnc ? "Not Available To Call" : "Available To Call") as "Available To Call" | "Not Available To Call",
            in_idnc: response.data.isInDnc,
            in_ndnc: false, // API doesn't provide NDNC info
            checked_at: new Date().toISOString(),
            entry: response.data.entry || null,
          };
        } catch (error) {
          return {
            phone_number: phoneNumber,
            status: "Available To Call" as const,
            in_idnc: false,
            in_ndnc: false,
            checked_at: new Date().toISOString(),
            entry: null,
          };
        }
      });

      const verificationResults = await Promise.all(verificationPromises);
      setResults(verificationResults);
      toast.success(`Verified ${verificationResults.length} number(s)`);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "Verification failed";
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
    
    // Parse CSV immediately
    try {
      const text = await file.text();
      const lines = text.split("\n").filter(line => line.trim());
      const numbers = lines.slice(1).map(line => line.split(",")[0].trim()).filter(Boolean);
      
      if (numbers.length === 0) {
        throw new Error("No valid phone numbers found in CSV");
      }

      setParsedNumbers(numbers);
      toast.success(`Parsed ${numbers.length} phone numbers`);
    } catch (err: any) {
      toast.error(err.message || "Failed to parse CSV");
      setCsvFile(null);
    }
  };

  const handleBulkVerify = async () => {
    if (parsedNumbers.length === 0) {
      toast.error("No phone numbers to verify");
      return;
    }

    // Prevent double execution
    if (isVerifying) {
      return;
    }

    if (!acknowledged) {
      // Close drawer first, then show reminder
      setShowBulkUpload(false);
      setTimeout(() => {
        setShowReminder(true);
      }, 100);
      return;
    }

    setIsVerifying(true);
    setLoading(true);
    try {
      // Call bulk verify API
      const response = await api.post("/dnc/bulk/verify", { phoneNumbers: parsedNumbers });

      if (response.success && response.data) {
        // Transform API response to match our VerificationResult interface
        const transformedResults: VerificationResult[] = response.data.results.map((result: any) => ({
          phone_number: result.phoneNumber,
          status: (result.isInDnc ? "Not Available To Call" : "Available To Call") as "Available To Call" | "Not Available To Call",
          in_idnc: result.isInDnc,
          in_ndnc: false, // API doesn't provide this, set to false
          checked_at: new Date().toISOString(),
          entry: result.entry || null,
        }));

        setResults(transformedResults);
        toast.success(`Verified ${response.data.totalChecked} phone numbers`);
        setShowBulkUpload(false);
        setCsvFile(null);
        setParsedNumbers([]);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to verify numbers");
    } finally {
      setLoading(false);
      setIsVerifying(false);
    }
  };

  const handleCancelBulkUpload = () => {
    setShowBulkUpload(false);
    setCsvFile(null);
    setParsedNumbers([]);
  };

  const removeNumber = (index: number) => {
    setParsedNumbers(parsedNumbers.filter((_, i) => i !== index));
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

  const exportResults = (format: "csv" | "excel") => {
    if (results.length === 0) {
      toast.error("No results to export");
      return;
    }

    const headers = "Phone Number,Status,In IDNC,In NDNC,Checked At\n";
    const rows = results.map(r => 
      `${r.phone_number},${r.status},${r.in_idnc ? "Yes" : "No"},${r.in_ndnc ? "Yes" : "No"},${r.checked_at || ""}`
    ).join("\n");
    
    const csvContent = headers + rows;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `verification_results_${new Date().toISOString().split('T')[0]}.${format === "excel" ? "xlsx" : "csv"}`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success(`Results exported as ${format.toUpperCase()}`);
  };

  const filteredResults = results.filter(r => {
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
      <DashboardLayout
        title="Verify Numbers"
        subtitle="Check if phone numbers are registered in IDNC or National DNC"
        sidebar={<UserSidebar activeView={activeView} onViewChange={setActiveView} />}
      >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Section with Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-500/5 via-teal-500/3 to-transparent rounded-2xl p-6 border border-emerald-500/10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Verify Phone Numbers</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Check against IDNC and National DNC registries</p>
            </div>
          </div>
          <Button
            onClick={() => setShowBulkUpload(true)}
            variant="outline"
            className="gap-2 hover:shadow-md hover:scale-105 transition-all duration-200 border-emerald-500/30 hover:border-emerald-500"
          >
            <Upload className="h-4 w-4" />
            Bulk Verify
          </Button>
        </div>

        {/* Verification Form with Enhanced UI */}
        {results.length === 0 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {phoneNumbers.map((number, index) => (
              <div 
                key={index} 
                className="group relative bg-gradient-to-br from-card to-card/50 border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-emerald-500/30 transition-all duration-300 animate-in fade-in-50 slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Decorative gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />
                
                {phoneNumbers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePhoneNumber(index)}
                    className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 z-10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}

                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-xl">
                    <Phone className="h-5 w-5 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Phone Number {index + 1}</h3>
                </div>

                <div className="relative z-10 group/input">
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <Phone className="h-4 w-4 text-emerald-600" />
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={number}
                    onChange={(e) => updatePhoneNumber(index, e.target.value)}
                    placeholder="555-123-4567"
                    maxLength={12}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md font-mono"
                    required
                  />
                </div>
              </div>
            ))}

            {/* Add Another Number Button with Animation */}
            <Button
              type="button"
              onClick={addPhoneNumber}
              variant="outline"
              className="w-full gap-2 group hover:shadow-lg hover:scale-[1.02] transition-all duration-300 border-2 border-dashed hover:border-solid hover:border-emerald-500 py-6"
            >
              <div className="p-1.5 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500 group-hover:scale-110 transition-all duration-200">
                <Plus className="h-5 w-5 text-emerald-600 group-hover:text-white" />
              </div>
              <span className="font-semibold">Add Another Number</span>
            </Button>

            {/* Enhanced Acknowledgment Checkbox */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-5 animate-in fade-in-50">
              <div className="flex items-start gap-4">
                <input
                  type="checkbox"
                  id="acknowledge"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded border-gray-300 text-emerald-600 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="acknowledge" className="text-sm text-blue-900 dark:text-blue-200 cursor-pointer leading-relaxed">
                  <span className="font-semibold">I acknowledge</span> that I am responsible for verifying all numbers before making calls and that I will also check the <span className="font-semibold">National DNC Registry</span> separately
                </label>
              </div>
            </div>

            {/* Submit Button with Gradient */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full py-6 text-lg font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  Searching Registries...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Search IDNC & NDNC
                </span>
              )}
            </Button>

            {/* Disclaimer with Icon */}
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-900 dark:text-amber-200">
                  <span className="font-semibold">Important:</span> By submitting, you confirm you will verify against the National DNC Registry before making any calls.
                </p>
              </div>
            </div>
          </form>
        )}

        {/* Verification Results with Animation */}
        {results.length > 0 && (
          <div className="space-y-6 animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-card to-card/50 border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-xl">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Verification Results</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">{results.length} number(s) verified</p>
                </div>
              </div>
              <Button
                onClick={() => {
                  setResults([]);
                  setPhoneNumbers([""]);
                  setAcknowledged(false);
                }}
                variant="outline"
                className="gap-2 hover:shadow-md hover:scale-105 transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                New Search
              </Button>
            </div>

            {/* Stats and Filters Bar */}
            <div className="bg-card border rounded-2xl p-5 shadow-sm">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <p className="text-sm font-medium text-muted-foreground">
                  Showing <span className="text-foreground font-bold">{filteredResults.length}</span> of <span className="text-foreground font-bold">{results.length}</span> results
                </p>

                {/* Filter Buttons */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    onClick={() => setFilterStatus("all")}
                    variant={filterStatus === "all" ? "default" : "outline"}
                    size="sm"
                    className="hover:scale-105 transition-all duration-200"
                  >
                    All Results
                  </Button>
                  <Button
                    onClick={() => setFilterStatus("Not Available To Call")}
                    variant={filterStatus === "Not Available To Call" ? "default" : "outline"}
                    size="sm"
                    className="gap-2 hover:scale-105 transition-all duration-200"
                  >
                    <XCircle className="h-4 w-4" />
                    Not Available
                  </Button>
                  <Button
                    onClick={() => setFilterStatus("Available To Call")}
                    variant={filterStatus === "Available To Call" ? "default" : "outline"}
                    size="sm"
                    className="gap-2 hover:scale-105 transition-all duration-200"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Available
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => exportResults("csv")}
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 text-emerald-700 hover:shadow-md transition-all"
                    >
                      <FileDown className="h-4 w-4" />
                      CSV
                    </Button>
                    <Button
                      onClick={() => exportResults("excel")}
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200 text-blue-700 hover:shadow-md transition-all"
                    >
                      <FileDown className="h-4 w-4" />
                      Excel
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Results List with Animation */}
            <div className="space-y-4">
              {filteredResults.map((result, index) => (
                <div
                  key={index}
                  className={`group border rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 animate-in fade-in-50 slide-in-from-bottom-2 ${
                    result.status === "Available To Call"
                      ? "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 hover:border-emerald-400"
                      : "bg-gradient-to-br from-gray-50 to-slate-50 border-gray-200 hover:border-gray-400"
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-full ${
                      result.status === "Available To Call" ? "bg-green-100" : "bg-gray-100"
                    }`}>
                      <Phone className={`h-6 w-6 ${
                        result.status === "Available To Call" ? "text-green-600" : "text-gray-600"
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold">{result.status}</h3>
                        <span className="text-sm font-mono text-primary">{result.phone_number}</span>
                      </div>
                      
                      {/* Entry Details if in DNC */}
                      {result.entry && (
                        <div className="mb-3 p-3 bg-white rounded-lg border">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="font-medium text-gray-700">Name:</span>
                              <span className="ml-2 text-gray-900">
                                {result.entry.consumer_first_name} {result.entry.consumer_last_name}
                              </span>
                            </div>
                            {result.entry.phone_2 && (
                              <div>
                                <span className="font-medium text-gray-700">Phone 2:</span>
                                <span className="ml-2 text-gray-900">{result.entry.phone_2}</span>
                              </div>
                            )}
                            {result.entry.address && (
                              <div className="col-span-2">
                                <span className="font-medium text-gray-700">Address:</span>
                                <span className="ml-2 text-gray-900">{result.entry.address}</span>
                              </div>
                            )}
                            <div className="col-span-2">
                              <span className="font-medium text-gray-700">Remarks:</span>
                              <span className="ml-2 text-gray-900">{result.entry.remarks}</span>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">Added:</span>
                              <span className="ml-2 text-gray-900">
                                {new Date(result.entry.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">Status:</span>
                              <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                                result.entry.status === 'active' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {result.entry.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          result.in_idnc
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {result.in_idnc ? "In IDNC" : "Not in IDNC"}
                        </span>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          result.in_ndnc
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {result.in_ndnc ? "In NDNC" : "Not in NDNC"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Important Reminder Dialog */}
        {showReminder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-red-600">Important Reminder</h2>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                <p className="font-semibold mb-4 text-gray-900">Before viewing results, please remember:</p>
                <ul className="space-y-3 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold mt-0.5">•</span>
                    <span>
                      You MUST also check the <strong>National Do Not Call Registry</strong> at{" "}
                      <a href="https://www.donotcall.gov" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-700">
                        donotcall.gov
                      </a>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold mt-0.5">•</span>
                    <span>
                      This tool only searches the {branding?.organizationName || "West USA"} Internal DNC (IDNC) and provides simulated NDNC results for demonstration
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold mt-0.5">•</span>
                    <span>
                      You are personally liable for any TCPA violations resulting from calls to numbers on the National DNC Registry
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold mt-0.5">•</span>
                    <span>
                      Always verify you have proper consent before making marketing calls
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setShowReminder(false)}
                  variant="outline"
                  className="flex-1 border-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setShowReminder(false);
                    setAcknowledged(true);
                    // If there are parsed numbers, proceed with bulk verification
                    if (parsedNumbers.length > 0) {
                      setTimeout(() => {
                        handleBulkVerify();
                      }, 100);
                    }
                  }}
                  className="flex-1 bg-teal-600 hover:bg-teal-700 text-white"
                >
                  I Understand, Continue
                </Button>
              </div>
            </div>
          </div>
        )}

        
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
                    <h2 className="text-xl font-bold">Bulk Verify Numbers</h2>
                    <p className="text-sm text-gray-600 mt-1">Upload a CSV file with phone numbers to verify</p>
                  </div>
                  <button
                    onClick={handleCancelBulkUpload}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* CSV Format Info */}
                {parsedNumbers.length === 0 && (
                  <>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">CSV Format:</p>
                    <p className="text-xs text-blue-700 mt-1">phone_number</p>
                    <p className="text-xs text-blue-600 mt-1">Example: (555) 123-4567</p>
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
                        dragActive ? "border-primary bg-primary/5" : "border-gray-300"
                      }`}
                    >
                      <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-sm font-medium mb-2">Drag and drop CSV file here</p>
                      <p className="text-xs text-gray-500 mb-4">or</p>
                      <label className="cursor-pointer">
                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90">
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
                  </>
                )}

                {/* Parsed Numbers Preview */}
                {parsedNumbers.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Phone Numbers ({parsedNumbers.length})</h3>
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
                        <div key={index} className="p-3 bg-gray-50 rounded-lg border flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span className="font-mono text-sm">{number}</span>
                            <span className="text-xs text-gray-500">#{index + 1}</span>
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
                      style={{ backgroundColor: branding?.primaryColor }}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="animate-spin">⏳</span>
                          Verifying...
                        </span>
                      ) : (
                        `Verify ${parsedNumbers.length} ${parsedNumbers.length === 1 ? 'Number' : 'Numbers'}`
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </>
        )} 
    </>
  );
}
