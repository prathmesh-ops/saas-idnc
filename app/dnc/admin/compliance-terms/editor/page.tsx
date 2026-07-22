"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  FileText, 
  Calendar,
  Link as LinkIcon,
  AlertCircle,
  CheckCircle2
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
import { toast } from "react-toastify";
import {
  clearComplianceMessages,
  ComplianceTerm as ReduxComplianceTerm
} from "@/store/actions/complianceActions";
import {
  fetchComplianceTerms,
  createComplianceTerm
} from "@/store/thunks/complianceThunks";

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
  type: "TCPA" | "National DNC" | "Internal DNC" | "Other";
  title: string;
  description: string;
  key_points?: string[];
  referenceUrl?: string;
}

export default function ComplianceCreatePage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const dispatch = useDispatch<AppDispatch>();
  
  const { loading, error, successMessage } = useSelector(
    (state: RootState) => state.compliance || {}
  );

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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
  const { items: existingComplianceTerms = [] } = useSelector(
    (state: RootState) => state.compliance || {}
  );

  // Fetch compliance terms on mount
  useEffect(() => {
    dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);
  }, [dispatch]);

  // Auto-focus first field on mount
  useEffect(() => {
    // Focus on title field when component mounts
    if (titleRef.current) {
      titleRef.current.focus();
    }
  }, []);

  // Handle success/error messages
  useEffect(() => {
    if (successMessage) {
      console.log("Success:", successMessage);
      toast.success(successMessage);
      dispatch(clearComplianceMessages());
      // Reset form after successful creation
      setFormData({
        type: "TCPA",
        title: "",
        description: "",
        key_points: [],
        referenceUrl: "",
      });
    }
    if (error) {
      console.error("Error:", error);
      toast.error(error);
      dispatch(clearComplianceMessages());
    }
  }, [successMessage, error, dispatch]);
