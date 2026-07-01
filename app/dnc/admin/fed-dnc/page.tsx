//@ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import {
  Upload,
  X,
  FileText,
  Database,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Archive,
  HardDrive,
  TrendingUp,
  Users,
  Activity,
  RefreshCw,
  Download,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import { StatCard } from "@/components/admin/stat-card";
import api from "@/services/api";
import { toast } from "react-toastify";
import Head from "next/head";

interface FederalDncFile {
  fileId: string;
  fileName: string;
  totalRecords: number;
  status:
  | "pending"
  | "processing"
  | "active"
  | "archived"
  | "cold_storage"
  | "failed";
  isCurrent: boolean;
  uploadedBy: string;
  uploadedAt: string;
  processingDuration?: string;
  fileSizeMb?: number;
}

interface FederalDncCurrent {
  currentCollection: string | null;
  totalRecords: number;
  lastUpdated: string | null;
  fileDetails?: {
    fileId: string;
    fileName: string;
    uploadedBy: string;
    uploadedAt: string;
    processingDuration: string;
  };
  message?: string;
}

interface FederalDncStatistics {
  overview: {
    totalFilesUploaded: number;
    activeFiles: number;
    archivedFiles: number;
    coldStorageFiles: number;
    failedFiles: number;
    processingFiles: number;
  };
  currentCollection: {
    name: string;
    totalRecords: number;
    uploadedAt: string;
  } | null;
  storageEstimate: {
    mongodbMb: number;
    recordsInMemory: number;
  };
  recentUploads: Array<{
    fileId: string;
    fileName: string;
    uploadedAt: string;
    records: number;
    status: string;
  }>;
}

