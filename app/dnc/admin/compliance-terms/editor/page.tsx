"use client";

import { useState, useEffect, useCallback } from "react";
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
import { AdvancedRichTextEditor } from "@/components/ui/advanced-rich-text-editor";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";
import { useTenant } from "@/app/tenant/TenantContext";
import { RootState, AppDispatch } from "@/store";
import {
  clearComplianceMessages,
  ComplianceTerm as ReduxComplianceTerm
} from "@/store/actions/complianceActions";
import {
  fetchComplianceTerms,
  createComplianceTerm
} from "@/store/thunks/complianceThunks";

interface ComplianceFormData {
  type: "TCPA" | "National DNC" | "Internal DNC" | "Other";
  version: string;
  title: string;
  description: string;
  referenceUrl?: string;
  effectiveDate: string;
}

export default function ComplianceCreatePage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const dispatch = useDispatch<AppDispatch>();
  
  const { loading, error, successMessage } = useSelector(
    (state: RootState) => state.compliance || {}
  );

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<ComplianceFormData>({
    type: "TCPA",
    version: "",
    title: "",
    description: "",
    referenceUrl: "",
    effectiveDate: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch compliance terms on mount
  useEffect(() => {
    dispatch(fetchComplianceTerms({ page: 1, limit: 50 }) as any);
  }, [dispatch]);

  // Handle success/error messages
  useEffect(() => {
    if (successMessage) {
      console.log("Success:", successMessage);
      dispatch(clearComplianceMessages());
      // Reset form after successful creation
      setFormData({
        type: "TCPA",
        version: "",
        title: "",
        description: "",
        referenceUrl: "",
        effectiveDate: "",
      });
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
    if (!formData.version.trim()) {
      newErrors.version = "Version is required";
    }
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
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

    if (!formData.effectiveDate) {
      newErrors.effectiveDate = "Effective date is required";
    } else if (new Date(formData.effectiveDate) < new Date(new Date().toDateString())) {
      newErrors.effectiveDate = "Effective date cannot be in the past";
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
        version: formData.version,
        title: formData.title,
        description: formData.description,
        key_points: [], // Empty array since key points are commented out
        reference_url: formData.referenceUrl || undefined,
        effective_date: formData.effectiveDate,
      };

      await dispatch(createComplianceTerm(complianceData) as any);
      console.log("Compliance term created successfully!");

      // Redirect back to list after successful save
      setTimeout(() => {
        router.push("/dnc/admin/compliance-terms");
      }, 1500);
    } catch (error) {
      console.error("Failed to save compliance term:", error);
    } finally {
      setIsSaving(false);
    }
  }, [formData, validateForm, dispatch, router]);

  const handleCancel = () => {
    router.push("/dnc/admin/compliance-terms");
  };

  const handleInputChange = (field: keyof ComplianceFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <DashboardLayout
      title="Create Compliance Term"
      subtitle="Create new compliance documentation"
      sidebar={<AdminSidebar activeView="compliance-terms" />}
    >
      <div className="max-w-5xl mx-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to List
          </Button>
          
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              {isPreviewMode ? "Edit Mode" : "Preview Mode"}
            </Button>
            
            <Button
              onClick={handleSave}
              disabled={isSaving || loading}
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Create"}
            </Button>
          </div>
        </div>

        {/* Form Content */}
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="bg-card border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Compliance Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => handleInputChange("type", e.target.value)}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent bg-background ${
                    errors.type ? "border-red-500" : ""
                  }`}
                >
                  <option value="TCPA">TCPA</option>
                  <option value="National DNC">National DNC</option>
                  <option value="Internal DNC">Internal DNC</option>
                  <option value="Other">Other</option>
                </select>
                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Version <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.version}
                  onChange={(e) => handleInputChange("version", e.target.value)}
                  placeholder="e.g., 1.0, 2.1"
                  className={errors.version ? "border-red-500" : ""}
                />
                {errors.version && <p className="text-red-500 text-xs mt-1">{errors.version}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="Enter compliance term title"
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Effective Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={formData.effectiveDate}
                    onChange={(e) => handleInputChange("effectiveDate", e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent bg-background ${
                      errors.effectiveDate ? "border-red-500" : ""
                    }`}
                  />
                </div>
                {errors.effectiveDate && <p className="text-red-500 text-xs mt-1">{errors.effectiveDate}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Reference URL
                </label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="url"
                    value={formData.referenceUrl}
                    onChange={(e) => handleInputChange("referenceUrl", e.target.value)}
                    placeholder="https://example.com"
                    className={`pl-10 ${errors.referenceUrl ? "border-red-500" : ""}`}
                  />
                </div>
                {errors.referenceUrl && <p className="text-red-500 text-xs mt-1">{errors.referenceUrl}</p>}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-card border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Description <span className="text-red-500">*</span>
            </h3>
            
            <AdvancedRichTextEditor
              value={formData.description}
              onChange={(value) => handleInputChange("description", value)}
              placeholder="Enter detailed compliance description..."
              height="500px"
              className={errors.description ? "border-red-500" : ""}
            />
            
            {errors.description && (
              <div className="flex items-center gap-2 mt-2 text-red-500 text-sm">
                <AlertCircle className="w-4 h-4" />
                {errors.description}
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
        </div>
      </div>
    </DashboardLayout>
  );
}
