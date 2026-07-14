"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  FolderOpen, Upload, Play, ArrowLeft, Save, Loader2, X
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
  order: number;
  thumbnailUrl?: string;
  thumbnailType?: "image" | "video";
}

export default function EditSectionPage() {
  const router = useRouter();
  const params = useParams();
  const { tenant } = useTenant();
  const sectionId = params.id as string;

  // State
  const [section, setSection] = useState<Partial<TrainingSection>>({
    title: "",
    description: "",
    category: "",
    status: "Active",
    order: 1
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailProgress, setThumbnailProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch section details
  const fetchSection = useCallback(async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await trainingService.getSection(sectionId);
      
      // Mock data for now
      const mockSection: TrainingSection = {
        id: sectionId,
        title: "Onboarding Training",
        description: "Initial training for new agents joining the organization",
        category: "Onboarding",
        status: "Active",
        order: 1,
        thumbnailUrl: "/thumbnails/onboarding.jpg",
        thumbnailType: "image"
      };

      setSection(mockSection);
    } catch (error: any) {
      console.error("Failed to fetch section:", error);
      toast.error(error.message || "Failed to fetch section");
      router.push("/dnc/admin/training-management");
    } finally {
      setLoading(false);
    }
  }, [sectionId, router]);

  useEffect(() => {
    fetchSection();
  }, [fetchSection]);

  // Handle thumbnail upload
  const handleThumbnailUpload = async (file: File) => {
    setUploadingThumbnail(true);
    setThumbnailProgress(0);

    try {
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setThumbnailProgress(i);
      }

      // TODO: Replace with actual file upload API call
      // const response = await trainingService.uploadThumbnail(file);
      // return response.thumbnailUrl;

      const isVideo = file.type.startsWith('video/');
      const extension = isVideo ? '.mp4' : '.jpg';
      return `/thumbnails/${file.name.replace(/\.[^/.]+$/, "")}${extension}`;
    } catch (error: any) {
      console.error("Failed to upload thumbnail:", error);
      toast.error(error.message || "Failed to upload thumbnail");
      throw error;
    } finally {
      setUploadingThumbnail(false);
      setThumbnailProgress(0);
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!section.title?.trim()) {
      newErrors.title = "Section title is required";
    }

    if (!section.description?.trim()) {
      newErrors.description = "Description is required";
    }

    if (!section.category?.trim()) {
      newErrors.category = "Category is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle save
  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      // TODO: Replace with actual API call
      // await trainingService.updateSection(sectionId, section);

      toast.success("Training section updated successfully");
      router.push("/dnc/admin/training-management");
    } catch (error: any) {
      console.error("Failed to update training section:", error);
      toast.error(error.message || "Failed to update training section");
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
              <FolderOpen className="w-6 h-6 text-[#1F56A3]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Edit Training Section</h1>
              <p className="text-muted-foreground">Update section details and thumbnail</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <Card className="p-8">
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                Section Title <span className="text-red-500">*</span>
              </label>
              <Input
                value={section.title || ""}
                onChange={(e) => setSection({ ...section, title: e.target.value })}
                placeholder="Enter section title"
                className={errors.title ? "border-red-500" : ""}
              />
              {errors.title && (
                <p className="text-xs text-red-500 mt-1">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={section.description || ""}
                onChange={(e) => setSection({ ...section, description: e.target.value })}
                placeholder="Enter section description"
                rows={4}
                className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200 ${
                  errors.description ? "border-red-500" : ""
                }`}
              />
              {errors.description && (
                <p className="text-xs text-red-500 mt-1">{errors.description}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={section.category || ""}
                onChange={(e) => setSection({ ...section, category: e.target.value })}
                className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200 ${
                  errors.category ? "border-red-500" : ""
                }`}
              >
                <option value="">Select category</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Compliance">Compliance</option>
                <option value="Product">Product</option>
                <option value="Sales">Sales</option>
                <option value="Skills">Skills</option>
                <option value="Other">Other</option>
              </select>
              {errors.category && (
                <p className="text-xs text-red-500 mt-1">{errors.category}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                Status
              </label>
              <select
                value={section.status || "Active"}
                onChange={(e) => setSection({ ...section, status: e.target.value as "Active" | "Archived" })}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
              >
                <option value="Active">Active</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            {/* Thumbnail Upload */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <Upload className="h-4 w-4 text-[#1F56A3]" />
                Thumbnail (Image/Video)
              </label>
              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-[#1F56A3]/50 transition-colors">
                {section.thumbnailUrl ? (
                  <div className="mb-4">
                    {section.thumbnailType === "video" ? (
                      <div className="relative w-full h-48 bg-black rounded-lg overflow-hidden">
                        <video 
                          className="w-full h-full object-cover"
                          poster={section.thumbnailUrl}
                        >
                          <source src={section.thumbnailUrl} type="video/mp4" />
                        </video>
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play className="w-12 h-12 text-white" />
                        </div>
                      </div>
                    ) : (
                      <img 
                        src={section.thumbnailUrl} 
                        alt="Thumbnail"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex gap-2 justify-center mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSection({ ...section, thumbnailUrl: undefined, thumbnailType: undefined });
                        }}
                        className="text-red-500 border-red-200 hover:bg-red-50"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Remove Thumbnail
                      </Button>
                      <label className="cursor-pointer">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <span>Replace Thumbnail</span>
                        </Button>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleThumbnailUpload(file).then((thumbnailUrl) => {
                                const isVideo = file.type.startsWith('video/');
                                setSection({ 
                                  ...section, 
                                  thumbnailUrl, 
                                  thumbnailType: isVideo ? "video" : "image" 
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
                      Upload image or video thumbnail
                    </p>
                    <p className="text-xs text-muted-foreground mb-4">
                      Supports: JPG, PNG, GIF, MP4
                    </p>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="w-full text-sm"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleThumbnailUpload(file).then((thumbnailUrl) => {
                            const isVideo = file.type.startsWith('video/');
                            setSection({ 
                              ...section, 
                              thumbnailUrl, 
                              thumbnailType: isVideo ? "video" : "image" 
                            });
                          });
                        }
                      }}
                    />
                    {uploadingThumbnail && (
                      <div className="mt-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-[#1F56A3] h-2 rounded-full transition-all"
                            style={{ width: `${thumbnailProgress}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Uploading... {thumbnailProgress}%
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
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
                disabled={uploadingThumbnail}
              >
                {uploadingThumbnail ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Update Section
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
