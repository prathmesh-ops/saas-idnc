"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  BookOpen, Play, Clock, 
  ArrowLeft, User, Calendar, FileText, Download,
  AlertCircle, Lock, Users, Edit, Trash2, Eye
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";

// Training Material Interface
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
  visibility: "admin" | "everyone";
  createdAt: string;
  updatedAt: string;
  uploadedBy: string;
}

export default function AdminContentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { tenant } = useTenant();
  const contentId = params.contentId as string;

  const [material, setMaterial] = useState<TrainingMaterial | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const fetchMaterialData = useCallback(async () => {
    try {
      setLoading(true);

      // TODO: Replace with actual API call
      // const materialRes = await trainingService.getMaterial(contentId);

      // Mock data for content
      const mockMaterial: TrainingMaterial = {
        id: contentId,
        sectionId: "ts1",
        title: "Company Introduction Video",
        type: "video",
        fileUrl: "/videos/intro.mp4",
        fileSize: 52428800,
        duration: "15:30",
        status: "Active",
        mandatory: true,
        visibility: "everyone",
        createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        uploadedBy: "Admin User"
      };

      setMaterial(mockMaterial);
    } catch (error: any) {
      console.error("Failed to fetch content data:", error);
      toast.error(error.message || "Failed to load content details");
    } finally {
      setLoading(false);
    }
  }, [contentId]);

  useEffect(() => {
    fetchMaterialData();
  }, [fetchMaterialData]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this content? This action cannot be undone.")) {
      return;
    }

    try {
      setDeleting(true);
      // TODO: Replace with actual API call
      // await trainingService.deleteMaterial(contentId);
      toast.success("Content deleted successfully");
      router.push("/dnc/admin/training-management");
    } catch (error: any) {
      console.error("Failed to delete content:", error);
      toast.error(error.message || "Failed to delete content");
    } finally {
      setDeleting(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Play className="w-5 h-5" />;
      case "document":
        return <FileText className="w-5 h-5" />;
      case "presentation":
        return <BookOpen className="w-5 h-5" />;
      case "quiz":
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  if (loading) {
    return <AdminPageLoader message="Loading content details..." />;
  }

  if (!material) {
    return (
      <DashboardLayout
        title="Content Not Found"
        subtitle="The requested content could not be found"
        sidebar={<AdminSidebar activeView="training-management" />}
      >
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Content not found</p>
          <Button
            onClick={() => router.push("/dnc/admin/training-management")}
            className="mt-4"
          >
            Back to Training Management
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={material.title}
      subtitle={material.type.charAt(0).toUpperCase() + material.type.slice(1)}
      sidebar={<AdminSidebar activeView="training-management" />}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Actions */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex-1" />
          <Button
            variant="outline"
            onClick={() => window.open(material.fileUrl, '_blank')}
          >
            <Eye className="w-4 h-4 mr-2" />
            View File
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/dnc/admin/training-management/edit/${material.id}`)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="outline"
            onClick={handleDelete}
            disabled={deleting}
            className="text-red-500 border-red-200 hover:bg-red-50"
          >
            {deleting ? (
              <>
                <Lock className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </>
            )}
          </Button>
        </div>

        {/* Content Overview */}
        <Card className="p-6">
          <div className="flex gap-6">
            {/* Icon Preview */}
            <div className="flex-shrink-0 w-48 h-40 bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 rounded-lg flex items-center justify-center">
              <div className="p-6 bg-white rounded-full shadow-md">
                {getMaterialIcon(material.type)}
              </div>
            </div>

            {/* Content Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-2">{material.title}</h2>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      material.status === "Active" 
                        ? "bg-green-100 text-green-800" 
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {material.status}
                    </span>
                    <span className="px-2 py-1 text-xs rounded-full bg-[#1F56A3]/10 text-[#1F56A3] capitalize">
                      {material.type}
                    </span>
                    {material.mandatory && (
                      <span className="px-2 py-1 text-xs rounded-full bg-[#BA2C2C] text-white">
                        Mandatory
                      </span>
                    )}
                    <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 ${
                      material.visibility === "admin"
                        ? "bg-[#BA2C2C]/10 text-[#BA2C2C]"
                        : "bg-[#1F56A3]/10 text-[#1F56A3]"
                    }`}>
                      {material.visibility === "admin" ? (
                        <><Lock className="w-3 h-3" /> Admin Only</>
                      ) : (
                        <><Users className="w-3 h-3" /> Everyone</>
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">File Size</p>
                  <p className="text-sm font-medium">{formatFileSize(material.fileSize)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="text-sm font-medium">{material.duration || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Uploaded By</p>
                  <p className="text-sm font-medium">{material.uploadedBy}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{formatDistanceToNow(material.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* File Preview */}
        <Card className="overflow-hidden">
          <div className="relative aspect-video bg-gradient-to-br from-[#1F56A3] to-[#192B42] flex items-center justify-center">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTAtOHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bS0yIDB2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0tMiAwdjJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptMC00djJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptLTIgMHYyaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
            <div className="relative z-10 text-center">
              {material.type === "video" ? (
                <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform" onClick={() => window.open(material.fileUrl, '_blank')}>
                  <Play className="w-10 h-10 text-[#1F56A3] ml-1" />
                </div>
              ) : (
                <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform" onClick={() => window.open(material.fileUrl, '_blank')}>
                  <FileText className="w-10 h-10 text-[#1F56A3]" />
                </div>
              )}
              <p className="text-white/80 mt-4 text-sm">
                {material.type === "video" ? "Click to play video" : "Click to open file"}
              </p>
            </div>
          </div>
        </Card>

        {/* Additional Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">File Information</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">File URL</p>
                  <p className="text-sm font-medium text-foreground truncate">{material.fileUrl}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-sm font-medium text-foreground">{formatDistanceToNow(material.updatedAt)}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Actions</h3>
            <div className="space-y-3">
              <Button
                onClick={() => window.open(material.fileUrl, '_blank')}
                className="w-full bg-[#1F56A3] hover:bg-[#1F56A3]/90"
              >
                <Eye className="w-4 h-4 mr-2" />
                View File
              </Button>
              <Button
                onClick={() => window.open(material.fileUrl, '_blank')}
                variant="outline"
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Download File
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
