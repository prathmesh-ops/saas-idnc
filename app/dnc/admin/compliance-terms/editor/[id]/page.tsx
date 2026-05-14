"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { useRouter, useParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import api from "@/services/api";
import {
  ArrowLeft,
  Save,
  Eye,
  FileText,
  Calendar,
  Link as LinkIcon,
  AlertCircle,
  CheckCircle2,
  History,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";
import { useTenant } from "@/app/tenant/TenantContext";
import { RootState, AppDispatch } from "@/store";
import { usePermissions } from "@/contexts/PermissionContext";
import {
  clearComplianceMessages,
  ComplianceTerm as ReduxComplianceTerm,
} from "@/store/actions/complianceActions";
import {
  fetchComplianceTerms,
  createComplianceTerm,
  updateComplianceTerm,
} from "@/store/thunks/complianceThunks";
import { toast } from "react-toastify";

// Dynamic imports for heavy components
const AdvancedRichTextEditor = dynamic(
  () => import("@/components/ui/advanced-rich-text-editor").then(mod => ({ default: mod.AdvancedRichTextEditor })),
  { 
    ssr: false,
    loading: () => <div className="h-[400px] animate-pulse bg-gray-100 rounded-lg" />
  }
);

const KeyPointEditor = dynamic(
  () => import("@/components/ui/key-point-editor").then(mod => ({ default: mod.KeyPointEditor })),
  { ssr: false }
);

interface ComplianceFormData {
  id?: string;
  type: "TCPA" | "National DNC" | "Internal DNC" | "Other";
  version?: string;
  title: string;
  description: string;
  key_points: string[];
  referenceUrl?: string;
}

interface ComplianceVersion {
  id: string;
  complianceId: string;
  version?: string;
  effectiveDate: string;
  status: "Active" | "Archived";
  lastUpdated: string;
  modifiedBy: string;
  description: string;
}

export default function ComplianceEditorPage() {
  const router = useRouter();
  const params = useParams();
  const { tenant } = useTenant();
  const dispatch = useDispatch<AppDispatch>();
  const { hasPermission } = usePermissions();
  const isEdit = true; // This is always an edit page since we have an ID

  const {
    items: complianceTerms,
    loading,
    error,
    successMessage,
  } = useSelector((state: RootState) => state.compliance || {});

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [versionHistory, setVersionHistory] = useState<ComplianceVersion[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState<ComplianceFormData>({
    type: "TCPA",
    title: "",
    description: "",
    key_points: [],
    referenceUrl: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Refs for auto-scroll on validation errors
  const typeRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const referenceUrlRef = useRef<HTMLInputElement>(null);

  const canViewAuditLogs = hasPermission("dnc_compliance", "view_audit_logs");
  // Fetch compliance terms if not loaded
  console.log(complianceTerms, "complianceTerms")
  useEffect(() => {

    dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);

  }, []);

  // Auto-focus first field on mount
  useEffect(() => {
    // Focus on title field when component mounts
    if (titleRef.current) {
      titleRef.current.focus();
    }
  }, []);
  // Fetch version history for the compliance term
  const fetchVersionHistory = useCallback(async (complianceId: string) => {
    setLoadingVersions(true);
    try {
      const { complianceService } = await import("@/services/complianceService");
      const response = await complianceService.getVersionHistory(complianceId, {
        page: 1,
        limit: 10,
      });

      const versions = (response as any)?.versions || [];
      const normalized: ComplianceVersion[] = versions.map((v: any) => ({
        id: String(v.id),
        complianceId: String(v.compliance_id ?? v.complianceId ?? complianceId),
        version: v.version,
        effectiveDate: v.effective_date ?? v.effectiveDate ?? v.created_at ?? v.createdAt,
        status:
          (String(v.status || "").toLowerCase() === "active" ? "Active" : "Archived") as any,
        lastUpdated: v.updated_at ?? v.lastUpdated ?? v.updatedAt ?? "",
        modifiedBy: v.modified_by ?? v.modifiedBy ?? v.created_by ?? v.createdBy ?? "",
        description: v.description || "",
      }));

      setVersionHistory(normalized);
    } catch (error) {
      console.error("Failed to fetch version history:", error);
      setVersionHistory([]);
    } finally {
      setLoadingVersions(false);
    }
  }, []);
  console.log(complianceTerms, "complianceTerms")
  // Load existing compliance term if editing
  const [agentLogs, setAgentLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Fetch agent logs
  const fetchAgentLogs = useCallback(async (complianceId: string) => {
    setLoadingLogs(true);
    try {
      // Import complianceService directly here (or use a redux thunk if available, but service is faster for now)
      const { complianceService } = await import("@/services/complianceService");
      const response = await complianceService.getAcceptanceLogs(1, 100, { complianceId });

      const payload =
        (response as any)?.data?.data ??
        (response as any)?.data ??
        (response as any);

      setAgentLogs(Array.isArray(payload) ? payload : []);
    } catch (error) {
      console.error("Failed to fetch agent logs:", error);
      setAgentLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    if (isEdit && params.id && complianceTerms?.data && complianceTerms.data.length > 0) {
      //@ts-ignore
      const existingTerm = complianceTerms.data.find(
        (term: any) => term.id === params.id
      );
      if (existingTerm) {
        setFormData({
          id: existingTerm.id,
          type: existingTerm.compliance_type as any,
          title: existingTerm.title,
          description: existingTerm.description,
          key_points: existingTerm.key_points || [],
          referenceUrl: existingTerm.reference_url || "",
        });
        // Fetch version history for this compliance term
        fetchVersionHistory(existingTerm.id);
        // Fetch agent logs
        if (canViewAuditLogs) {
          fetchAgentLogs(existingTerm.id);
        } else {
          setAgentLogs([]);
        }
      }
    }
  }, [isEdit, params.id, complianceTerms, fetchVersionHistory, fetchAgentLogs, canViewAuditLogs]);



  // Handle success/error messages
  useEffect(() => {
    if (successMessage) {
      console.log("Success:", successMessage);
      dispatch(clearComplianceMessages());
    }
    if (error) {
      console.error("Error:", error);
      dispatch(clearComplianceMessages());
    }
  }, [successMessage, error, dispatch]);

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!formData.type) {
      newErrors.type = "Compliance type is required";
    }
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (!/^[a-zA-Z0-9\s\{\}\[\]\(\),\._\-]+$/.test(formData.title.trim())) {
      newErrors.title = "Title should only contain letters, numbers, spaces, and basic punctuation";
    }

    // Check description content (strip HTML)
    const descText = formData.description.replace(/<[^>]*>/g, "").trim();
    if (!descText) {
      newErrors.description = "Description is required";
    }

    if (formData.referenceUrl && formData.referenceUrl.trim()) {
      try {
        new URL(formData.referenceUrl);
      } catch {
        newErrors.referenceUrl = "Please enter a valid URL";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSave = useCallback(async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const complianceData = {
        compliance_type: formData.type,
        title: formData.title,
        description: formData.description,
        key_points: formData.key_points || [],
        reference_url: formData.referenceUrl || undefined,
      };

      if (formData.id) {
        await dispatch(
          updateComplianceTerm(formData.id, complianceData) as any
        );
        console.log("Compliance term updated successfully!");
      }

      toast.success("Compliance term updated successfully!")
      // Redirect back to list after successful save
      router.push("/dnc/admin/compliance-terms");
    } catch (error) {
      console.error("Failed to save compliance term:", error);
    } finally {
      setIsSaving(false);
    }
  }, [formData, validateForm, dispatch, router]);

  const handleCancel = () => {
    router.push("/dnc/admin/compliance-terms");
  };

  const handleInputChange = (
    field: keyof ComplianceFormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleKeyPointChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      key_points: prev.key_points.map((point, i) =>
        i === index ? value : point
      ),
    }));
  };

  const addKeyPoint = () => {
    setFormData((prev) => ({
      ...prev,
      key_points: [...prev.key_points, ""],
    }));
  };

  const removeKeyPoint = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      key_points: prev.key_points.filter((_, i) => i !== index),
    }));
  };

  // Drag and drop handlers
  const handleDragStart = (index: number) => {
    if (isPreviewMode) return;
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    if (isPreviewMode) return;
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    if (isPreviewMode) return;
    e.preventDefault();

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newKeyPoints = [...formData.key_points];
    const draggedItem = newKeyPoints[draggedIndex];

    // Remove dragged item
    newKeyPoints.splice(draggedIndex, 1);

    // Insert at drop position
    newKeyPoints.splice(dropIndex, 0, draggedItem);

    setFormData(prev => ({
      ...prev,
      key_points: newKeyPoints
    }));

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <DashboardLayout
      title="Edit Compliance Term"
      subtitle="Edit existing compliance documentation"
      sidebar={<AdminSidebar activeView="compliance-terms" />}
    >
      <div className="bg-gradient-to-br from-[#F8FAFC] to-white min-h-screen p-6 space-y-6">
        {/* Header Actions */}
        <div className="bg-gradient-to-br from-white to-[#F8FAFC] rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
          <div className="flex items-center justify-between">
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 text-[#7A7B7B] hover:text-[#1F56A3] transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to List
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-[#1F56A3]/30 rounded-lg hover:bg-[#1F56A3]/10 transition-all duration-200 font-medium text-[#1F56A3]"
              >
                <Eye className="w-4 h-4" />
                {isPreviewMode ? "Edit Mode" : "Preview Mode"}
              </button>

              <button
                onClick={handleSave}
                disabled={isSaving || loading}
                className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-6 py-2 rounded-lg font-semibold hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : "Update"}
              </button>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl shadow-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1F56A3]">
                  Basic Information
                </h3>
                <p className="text-sm text-[#7A7B7B] mt-1">
                  Core compliance term details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-[#1F56A3] mb-3">
                  Compliance Type <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => handleInputChange("type", value)}
                >
                  <SelectTrigger ref={typeRef}
                    className={`w-full border-[#1F56A3]/30 h-[40px] focus:border-[#1F56A3] focus:ring-[#1F56A3]/20 ${errors.type ? "border-red-500 ring-red-200" : ""
                      }`}
                  >
                    <SelectValue placeholder="Select compliance type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TCPA">TCPA</SelectItem>
                    <SelectItem value="National DNC">National DNC</SelectItem>
                    <SelectItem value="Internal DNC">Internal DNC</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-red-500 text-xs mt-2 font-medium">
                    {errors.type}
                  </p>
                )}
              </div>

              <div className="">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    ref={titleRef}
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      // Allow letters, numbers, spaces, and basic punctuation
                      const value = e.target.value.replace(/[^a-zA-Z0-9\s\{\}\[\]\(\),\._\-]/g, "");
                      handleInputChange("title", value);
                    }}
                    placeholder="Enter compliance term title"
                    className={`border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 ${errors.title ? "border-red-500 ring-red-200" : ""
                      }`}
                  />
                </div>
                {errors.title && (
                  <p className="text-red-500 text-xs mt-2 font-medium">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Reference URL
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                      />
                    </svg>
                  </div>
                  <Input
                    ref={referenceUrlRef}
                    type="url"
                    value={formData.referenceUrl}
                    onChange={(e) =>
                      handleInputChange("referenceUrl", e.target.value)
                    }
                    placeholder="https://example.com"
                    className={`pl-10 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 ${errors.referenceUrl ? "border-red-500 ring-red-200" : ""
                      }`}
                  />
                </div>
                {errors.referenceUrl && (
                  <p className="text-red-500 text-xs mt-2 font-medium">
                    {errors.referenceUrl}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Key Points */}
          <div className="bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 border border-[#1F56A3]/30 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1F56A3] rounded-lg">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Key Points
                  </h3>
                  <p className="text-sm text-gray-600">
                    Add important compliance highlights
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>{formData.key_points?.length || 0}</span>
                <span>items</span>
              </div>
            </div>

            <div className="space-y-3">
              {(formData.key_points?.length || 0) === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-[#1F56A3]/30 rounded-lg bg-white/50">
                  <FileText className="w-12 h-12 text-[#1F56A3]/40 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium mb-2">
                    No key points added yet
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Click the button below to add your first key point
                  </p>
                  <Button
                    type="button"
                    onClick={addKeyPoint}
                    className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 text-white shadow-md"
                  >
                    <span className="mr-2">+</span> Add First Key Point
                  </Button>
                </div>
              ) : (
                <>
                  {(formData.key_points || []).map((point, index) => (
                    <div
                      key={index}
                      className={`bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow ${dragOverIndex === index ? 'border-[#1F56A3] bg-[#1F56A3]/5' : 'border-gray-200'
                        }`}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, index)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <div
                            className="w-6 h-6 bg-[#1F56A3]/10 rounded-full flex items-center justify-center cursor-move hover:bg-[#1F56A3]/20 transition-colors"
                            draggable={!isPreviewMode}
                            onDragStart={() => handleDragStart(index)}
                            title="Drag to reorder"
                          >
                            <span className="text-xs font-semibold text-[#1F56A3]">
                              {index + 1}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <KeyPointEditor
                            value={point}
                            onChange={(value) =>
                              handleKeyPointChange(index, value)
                            }
                            placeholder={`Enter key point ${index + 1}...`}
                            disabled={isPreviewMode}
                            className="border-0 bg-transparent"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeKeyPoint(index)}
                            disabled={isPreviewMode}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={addKeyPoint}
                    className="w-full border-dashed border-[#1F56A3]/30 text-[#1F56A3] hover:bg-[#1F56A3]/10 hover:border-[#1F56A3]/50 py-3 hover:text-[#1F56A3]"
                  >
                    <span className="mr-2">+</span> Add Another Key Point
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Description */}
          <div ref={descriptionRef} className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#192B42] to-[#1F56A3] rounded-xl shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Description <span className="text-red-500">*</span>
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Detailed compliance documentation
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-2 shadow-inner">
              <AdvancedRichTextEditor
                value={formData.description}
                onChange={(value) => handleInputChange("description", value)}
                placeholder="Enter detailed compliance description..."
                height="400px"
                className={`border-0 bg-transparent ${errors.description ? "ring-2 ring-red-200" : ""
                  }`}
              />
            </div>

            {errors.description && (
              <div className="flex items-center gap-3 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="p-1 bg-red-100 rounded-full">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <span className="text-red-700 font-medium">
                  {errors.description}
                </span>
              </div>
            )}
          </div>

          {/* Version History */}
          <div className="bg-card border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <History className="w-5 h-5" />
                Version History
              </h3>
              <button
                onClick={() => setShowVersionHistory(!showVersionHistory)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors border px-3 py-1.5 rounded-lg hover:bg-muted"
              >
                {showVersionHistory ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    Hide History
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    Show History
                  </>
                )}
              </button>
            </div>
          </div>

          {showVersionHistory && (
            <div className="space-y-3">
              {loadingVersions ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2 text-sm text-muted-foreground">
                    Loading version history...
                  </span>
                </div>
              ) : versionHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No version history available</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {versionHistory.map((version) => (
                    <div
                      key={version.id}
                      className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-semibold">
                            v{version.version}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-1 uppercase rounded-full text-xs font-semibold ${version.status === "Active"
                              ? "bg-[#1F56A3]/10 text-[#1F56A3]"
                              : "bg-[#7A7B7B]/10 text-[#7A7B7B]"
                              }`}
                          >
                            {version.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <div className="flex items-center gap-4">
                            <span>
                              Effective:{" "}
                              {new Date(
                                version.effectiveDate
                              ).toLocaleDateString()}
                            </span>
                            <span>
                              Updated:{" "}
                              {new Date(
                                version.lastUpdated
                              ).toLocaleDateString()}
                            </span>
                            <span>By: {version.modifiedBy}</span>
                          </div>
                          {version.description && (
                            <p className="mt-1 text-xs">
                              {version.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Coming Soon Overlay */}

        </div>

        {/* Agent Logs */}
        {canViewAuditLogs && (
          <div className="bg-card border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Agent Logs
              </h3>
            </div>

            {loadingLogs ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <span className="ml-2 text-sm text-muted-foreground">
                  Loading agent logs...
                </span>
              </div>
            ) : agentLogs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-gray-200 rounded-lg">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No agent acceptance logs found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-sm text-muted-foreground">
                      <th className="text-left py-3 px-4 font-medium">Agent</th>
                      <th className="text-left py-3 px-4 font-medium">Version</th>
                      <th className="text-left py-3 px-4 font-medium">Accepted On</th>
                      <th className="text-left py-3 px-4 font-medium">IP Address</th>
                      <th className="text-left py-3 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {agentLogs.map((log: any) => (
                      <tr key={log.acceptance_id || log.id} className="hover:bg-muted/30 transition-colors text-sm">
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-900">{log.user?.full_name || 'Unknown'}</div>
                          <div className="text-xs text-muted-foreground">{log.user?.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                            v{log.acceptance?.version_accepted || log.version_accepted}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          {new Date(log.acceptance?.accepted_at || log.accepted_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-gray-600 font-mono text-xs">
                          {log.acceptance?.ip_address || log.ip_address || '-'}
                        </td>
                        <td className="py-3 px-4">
                          {log.acceptance?.is_latest_version ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              Current
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                              <History className="w-3 h-3" />
                              Outdated
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Status Messages */}
        {successMessage && (
          <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-xl">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <span className="text-green-800">{successMessage}</span>
          </div>
        )}
      </div>
    </DashboardLayout >
  );
}