export default function FedDncPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "upload" | "files">(
    "overview"
  );
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentDnc, setCurrentDnc] = useState<FederalDncCurrent | null>(null);
  const [files, setFiles] = useState<FederalDncFile[]>([]);
  const [statistics, setStatistics] = useState<FederalDncStatistics | null>(
    null
  );
  const [selectedFileDetails, setSelectedFileDetails] =
    useState<FederalDncFile | null>(null);
  const [showFileDetails, setShowFileDetails] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch data on component mount and set up polling
  useEffect(() => {
    let isInitial = true;

    const loadData = async () => {
      if (isInitial) setLoading(true);
      await Promise.all([fetchCurrentDnc(), fetchFiles(), fetchStatistics()]);
      if (isInitial) {
        setLoading(false);
        isInitial = false;
      }
    };

    loadData();

    // Poll every 10 seconds to keep status updated
    const intervalId = setInterval(loadData, 10000);

    return () => clearInterval(intervalId);
  }, []);

  const fetchCurrentDnc = async () => {
    try {
      const response = await api.get("/national-dnc/current");
      if (response.success) {
        setCurrentDnc(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch current DNC:", error);
    }
  };

  const fetchFiles = async () => {
    try {
      const response = await api.get("/national-dnc/files?page=1&limit=10");
      if (response.success) {
        setFiles(response.data.files || []);
      }
    } catch (error) {
      console.error("Failed to fetch files:", error);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await api.get("/national-dnc/statistics");
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch statistics:", error);
      // If API fails, calculate statistics from files data
      if (files.length > 0) {
        const calculatedStats = {
          overview: {
            totalFilesUploaded: files.length,
            activeFiles: files.filter((f) => f.status === "active").length,
            archivedFiles: files.filter((f) => f.status === "archived").length,
            coldStorageFiles: files.filter((f) => f.status === "cold_storage")
              .length,
            failedFiles: files.filter((f) => f.status === "failed").length,
            processingFiles: files.filter((f) => f.status === "processing")
              .length,
          },
          currentCollection: currentDnc
            ? {
              name: currentDnc.fileName,
              totalRecords: currentDnc.totalRecords,
              uploadedAt: currentDnc.uploadedAt,
            }
            : null,
          storageEstimate: {
            mongodbMb: 0,
            recordsInMemory: currentDnc?.totalRecords || 0,
          },
          recentUploads: files.slice(0, 5).map((f) => ({
            fileId: f.fileId,
            fileName: f.fileName,
            status: f.status,
            uploadedAt: f.uploadedAt,
            isCurrent: f.isCurrent,
          })),
        };
        setStatistics(calculatedStats);
      }
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([fetchCurrentDnc(), fetchFiles(), fetchStatistics()]);
      toast.success("Data refreshed successfully");
    } catch (error) {
      toast.error("Failed to refresh data");
    } finally {
      setRefreshing(false);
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

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.name.endsWith(".txt")) {
      toast.error("Please upload a text file (.txt)");
      return;
    }

    // Validate file size (100MB limit)
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File size exceeds 100MB limit");
      return;
    }

    setSelectedFile(file);
  };

  // File validation function
  const validateFile = async (file: File): Promise<string[]> => {
    const errors: string[] = [];

    // Check file type (should be text file)
    const allowedTypes = ["text/plain", "text/csv", "application/csv"];
    if (
      !allowedTypes.includes(file.type) &&
      !file.name.match(/\.(txt|csv)$/i)
    ) {
      errors.push(
        "Invalid file type. Only text (.txt) and CSV (.csv) files are allowed."
      );
    }

    // Check file size (max 50MB)
    const maxSize = 1000 * 1024 * 1024; // 50MB in bytes
    if (file.size > maxSize) {
      errors.push("File too large. Maximum file size is 50MB.");
    }

    // Check file size (min 1KB)
    // const minSize = 1024; // 1KB in bytes
    // if (file.size < minSize) {
    //   errors.push("File too small. Minimum file size is 1KB.");
    // }

    // Validate file content (phone numbers)

    return errors;
  };

  // Generate and download sample file
  const downloadSampleFile = () => {
    // Sample phone numbers (10-digit US numbers)
    const samplePhoneNumbers = [
      "2125551234",
      "3125555678",
      "4155559012",
      "6465553456",
      "7185557890",
      "9175552345",
      "3475556789",
      "9295550123",
      "5165554567",
      "7325558901",
      "9085552345",
      "9735556789",
      "2015550123",
      "6095553456",
      "8565557890",
      "2155552345",
      "2675556789",
      "4845550123",
      "6105553456",
      "7245557890",
      "4125552345",
      "5705556789",
      "8145550123",
      "7175553456",
    ];

    // Create content with one phone number per line (TXT format)
    const content = samplePhoneNumbers.join("\n");

    // Create blob
    const blob = new Blob([content], { type: "text/plain" });

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "federal_dnc_sample.txt";

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast.success("Sample file downloaded successfully!");
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    // File validation
    const validationErrors = await validateFile(selectedFile);
    if (validationErrors.length > 0) {
      validationErrors.forEach((error) => toast.error(error));
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setUploadProgress(0);
    try {
      // Calculate appropriate timeout based on file size (10 minutes for large files)
      const timeout = Math.max(600000, selectedFile.size * 0.01); // 10 minutes minimum, or 0.01ms per byte

      const response = await api.post("/national-dnc/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: timeout, // Override default timeout for file upload
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(progress);
          }
        },
      });

      if (response.success) {
        toast.success("File uploaded successfully. Processing started.");
        setSelectedFile(null);
        setActiveTab("files");

        // Refresh data after a short delay
        setTimeout(() => {
          fetchCurrentDnc();
          fetchFiles();
          fetchStatistics();
        }, 2000);
      }
    } catch (error: any) {
      let errorMessage = "Upload failed";

      if (error.code === "ECONNABORTED") {
        errorMessage =
          "Upload timed out. The file may be too large or your connection is slow. Try again or contact support.";
      } else if (error.response?.status === 413) {
        errorMessage =
          "File too large. Please compress the file or split into smaller chunks.";
      } else if (error.response?.status === 503) {
        errorMessage =
          "Server temporarily unavailable. Please try again in a few minutes.";
      } else {
        errorMessage =
          error.response?.data?.message || error.message || "Upload failed";
      }

      toast.error(errorMessage);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleViewFileDetails = async (fileId: string) => {
    try {
      const response = await api.get(`/national-dnc/files/${fileId}`);
      if (response.success) {
        setSelectedFileDetails(response.data);
        setShowFileDetails(true);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch file details"
      );
    }
  };

  const handleDownloadFile = async (
    fileId: string,
    fileName: string,
    format: string = "txt"
  ) => {
    try {
      toast.info("Preparing download...");

      const response = await api.get(`/national-dnc/download/${fileId}`, {
        params: { format },
        responseType: "blob",
      });

      // Create blob from response
      const blob = new Blob([response], { type: "text/plain" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName.replace(/\.[^/.]+$/, "")}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("File downloaded successfully");
    } catch (error: any) {
      console.error("Download error:", error);
      toast.error(error.response?.data?.message || "Failed to download file");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700 border-green-200";
      case "processing":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "archived":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "cold_storage":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "failed":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return CheckCircle;
      case "processing":
        return RefreshCw;
      case "pending":
        return Clock;
      case "archived":
        return Archive;
      case "cold_storage":
        return HardDrive;
      case "failed":
        return XCircle;
      default:
        return FileText;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "N/A";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return <AdminPageLoader message="Loading federal DNC..." />;
  }

  return (
    <>
      <Head>
        <title>Federal DNC Management | DNC System</title>
        <meta
          name="description"
          content="Manage Federal Do Not Call registry files and settings"
        />
      </Head>

      <DashboardLayout
        title="Federal DNC Management"
        subtitle="Manage Federal Do Not Call registry files and settings"
        sidebar={<AdminSidebar activeView="fed-dnc" />}
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md">
                  <Database className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
                    Federal DNC Management
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    Upload and manage Federal Do Not Call registry files
                  </p>
                </div>
              </div>

              <Button
                onClick={handleRefresh}
                disabled={refreshing}
                className="gap-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 px-3 sm:px-4 py-2 rounded-lg shadow-sm text-sm sm:text-base"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
                <span className="sm:hidden">↻</span>
              </Button>
            </div>
          </div>
          {/* Overview Stats */}
          {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <StatCard
                        title="Total Files Uploaded"
                        value={statistics?.overview?.totalFilesUploaded || 0}
                        icon={FileText}
                        gradient="from-blue-500 to-blue-600"
                        subtitle="All time uploads"
                      />
                      <StatCard
                        title="Archived Files"
                        value={statistics?.overview?.archivedFiles || 0}
                        icon={Archive}
                        gradient="from-gray-500 to-gray-600"
                        subtitle="Previously active"
                      />
                      <StatCard
                        title="Failed Files"
                        value={statistics?.overview?.failedFiles || 0}
                        icon={XCircle}
                        gradient="from-red-500 to-red-600"
                        subtitle="Upload failures"
                      />
                      <StatCard
                        title="Processing Files"
                        value={statistics?.overview?.processingFiles || 0}
                        icon={RefreshCw}
                        gradient="from-yellow-500 to-yellow-600"
                        subtitle="Currently processing"
                      />
                    </div> */}
          {/* Tab Navigation */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="flex flex-col sm:flex-row border-b border-gray-200">
              {[
                { id: "overview", label: "Overview", icon: Database },
                { id: "upload", label: "Upload File", icon: Upload },
                { id: "files", label: "Files", icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center justify-center gap-2 px-4 sm:px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === tab.id
                        ? "text-blue-600 border-blue-600 bg-blue-50"
                        : "text-gray-600 border-transparent hover:text-gray-900 hover:bg-gray-50"
                      }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Current Status */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Current Registry Status
                </h2>

                {currentDnc?.currentCollection ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-500 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">
                              Status
                            </p>
                            <p className="text-lg font-semibold text-green-700">
                              Active
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500 rounded-lg">
                            <Database className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">
                              Total Records
                            </p>
                            <p className="text-lg font-semibold text-blue-700">
                              {currentDnc.totalRecords?.toLocaleString() || 0}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-500 rounded-lg">
                            <Clock className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">
                              Last Updated
                            </p>
                            <p className="text-sm font-semibold text-purple-700">
                              {currentDnc.lastUpdated
                                ? formatDate(currentDnc.lastUpdated)
                                : "Never"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {currentDnc.fileDetails && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">
                          File Details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                          <div>
                            <span className="font-medium text-gray-600">
                              File ID:
                            </span>
                            <span className="ml-2 text-gray-900">
                              {currentDnc.fileDetails.fileId}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">
                              File Name:
                            </span>
                            <span className="ml-2 text-gray-900">
                              {currentDnc.fileDetails.fileName}
                            </span>
                          </div>

                          <div>
                            <span className="font-medium text-gray-600">
                              Processing Time:
                            </span>
                            <span className="ml-2 text-gray-900">
                              {currentDnc.fileDetails.processingDuration}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <Database className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No Active Registry
                    </h3>
                    <p className="text-gray-600 mb-4">
                      No Federal DNC files have been uploaded and activated yet.
                    </p>
                    <Button
                      onClick={() => setActiveTab("upload")}
                      className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Upload className="h-4 w-4" />
                      Upload First File
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {statistics ? (
                  <>
                    {/* Recent Uploads */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Recent Uploads
                      </h2>
                      <div className="space-y-3">
                        {statistics.recentUploads.map((upload, index) => {
                          const StatusIcon = getStatusIcon(upload.status);
                          return (
                            <div
                              key={upload.fileId}
                              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-50 rounded-lg gap-3"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-white rounded-lg border border-gray-200">
                                  <FileText className="h-4 w-4 text-gray-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900 truncate max-w-[200px] sm:max-w-none">
                                    {upload.fileName}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {upload.records.toLocaleString()} records •{" "}
                                    {formatDate(upload.uploadedAt)}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                  upload.isCurrent
                                    ? "active"
                                    : upload.status.replace("_", " ") ===
                                      "failed"
                                      ? "failed"
                                      : ""
                                )}`}
                              >
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {upload.isCurrent
                                  ? "Current"
                                  : upload.status.replace("_", " ") === "failed"
                                    ? "Failed"
                                    : "Archived"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12">
                    <div className="text-center">
                      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <TrendingUp className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        No Statistics Available
                      </h3>
                      <p className="text-gray-600">
                        Statistics will be available once files are uploaded and
                        processed.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "upload" && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Upload Federal DNC File
                </h2>

                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          File Requirements:
                        </p>
                        <ul className="text-xs text-blue-700 mt-1 space-y-1">
                          <li>• Plain text file (.txt format) only</li>
                          <li>• One phone number per line</li>
                          <li>• 10-digit US phone numbers only</li>
                          <li>• Maximum file size: 100MB</li>
                          <li>• No headers or extra formatting</li>
                        </ul>
                        <div className="mt-3 pt-3 border-t border-blue-200">
                          <Button
                            onClick={downloadSampleFile}
                            variant="outline"
                            size="sm"
                            className="gap-2 text-blue-700 border-blue-300 hover:bg-blue-700"
                          >
                            <Download className="h-4 w-4" />
                            Download Sample File
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {!selectedFile ? (
                    <div
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-lg p-6 sm:p-8 text-center transition-colors ${dragActive
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-300 hover:border-gray-400"
                        }`}
                    >
                      <Upload className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-gray-400 mb-3 sm:mb-4" />
                      <p className="text-sm font-medium mb-2">
                        Drag and drop text file here
                      </p>
                      <p className="text-xs text-gray-500 mb-4">or</p>
                      <label className="cursor-pointer">
                        <span className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                          <Upload className="h-4 w-4" />
                          <span className="hidden sm:inline">Select Text File</span>
                          <span className="sm:hidden">Choose File</span>
                        </span>
                        <input
                          type="file"
                          accept=".txt"
                          onChange={(e) =>
                            e.target.files &&
                            handleFileSelect(e.target.files[0])
                          }
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <FileText className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 truncate max-w-[200px] sm:max-w-none">
                                {selectedFile.name}
                              </p>
                              <p className="text-sm text-gray-600">
                                {formatFileSize(selectedFile.size)}
                              </p>
                            </div>
                          </div>
                          <Button
                            onClick={() => setSelectedFile(null)}
                            variant="outline"
                            size="sm"
                            className="gap-2 self-start sm:self-auto"
                            disabled={uploading}
                          >
                            <X className="h-4 w-4" />
                            Remove
                          </Button>
                        </div>
                      </div>

                      {/* Upload Progress */}
                      {uploading && (
                        <div className="space-y-3">
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                            <div className="flex items-center gap-3 mb-3">
                              <LoadingSpinner size="sm" />
                              <span className="text-sm font-medium text-blue-900">
                                Uploading file... {uploadProgress}%
                              </span>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-blue-600 h-full rounded-full transition-all duration-300 ease-out"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>

                            <div className="flex justify-between text-xs text-blue-700 mt-2">
                              <span className="hidden sm:inline">Upload in progress...</span>
                              <span className="sm:hidden">Uploading...</span>
                              <span>{uploadProgress}% complete</span>
                            </div>
                          </div>

                          <div className="text-center">
                            <p className="text-sm text-gray-600">
                              Please keep this tab open until upload completes
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row gap-3">
                        <Button
                          onClick={handleUpload}
                          disabled={uploading}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {uploading ? (
                            <>
                              <LoadingSpinner size="sm" />
                              <span className="hidden sm:inline">Uploading...</span>
                              <span className="sm:hidden">Uploading</span>
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4" />
                              <span className="hidden sm:inline">Upload File</span>
                              <span className="sm:hidden">Upload</span>
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => setSelectedFile(null)}
                          variant="outline"
                          disabled={uploading}
                          className="w-full sm:w-auto"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "files" && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">
                      File Management
                    </h2>
                    <Button
                      onClick={() => setActiveTab("upload")}
                      className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Upload className="h-4 w-4" />
                      Upload New File
                    </Button>
                  </div>
                </div>

                <div className="divide-y divide-gray-200">
                  {files.length > 0 ? (
                    files.map((file) => {
                      const StatusIcon = getStatusIcon(file.status);
                      return (
                        <div key={file.fileId} className="p-4 sm:p-6 hover:bg-gray-50">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                              <div
                                className={`p-2 sm:p-3 rounded-lg flex-shrink-0 ${file.isCurrent
                                    ? "bg-green-100"
                                    : "bg-gray-100"
                                  }`}
                              >
                                <StatusIcon
                                  className={`h-5 w-5 sm:h-6 sm:w-6 ${file.isCurrent
                                      ? "text-green-600"
                                      : "text-gray-600"
                                    }`}
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-gray-900 truncate text-sm sm:text-base">
                                  {file.fileName}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1 text-xs sm:text-sm text-gray-600">
                                  <span>ID: {file.fileId}</span>
                                  <span className="hidden sm:inline">•</span>
                                  <span>
                                    {file.totalRecords.toLocaleString()} records
                                  </span>
                                  {file.fileSizeMb && (
                                    <>
                                      <span className="hidden sm:inline">•</span>
                                      <span>
                                        {file.fileSizeMb.toFixed(2)} MB
                                      </span>
                                    </>
                                  )}
                                  <span className="hidden sm:inline">•</span>
                                  <span className="truncate">
                                    {formatDate(file.uploadedAt)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                  file.isCurrent
                                    ? "active"
                                    : file.status.replace("_", " ") === "failed"
                                      ? "failed"
                                      : ""
                                )}`}
                              >
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {file.isCurrent
                                  ? " (CURRENT)"
                                  : file.status.replace("_", " ") === "failed"
                                    ? "Failed"
                                    : file.status === "processing"
                                      ? "Processing"
                                      : "Archived"}
                              </span>

                              <div className="flex flex-wrap gap-2">
                                <Button
                                  onClick={() =>
                                    handleDownloadFile(
                                      file.fileId,
                                      file.fileName,
                                      "txt"
                                    )
                                  }
                                  variant="outline"
                                  size="sm"
                                  className="gap-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 text-xs sm:text-sm"
                                >
                                  <Download className="h-4 w-4" />
                                  <span className="hidden sm:inline">Download</span>
                                  <span className="sm:hidden">↓</span>
                                </Button>

                                <Button
                                  onClick={() =>
                                    handleViewFileDetails(file.fileId)
                                  }
                                  variant="outline"
                                  size="sm"
                                  className="gap-2 text-xs sm:text-sm"
                                >
                                  <Eye className="h-4 w-4" />
                                  <span className="hidden sm:inline">View Details</span>
                                  <span className="sm:hidden">View</span>
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8">
                      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        No Files Found
                      </h3>
                      <p className="text-gray-600 mb-4">
                        No Federal DNC files have been uploaded yet.
                      </p>
                      <Button
                        onClick={() => setActiveTab("upload")}
                        className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Upload className="h-4 w-4" />
                        Upload First File
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </DashboardLayout>

      {/* File Details Modal */}
      {showFileDetails && selectedFileDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-lg sm:text-xl font-semibold">File Details</h2>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() =>
                      handleDownloadFile(
                        selectedFileDetails.fileId,
                        selectedFileDetails.fileName,
                        "txt"
                      )
                    }
                    variant="outline"
                    size="sm"
                    className="gap-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 text-xs sm:text-sm"
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Download</span>
                    <span className="sm:hidden">↓</span>
                  </Button>
                  <Button
                    onClick={() => setShowFileDetails(false)}
                    variant="outline"
                    size="sm"
                    className="gap-2 text-xs sm:text-sm"
                  >
                    <X className="h-4 w-4" />
                    <span className="hidden sm:inline">Close</span>
                    <span className="sm:hidden">×</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    General Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">
                        File ID:
                      </span>
                      <span className="ml-2 text-gray-900">
                        {selectedFileDetails.fileId}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">
                        File Name:
                      </span>
                      <span className="ml-2 text-gray-900">
                        {selectedFileDetails.fileName}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Status:</span>
                      <span
                        className={`ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                          selectedFileDetails.isCurrent
                            ? "active"
                            : selectedFileDetails.status.replace("_", " ") === "failed"
                              ? "failed"
                              : ""
                        )}`}
                      >
                        {selectedFileDetails.isCurrent
                          ? " (CURRENT)"
                          : selectedFileDetails.status.replace("_", " ") === "failed"
                            ? "Failed"
                            : selectedFileDetails.status === "processing"
                              ? "Processing"
                              : "Archived"}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">
                        Total Records:
                      </span>
                      <span className="ml-2 text-gray-900">
                        {selectedFileDetails.totalRecords.toLocaleString()}
                      </span>
                    </div>

                    <div>
                      <span className="font-medium text-gray-600">
                        Uploaded At:
                      </span>
                      <span className="ml-2 text-gray-900">
                        {formatDate(selectedFileDetails.uploadedAt)}
                      </span>
                    </div>
                    {selectedFileDetails.fileSizeMb && (
                      <div>
                        <span className="font-medium text-gray-600">
                          File Size:
                        </span>
                        <span className="ml-2 text-gray-900">
                          {selectedFileDetails.fileSizeMb.toFixed(2)} MB
                        </span>
                      </div>
                    )}
                    {selectedFileDetails.processingDuration && (
                      <div>
                        <span className="font-medium text-gray-600">
                          Processing Duration:
                        </span>
                        <span className="ml-2 text-gray-900">
                          {selectedFileDetails.processingDuration}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional file details can be added here as needed */}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
