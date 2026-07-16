"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, Play, CheckCircle2, Clock, 
  ArrowLeft, User, Calendar, FileText, Download,
  AlertCircle, Lock, Star, Award, Flame
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";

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
  createdAt: string;
  updatedAt: string;
  uploadedBy: string;
}

// Training Progress Interface
interface TrainingProgress {
  materialId: string;
  sectionId: string;
  status: "not_started" | "in_progress" | "completed";
  completedAt?: string;
  progressPercentage: number;
  timeSpent: number; // in minutes
  lastAccessedAt: string;
}

export default function MaterialDetailsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [materialId, setMaterialId] = useState<string>("");
  const [material, setMaterial] = useState<TrainingMaterial | null>(null);
  const [progress, setProgress] = useState<TrainingProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [markingComplete, setMarkingComplete] = useState(false);

  useEffect(() => {
    // Extract materialId from URL
    const pathParts = window.location.pathname.split('/');
    const id = pathParts[pathParts.length - 1];
    setMaterialId(id);
  }, []);

  const fetchMaterialData = useCallback(async () => {
    if (!materialId) return;

    try {
      setLoading(true);

      // TODO: Replace with actual API calls
      // const [materialRes, progressRes] = await Promise.all([
      //   trainingService.getMaterial(materialId),
      //   trainingService.getMaterialProgress(materialId)
      // ]);

      // Mock data for standalone material
      const mockMaterial: TrainingMaterial = {
        id: materialId,
        sectionId: "",
        title: "Quick Tips for Better Performance",
        type: "video",
        fileUrl: "/videos/tips.mp4",
        fileSize: 15728640,
        duration: "8:45",
        status: "Active",
        mandatory: false,
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        uploadedBy: "Admin User"
      };

      // Mock progress data
      const mockProgress: TrainingProgress = {
        materialId: materialId,
        sectionId: "",
        status: "completed",
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        progressPercentage: 100,
        timeSpent: 9,
        lastAccessedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      };

      setMaterial(mockMaterial);
      setProgress(mockProgress);
    } catch (error: any) {
      console.error("Failed to fetch material data:", error);
      toast.error(error.message || "Failed to fetch material data");
    } finally {
      setLoading(false);
    }
  }, [materialId]);

  useEffect(() => {
    fetchMaterialData();
  }, [fetchMaterialData]);

  const handleMarkComplete = async () => {
    if (!material) return;

    try {
      setMarkingComplete(true);

      // TODO: Replace with actual API call
      // await trainingService.markMaterialComplete(material.id);

      toast.success("Material marked as complete");
      fetchMaterialData();
    } catch (error: any) {
      console.error("Failed to mark material as complete:", error);
      toast.error(error.message || "Failed to mark material as complete");
    } finally {
      setMarkingComplete(false);
    }
  };

  const handleStartMaterial = async () => {
    if (!material) return;

    try {
      // TODO: Replace with actual API call to track start
      // await trainingService.startMaterial(material.id);

      window.open(material.fileUrl, '_blank');
    } catch (error: any) {
      console.error("Failed to start material:", error);
      toast.error(error.message || "Failed to start material");
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  if (loading) {
    return <AdminPageLoader message="Loading material..." />;
  }

  if (!material) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Material Not Found</h2>
        <p className="text-muted-foreground mb-4">The requested training material could not be found.</p>
        <Button onClick={() => router.push("/dnc/agent/training")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Training
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/dnc/agent/training")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Training
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">{material.title}</h1>
          <p className="text-sm text-muted-foreground">
            {material.type.charAt(0).toUpperCase() + material.type.slice(1)} • {formatFileSize(material.fileSize)}
          </p>
        </div>
        {material.mandatory && (
          <div className="px-3 py-1 bg-[#BA2C2C] text-white rounded-full text-sm font-medium">
            Mandatory
          </div>
        )}
      </div>

      {/* Material Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Material Player/Viewer */}
          <Card className="overflow-hidden">
            <div className="relative aspect-video bg-gradient-to-br from-[#1F56A3] to-[#192B42] flex items-center justify-center">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTAtOHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bS0yIDB2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0tMiAwdjJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptMC00djJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptLTIgMHYyaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
              <div className="relative z-10 text-center">
                {material.type === "video" ? (
                  <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform" onClick={handleStartMaterial}>
                    <Play className="w-10 h-10 text-[#1F56A3] ml-1" />
                  </div>
                ) : (
                  <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform" onClick={handleStartMaterial}>
                    <FileText className="w-10 h-10 text-[#1F56A3]" />
                  </div>
                )}
                <p className="text-white/80 mt-4 text-sm">
                  {material.type === "video" ? "Click to play video" : "Click to open document"}
                </p>
              </div>
            </div>
          </Card>

          {/* Material Description */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">About This Material</h3>
            <p className="text-muted-foreground">
              This standalone training material provides essential information and skills to help you improve your performance. 
              Complete this material to enhance your knowledge and stay up-to-date with best practices.
            </p>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={handleStartMaterial}
              className="flex-1 bg-[#1F56A3] hover:bg-[#1F56A3]/90"
              disabled={progress?.status === "completed"}
            >
              {progress?.status === "completed" ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Completed
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start Material
                </>
              )}
            </Button>
            {progress?.status !== "completed" && (
              <Button
                onClick={handleMarkComplete}
                variant="outline"
                disabled={markingComplete}
              >
                {markingComplete ? (
                  <>
                    <Lock className="w-4 h-4 mr-2 animate-spin" />
                    Marking...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark Complete
                  </>
                )}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => window.open(material.fileUrl, '_blank')}
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Progress Card */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Your Progress</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className={`text-sm font-medium ${
                  progress?.status === "completed" 
                    ? "text-green-600" 
                    : progress?.status === "in_progress" 
                      ? "text-[#FFC20E]" 
                      : "text-muted-foreground"
                }`}>
                  {progress?.status === "completed" 
                    ? "Completed" 
                    : progress?.status === "in_progress" 
                      ? "In Progress" 
                      : "Not Started"
                  }
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Progress</span>
                <span className="text-sm font-medium text-foreground">
                  {progress?.progressPercentage || 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Time Spent</span>
                <span className="text-sm font-medium text-foreground">
                  {progress?.timeSpent || 0} min
                </span>
              </div>
              {progress?.completedAt && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Completed</span>
                  <span className="text-sm font-medium text-foreground">
                    {formatDistanceToNow(progress.completedAt)}
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* Material Info Card */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Material Info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Uploaded by</p>
                  <p className="text-sm font-medium text-foreground">{material.uploadedBy}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium text-foreground">{formatDistanceToNow(material.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="text-sm font-medium text-foreground">{material.duration || "N/A"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">File Size</p>
                  <p className="text-sm font-medium text-foreground">{formatFileSize(material.fileSize)}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Tips Card */}
          <Card className="p-6 bg-gradient-to-br from-[#FFC20E]/10 to-transparent border-2 border-[#FFC20E]/30">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-5 h-5 text-[#FFC20E]" />
              <h3 className="text-lg font-semibold text-foreground">Tips</h3>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-[#FFC20E]">•</span>
                Watch the entire material for best results
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#FFC20E]">•</span>
                Take notes on key points
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#FFC20E]">•</span>
                Apply what you learn in your daily work
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
