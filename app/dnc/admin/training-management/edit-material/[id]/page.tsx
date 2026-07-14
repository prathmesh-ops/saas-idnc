"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  Upload, FileText, Video, Presentation, CheckCircle2, 
  ArrowLeft, Save, Loader2, X, Clock, FolderOpen
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "react-toastify";

interface TrainingSection {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "Active" | "Archived";
}

interface TrainingMaterial {
  id: string;
  sectionId: string;
  title: string;
  type: "video" | "document" | "presentation" | "quiz";
  fileUrl: string;
  fileSize: number;
  duration?: string;
  status: "Active" | "Archived";
  mandatory: boolean;
}

export default function EditMaterialPage() {
  const router = useRouter();
  const params = useParams();
  const { tenant } = useTenant();
  const materialId = params.id as string;

  // State
  const [trainingSections, setTrainingSections] = useState<TrainingSection[]>([]);
  const [material, setMaterial] = useState<Partial<TrainingMaterial>>({
    title: "",
    type: "document",
    status: "Active",
    mandatory: true,
    sectionId: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Fetch training sections
  const fetchTrainingSections = useCallback(async () => {
    try {
      // TODO: Replace with actual API call
      // const response = await trainingService.getSections();
      
      // Mock data for now
      const mockSections: TrainingSection[] = [
        {
          id: "ts1",
          title: "Onboarding Training",
          description: "Initial training for new agents",
          category: "Onboarding",
          status: "Active"
        },
        {
          id: "ts2",
          title: "Compliance Training",
          description: "TCPA and DNC compliance training",
          category: "Compliance",
          status: "Active"
        },
        {
          id: "ts3",
          title: "Product Knowledge",
          description: "Product and service information",
          category: "Product",
          status: "Active"
        }
      ];

      setTrainingSections(mockSections);
    } catch (error: any) {
      console.error("Failed to fetch training sections:", error);
      toast.error(error.message || "Failed to fetch training sections");
    }
  }, []);

  // Fetch material details
  const fetchMaterial = useCallback(async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await trainingService.getMaterial(materialId);
      
      // Mock data for now
      const mockMaterial: TrainingMaterial = {
        id: materialId,
        sectionId: "ts1",
        title: "Company Introduction Video",
        type: "video",
        fileUrl: "/videos/intro.mp4",
        fileSize: 52428800,
        duration: "15:30",
        status: "Active",
        mandatory: true
      };

      setMaterial(mockMaterial);
    } catch (error: any) {
      console.error("Failed to fetch material:", error);
      toast.error(error.message || "Failed to fetch material");
      router.push("/dnc/admin/training-management");
    } finally {
      setLoading(false);
    }
  }, [materialId, router]);

  useEffect(() => {
    fetchTrainingSections();
    fetchMaterial();
  }, [fetchTrainingSections, fetchMaterial]);

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    setUploadingFile(true);
    setUploadProgress(0);
    setSelectedFile(file);

    try {
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setUploadProgress(i);
      }

      // TODO: Replace with actual file upload API call
      // const response = await trainingService.uploadFile(file);
      // return response.fileUrl;

      const extension = file.name.split('.').pop();
      return `/uploads/${file.name}`;
    } catch (error: any) {
      console.error("Failed to upload file:", error);
      toast.error(error.message || "Failed to upload file");
      throw error;
    } finally {
      setUploadingFile(false);
      setUploadProgress(0);
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!material.title?.trim()) {
      newErrors.title = "Material title is required";
    }

    if (!material.sectionId) {
      newErrors.sectionId = "Training section is required";
    }

    if (!material.type) {
      newErrors.type = "Material type is required";
    }

    if (!material.fileUrl) {
      newErrors.fileUrl = "File is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle save
  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      // TODO: Replace with actual API call
      // await trainingService.updateMaterial(materialId, material);

      toast.success("Training material updated successfully");
      router.push("/dnc/admin/training-management");
    } catch (error: any) {
      console.error("Failed to update training material:", error);
      toast.error(error.message || "Failed to update training material");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[#1F56A3]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/dnc/admin/training-management")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Training Management
          </Button>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#1F56A3]/10 rounded-xl">
              <FileText className="w-6 h-6 text-[#1F56A3]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Edit Training Material</h1>
              <p className="text-muted-foreground">Update training material details</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <Card className="p-8">
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileText className="h-4 w-4 text-[#1F56A3]" />
                Material Title <span className="text-red-500">*</span>
              </label>
              <Input
                value={material.title || ""}
                onChange={(e) => setMaterial({ ...material, title: e.target.value })}
                placeholder="Enter material title"
                className={errors.title ? "border-red-500" : ""}
              />
              {errors.title && (
                <p className="text-xs text-red-500 mt-1">{errors.title}</p>
              )}
            </div>

            {/* Training Section */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                Training Section <span className="text-red-500">*</span>
              </label>
              <select
                value={material.sectionId || ""}
                onChange={(e) => setMaterial({ ...material, sectionId: e.target.value })}
                className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200 ${
                  errors.sectionId ? "border-red-500" : ""
                }`}
              >
                <option value="">Select section</option>
                {trainingSections.filter(s => s.status === "Active").map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.title}
                  </option>
                ))}
              </select>
              {errors.sectionId && (
                <p className="text-xs text-red-500 mt-1">{errors.sectionId}</p>
              )}
            </div>

            {/* Material Type */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileText className="h-4 w-4 text-[#1F56A3]" />
                Material Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { value: "document", icon: FileText, label: "Document", color: "blue" },
                  { value: "video", icon: Video, label: "Video", color: "purple" },
                  { value: "presentation", icon: Presentation, label: "Presentation", color: "orange" },
                  { value: "quiz", icon: CheckCircle2, label: "Quiz", color: "green" }
                ].map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setMaterial({ ...material, type: type.value as any })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      material.type === type.value
                        ? `border-${type.color}-500 bg-${type.color}-50`
                        : "border-border hover:border-[#1F56A3]/50"
                    }`}
                  >
                    <type.icon className={`w-6 h-6 mx-auto mb-2 ${
                      material.type === type.value ? `text-${type.color}-600` : "text-muted-foreground"
                    }`} />
                    <p className="text-sm font-medium">{type.label}</p>
                  </button>
                ))}
              </div>
              {errors.type && (
                <p className="text-xs text-red-500 mt-1">{errors.type}</p>
              )}
            </div>

            {/* File Upload */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <Upload className="h-4 w-4 text-[#1F56A3]" />
                File
              </label>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-[#1F56A3]/50 transition-colors">
                {material.fileUrl ? (
                  <div className="mb-4">
                    <div className="p-4 bg-green-50 rounded-xl inline-block mb-3">
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-sm font-medium text-foreground mb-1">
                      {selectedFile?.name || "Current file"}
                    </p>
                    <p className="text-xs text-muted-foreground mb-3">
                      {selectedFile 
                        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                        : `${((material.fileSize || 0) / (1024 * 1024)).toFixed(2)} MB`
                      }
                    </p>
                    <div className="flex gap-2 justify-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setMaterial({ ...material, fileUrl: "" });
                          setSelectedFile(null);
                        }}
                        className="text-red-500 border-red-200 hover:bg-red-50"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Remove File
                      </Button>
                      <label className="cursor-pointer">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <span>Replace File</span>
                        </Button>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(file).then((fileUrl) => {
                                setMaterial({ 
                                  ...material, 
                                  fileUrl,
                                  fileSize: file.size
                                });
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="p-4 bg-[#1F56A3]/5 rounded-xl inline-block mb-3">
                      <Upload className="w-8 h-8 text-[#1F56A3]" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Drag and drop a file here or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground mb-4">
                      Supports: PDF, DOCX, PPTX, MP4, JPG, PNG
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.jpg,.jpeg,.png"
                      className="w-full text-sm"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleFileUpload(file).then((fileUrl) => {
                            setMaterial({ 
                              ...material, 
                              fileUrl,
                              fileSize: file.size
                            });
                          });
                        }
                      }}
                    />
                    {uploadingFile && (
                      <div className="mt-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-[#1F56A3] h-2 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Uploading... {uploadProgress}%
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {errors.fileUrl && (
                <p className="text-xs text-red-500 mt-1">{errors.fileUrl}</p>
              )}
            </div>

            {/* Duration (for videos) */}
            {material.type === "video" && (
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <Clock className="h-4 w-4 text-[#1F56A3]" />
                  Duration
                </label>
                <Input
                  value={material.duration || ""}
                  onChange={(e) => setMaterial({ ...material, duration: e.target.value })}
                  placeholder="e.g., 15:30"
                />
              </div>
            )}

            {/* Mandatory */}
            <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-xl">
              <input
                type="checkbox"
                id="mandatory"
                checked={material.mandatory || false}
                onChange={(e) => setMaterial({ ...material, mandatory: e.target.checked })}
                className="w-5 h-5 rounded border-gray-300 text-[#1F56A3] focus:ring-[#1F56A3]"
              />
              <label htmlFor="mandatory" className="text-sm font-medium text-foreground">
                This material is mandatory for all agents
              </label>
            </div>

            {/* Status */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileText className="h-4 w-4 text-[#1F56A3]" />
                Status
              </label>
              <select
                value={material.status || "Active"}
                onChange={(e) => setMaterial({ ...material, status: e.target.value as "Active" | "Archived" })}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
              >
                <option value="Active">Active</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => router.push("/dnc/admin/training-management")}
                className="px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 px-6"
                disabled={uploadingFile}
              >
                {uploadingFile ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Update Material
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