console.log(existingComplianceTerms,"existingComplianceTerms")
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!formData.type) {
      newErrors.type = "Compliance type is required";
    }
   
    if (!formData.title.trim()) {
      newErrors.title = "Enter Valid Compliance Title";
    } else if (!/^[a-zA-Z\s]+$/.test(formData.title.trim())) {
      newErrors.title = "Title should only contain letters and spaces";
    } else {
      // Check for duplicate title within the same compliance type
      const duplicateTitle = existingComplianceTerms?.data.find(
        (term:any) => term.compliance_type === formData.type && 
        term.title.toLowerCase() === formData.title.trim().toLowerCase()
      );
      if (duplicateTitle) {
        newErrors.title = `A compliance term with this title already exists for ${formData.type}`;
      }
    }
    
    // Check description content (strip HTML)
    const descText = formData.description.replace(/<[^>]*>/g, '').trim();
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
    
    // Auto-focus and scroll to first error field
    if (Object.keys(newErrors).length > 0) {
      const firstErrorField = Object.keys(newErrors)[0];
      
      // Use refs for precise targeting
      if (firstErrorField === 'type' && typeRef.current) {
        typeRef.current.focus();
        typeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (firstErrorField === 'title' && titleRef.current) {
        titleRef.current.focus();
        titleRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (firstErrorField === 'description' && descriptionRef.current) {
        descriptionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Focus on the editor within
        const editorElement = descriptionRef.current.querySelector('[contenteditable="true"]') as HTMLElement;
        if (editorElement) {
          editorElement.focus();
        }
      } else if (firstErrorField === 'referenceUrl' && referenceUrlRef.current) {
        referenceUrlRef.current.focus();
        referenceUrlRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    
    return Object.keys(newErrors).length === 0;
  }, [formData, existingComplianceTerms]);

  const handleSave = useCallback(async () => {
    if (!validateForm()) {
      // Don't show generic error - field-level errors are already displayed
      return;
    }

    setIsSaving(true);
    try {
      const complianceData = {
        compliance_type: formData.type,
        title: formData.title,
        description: formData.description,
        key_points: formData.key_points || [],
        reference_url: formData.referenceUrl || undefined,
      };

      await dispatch(createComplianceTerm(complianceData) as any);
      console.log("Compliance term created successfully!");

      // Redirect back to list after successful save
      setTimeout(() => {
        router.push("/dnc/admin/compliance-terms");
      }, 1500);
    } catch (error: any) {
      console.error("Failed to save compliance term:", error);
      // Error is handled by Redux state and shown in useEffect
    } finally {
      setIsSaving(false);
    }
  }, [formData, validateForm, dispatch, router]);

  const handleCancel = () => {
    router.push("/dnc/admin/compliance-terms");
  };

  const handleInputChange = (field: keyof ComplianceFormData, value: string) => {
    if (isPreviewMode) return; // Prevent editing in preview mode
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleKeyPointChange = (index: number, value: string) => {
    if (isPreviewMode) return; // Prevent editing in preview mode
    setFormData((prev:any) => ({
      ...prev,
      key_points: prev.key_points.map((point:any, i:any) => i === index ? value : point)
    }));
  };

  const addKeyPoint = () => {
    if (isPreviewMode) return; // Prevent editing in preview mode
    setFormData((prev:any) => ({
      ...prev,
      key_points: [...prev.key_points, ""]
    }));
  };

  const removeKeyPoint = (index: number) => {
    if (isPreviewMode) return; // Prevent editing in preview mode
    setFormData(prev => ({
      ...prev,
      key_points: prev.key_points?.filter((_, i) => i !== index) || []
    }));
  };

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

    const newKeyPoints = [...(formData.key_points || [])];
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
      title="Create Compliance Term"
      subtitle="Create new compliance documentation"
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
                {isSaving ? "Saving..." : "Create"}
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
                <h3 className="text-xl font-bold text-[#1F56A3]">Basic Information</h3>
                <p className="text-sm text-[#7A7B7B] mt-1">Core compliance term details</p>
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
                  name="type"
                  disabled={isPreviewMode}
                >
                  <SelectTrigger ref={typeRef} className={`w-full border-[#1F56A3]/30 h-[40px] focus:border-[#1F56A3] focus:ring-[#1F56A3]/20 ${
                    errors.type ? "border-red-500 ring-red-200" : ""
                  }`}>
                    <SelectValue placeholder="Select compliance type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TCPA">TCPA</SelectItem>
                    <SelectItem value="National DNC">National DNC</SelectItem>
                    <SelectItem value="Internal DNC">Internal DNC</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-red-500 text-xs mt-2 font-medium">{errors.type}</p>}
              </div>

              <div className="">
                <label className="block text-sm font-semibold text-[#1F56A3] mb-3">
                  Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    ref={titleRef}
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={(e) => {
                      // Allow only letters and spaces
                      const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                      handleInputChange("title", value);
                    }}
                    placeholder="Enter compliance term title"
                    disabled={isPreviewMode}
                    className={`border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 ${errors.title ? "border-red-500 ring-red-200" : ""}`}
                  />
                </div>
                {errors.title && <p className="text-red-500 text-xs mt-2 font-medium">{errors.title}</p>}
              </div>

              
              <div>
                <label className="block text-sm font-semibold text-[#1F56A3] mb-3">
                  Reference URL
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </div>
                  <Input
                    ref={referenceUrlRef}
                    type="url"
                    name="referenceUrl"
                    value={formData.referenceUrl}
                    onChange={(e) => handleInputChange("referenceUrl", e.target.value)}
                    placeholder="https://example.com"
                    disabled={isPreviewMode}
                    className={`pl-10 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 ${errors.referenceUrl ? "border-red-500 ring-red-200" : ""}`}
                  />
                </div>
                {errors.referenceUrl && <p className="text-red-500 text-xs mt-2 font-medium">{errors.referenceUrl}</p>}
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
                  <h3 className="text-lg font-semibold text-gray-900">Key Points</h3>
                  <p className="text-sm text-gray-600">Add important compliance highlights</p>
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
                  <FileText className="w-12 h-12 text-[#1F56A3]/40 mx-auto mb-3"/>
                  <p className="text-gray-600 font-medium mb-2">No key points added yet</p>
                  <p className="text-sm text-gray-500 mb-4">Click the button below to add your first key point</p>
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
                      className={`bg-white rounded-lg border p-4 shadow-sm hover:shadow-md transition-shadow ${
                        dragOverIndex === index ? 'border-[#1F56A3] bg-[#1F56A3]/5' : 'border-gray-200'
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
                            <span className="text-xs font-semibold text-[#1F56A3]">{index + 1}</span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <KeyPointEditor
                            value={point}
                            onChange={(value) => handleKeyPointChange(index, value)}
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
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 disabled:opacity-50"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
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
                    disabled={isPreviewMode}
                    className="w-full border-dashed border-[#1F56A3]/30 text-[#1F56A3] hover:bg-[#1F56A3]/10 hover:border-[#1F56A3]/50 hover:text-[#1F56A3] py-3 transition-all duration-200 disabled:opacity-50"
                  >
                    <span className="mr-2">+</span> Add Another Key Point
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-br from-[#192B42] to-[#1F56A3] rounded-xl shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Description <span className="text-red-500">*</span></h3>
                <p className="text-sm text-gray-600 mt-1">Detailed compliance documentation</p>
              </div>
            </div>
            
            <div ref={descriptionRef} className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-2 shadow-inner">
              <AdvancedRichTextEditor
                value={formData.description}
                onChange={(value) => handleInputChange("description", value)}
                placeholder="Enter detailed compliance description..."
                height="400px"
                disabled={isPreviewMode}
                // name="description"
                className={`border-0 bg-transparent ${errors.description ? "ring-2 ring-red-200" : ""}`}
              />
            </div>
            
            {errors.description && (
              <div className="flex items-center gap-3 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="p-1 bg-red-100 rounded-full">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <span className="text-red-700 font-medium">{errors.description}</span>
              </div>
            )}
          </div>

          {/* Status Messages */}
          {successMessage && (
            <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-xl">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-green-800">{successMessage}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {isPreviewMode ? "Preview Mode - Editing is disabled" : "Edit Mode - Make changes to your compliance term"}
              </div>
              <button
                onClick={handleSave}
                disabled={isSaving || loading || isPreviewMode}
                className="flex items-center gap-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white px-8 py-3 rounded-lg font-semibold hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : "Create Compliance Term"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
