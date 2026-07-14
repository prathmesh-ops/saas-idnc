"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  Play, FileText, CheckCircle2, Clock, 
  ChevronRight, Video, Download, 
  AlertCircle, Loader2, Lock, Volume2, Maximize, X, ArrowLeft, User, List
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";

// Training Section Interface
interface TrainingSection {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "Active" | "Archived";
  order: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  trainingCount: number;
}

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

export default function TrainingSectionPage() {
  const router = useRouter();
  const params = useParams();
  const { tenant } = useTenant();
  const sectionId = params.sectionId as string;

  // State
  const [currentSection, setCurrentSection] = useState<TrainingSection | null>(null);
  const [trainingMaterials, setTrainingMaterials] = useState<TrainingMaterial[]>([]);
  const [trainingProgress, setTrainingProgress] = useState<TrainingProgress[]>([]);
  const [currentMaterial, setCurrentMaterial] = useState<TrainingMaterial | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch training data
  const fetchTrainingData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Mock data for section
      const mockSection: TrainingSection = {
        id: sectionId,
        title: "Onboarding Training",
        description: "Initial training for new agents joining the organization. This section covers company policies, compliance requirements, and essential skills needed for success.",
        category: "Onboarding",
        status: "Active",
        order: 1,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: "Admin User",
        trainingCount: 5
      };
      
      setCurrentSection(mockSection);
      
      // Mock data for materials
      const mockMaterials: TrainingMaterial[] = [
        {
          id: "tm1",
          sectionId: sectionId,
          title: "Company Introduction Video",
          type: "video",
          fileUrl: "/videos/intro.mp4",
          fileSize: 52428800,
          duration: "15:30",
          status: "Active",
          mandatory: true,
          createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          uploadedBy: "Admin User"
        },
        {
          id: "tm2",
          sectionId: sectionId,
          title: "Employee Handbook",
          type: "document",
          fileUrl: "/docs/handbook.pdf",
          fileSize: 2097152,
          status: "Active",
          mandatory: true,
          createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          uploadedBy: "HR Team"
        },
        {
          id: "tm3",
          sectionId: sectionId,
          title: "TCPA Compliance Guide",
          type: "presentation",
          fileUrl: "/presentations/tcpa.pptx",
          fileSize: 10485760,
          status: "Active",
          mandatory: true,
          createdAt: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
          uploadedBy: "Compliance Team"
        },
        {
          id: "tm4",
          sectionId: sectionId,
          title: "DNC Regulations Quiz",
          type: "quiz",
          fileUrl: "/quizzes/dnc-quiz.json",
          fileSize: 524288,
          status: "Active",
          mandatory: true,
          createdAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          uploadedBy: "Compliance Team"
        },
        {
          id: "tm5",
          sectionId: sectionId,
          title: "Product Overview",
          type: "video",
          fileUrl: "/videos/product.mp4",
          fileSize: 73400320,
          duration: "20:15",
          status: "Active",
          mandatory: false,
          createdAt: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
          uploadedBy: "Product Team"
        }
      ];

      // Mock data for progress
      const mockProgress: TrainingProgress[] = [
        {
          materialId: "tm1",
          sectionId: sectionId,
          status: "completed",
          completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          progressPercentage: 100,
          timeSpent: 15,
          lastAccessedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm2",
          sectionId: sectionId,
          status: "in_progress",
          progressPercentage: 45,
          timeSpent: 8,
          lastAccessedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm3",
          sectionId: sectionId,
          status: "not_started",
          progressPercentage: 0,
          timeSpent: 0,
          lastAccessedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm4",
          sectionId: sectionId,
          status: "not_started",
          progressPercentage: 0,
          timeSpent: 0,
          lastAccessedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm5",
          sectionId: sectionId,
          status: "not_started",
          progressPercentage: 0,
          timeSpent: 0,
          lastAccessedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      setTrainingMaterials(mockMaterials);
      setTrainingProgress(mockProgress);
      
      // Set first material as current if none selected
      if (!currentMaterial && mockMaterials.length > 0) {
        setCurrentMaterial(mockMaterials[0]);
      }
    } catch (error: any) {
      console.error("Failed to fetch training data:", error);
      toast.error(error.message || "Failed to fetch training data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrainingData();
  }, [fetchTrainingData]);

  // Get material progress
  const getMaterialProgress = (materialId: string) => {
    return trainingProgress.find(p => p.materialId === materialId);
  };


  // Handle material click
  const handleMaterialClick = (material: TrainingMaterial) => {
    setCurrentMaterial(material);

    // Update progress to in_progress
    const existingProgress = getMaterialProgress(material.id);
    if (existingProgress?.status === "not_started") {
      const updatedProgress = trainingProgress.map(p =>
        p.materialId === material.id
          ? { ...p, status: "in_progress" as const, lastAccessedAt: new Date().toISOString() }
          : p
      );
      setTrainingProgress(updatedProgress);
    }
  };

  // Mark material as complete
  const handleMarkComplete = async (materialId: string) => {
    try {
      const updatedProgress = trainingProgress.map(p =>
        p.materialId === materialId
          ? {
              ...p,
              status: "completed" as const,
              progressPercentage: 100,
              completedAt: new Date().toISOString(),
              lastAccessedAt: new Date().toISOString()
            }
          : p
      );
      setTrainingProgress(updatedProgress);
      toast.success("Training material marked as complete!");
    } catch (error: any) {
      console.error("Failed to mark complete:", error);
      toast.error(error.message || "Failed to mark as complete");
    }
  };

  // Get current section materials
  const sectionMaterials = trainingMaterials.filter(m => m.sectionId === sectionId && m.status === "Active");

  if (loading) {
    return <AdminPageLoader message="Loading training..." />;
  }


  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Section Header - Full Width (Series Style) */}
      {currentSection && (
        <div className="bg-muted/50 p-6 border-b">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start gap-4 mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/dnc/agent/training")}
              >
                <ArrowLeft className="w-4 h-4" />Back
              </Button>
            </div>
            <div className="flex gap-6 items-start">
              {/* Section Thumbnail */}
              <div className="flex-shrink-0 w-48 h-32 rounded-xl bg-gradient-to-br from-[#1F56A3] to-[#192B42] flex items-center justify-center overflow-hidden relative border border-border">
                <Play className="w-12 h-12 text-white/80" />
              </div>
              
              {/* Section Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h2 className="text-2xl font-semibold text-foreground mb-2">{currentSection.title}</h2>
                    <div className="flex items-center gap-2">
                      <span className="inline-block px-3 py-1 text-xs rounded-full bg-[#1F56A3]/10 text-[#1F56A3]">
                        {currentSection.category}
                      </span>
                      {sectionMaterials.some(m => m.mandatory) && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-[#BA2C2C]/10 text-[#BA2C2C]">
                          <AlertCircle className="w-3 h-3" />
                          Mandatory
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4 max-w-3xl">{currentSection.description}</p>
                <div className="flex items-center gap-6 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {currentSection.createdBy}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDistanceToNow(currentSection.updatedAt)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" />
                    {sectionMaterials.length} materials
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - YouTube Style */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left - Video Player / Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-4">
            {currentMaterial ? (
              <>
                {/* Video Player / Content Viewer */}
                <div className="mb-4">
                  {currentMaterial.type === "video" && (
                    <div className="aspect-video bg-black rounded-xl overflow-hidden relative shadow-2xl">
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20">
                        <div className="text-center">
                          <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-white/20 transition-colors cursor-pointer">
                            <Play className="w-12 h-12 text-white ml-1" />
                          </div>
                          <p className="text-white/80 font-medium text-lg">Click to play video</p>
                          <p className="text-white/60 text-sm mt-2">{currentMaterial.duration}</p>
                        </div>
                      </div>
                      {/* YouTube-style controls */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <Play className="w-5 h-5 text-white cursor-pointer hover:scale-110 transition-transform" />
                          <div className="flex-1 h-1 bg-white/30 rounded-full cursor-pointer group">
                            <div className="h-full w-1/3 bg-[#FF0000] rounded-full relative">
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#FF0000] rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </div>
                          <span className="text-white text-xs font-medium">5:15 / 15:30</span>
                          <div className="flex items-center gap-3 ml-4">
                            <Volume2 className="w-5 h-5 text-white cursor-pointer hover:scale-110 transition-transform" />
                            <Maximize className="w-5 h-5 text-white cursor-pointer hover:scale-110 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {currentMaterial.type === "document" && (
                    <div className="border-2 border-dashed rounded-xl p-16 text-center bg-muted/20">
                      <FileText className="w-24 h-24 text-muted-foreground mx-auto mb-4" />
                      <h4 className="text-xl font-semibold text-foreground mb-2">Document Viewer</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        {(currentMaterial.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <Button className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 gap-2">
                        <Download className="w-4 h-4" />
                        Download Document
                      </Button>
                    </div>
                  )}
                  
                  {currentMaterial.type === "presentation" && (
                    <div className="border-2 border-dashed rounded-xl p-16 text-center bg-muted/20">
                      <FileText className="w-24 h-24 text-muted-foreground mx-auto mb-4" />
                      <h4 className="text-xl font-semibold text-foreground mb-2">Presentation Viewer</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        {(currentMaterial.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <Button className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 gap-2">
                        <Download className="w-4 h-4" />
                        Download Presentation
                      </Button>
                    </div>
                  )}
                  
                  {currentMaterial.type === "quiz" && (
                    <div className="border-2 border-dashed rounded-xl p-16 text-center bg-muted/20">
                      <CheckCircle2 className="w-24 h-24 text-muted-foreground mx-auto mb-4" />
                      <h4 className="text-xl font-semibold text-foreground mb-2">Knowledge Quiz</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Test your understanding of the material
                      </p>
                      <Button className="bg-[#1F56A3] hover:bg-[#1F56A3]/90">
                        Start Quiz
                      </Button>
                    </div>
                  )}
                </div>

                {/* Material Info */}
                <div className="bg-background rounded-xl p-6 border">
                  <h2 className="text-xl font-semibold text-foreground mb-2">{currentMaterial.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {currentMaterial.uploadedBy}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDistanceToNow(currentMaterial.createdAt)}
                    </span>
                    {currentMaterial.duration && (
                      <span className="flex items-center gap-1">
                        <Video className="w-4 h-4" />
                        {currentMaterial.duration}
                      </span>
                    )}
                  </div>
                  {currentMaterial.mandatory && (
                    <span className="inline-block px-3 py-1 text-xs rounded-full bg-[#BA2C2C]/10 text-[#BA2C2C] font-medium mb-4">
                      Mandatory
                    </span>
                  )}
                  
                  {/* Mark Complete Button */}
                  {getMaterialProgress(currentMaterial.id)?.status !== "completed" && (
                    <Button
                      onClick={() => handleMarkComplete(currentMaterial.id)}
                      className="bg-[#1F56A3] hover:bg-[#1F56A3]/90"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Mark as Complete
                    </Button>
                  )}
                  
                  {getMaterialProgress(currentMaterial.id)?.status === "completed" && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-medium">Completed</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No material selected</p>
              </div>
            )}
          </div>
        </div>

        {/* Right - Playlist Sidebar */}
        <div className="w-96 border-l bg-background overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <List className="w-4 h-4" />
                Course Content
              </h3>
              <span className="text-xs text-muted-foreground">
                {sectionMaterials.filter(m => getMaterialProgress(m.id)?.status === "completed").length}/{sectionMaterials.length} completed
              </span>
            </div>
            
            <div className="space-y-2">
              {sectionMaterials.map((material, index) => {
                const progress = getMaterialProgress(material.id);
                const isCompleted = progress?.status === "completed";
                const isInProgress = progress?.status === "in_progress";
                const isCurrent = currentMaterial?.id === material.id;
                
                return (
                  <div
                    key={material.id}
                    className={`p-3 rounded-lg cursor-pointer transition-all border ${
                      isCurrent 
                        ? "bg-[#1F56A3] text-white border-[#1F56A3]" 
                        : "bg-background hover:bg-muted/50 border-transparent"
                    }`}
                    onClick={() => handleMaterialClick(material)}
                  >
                    <div className="flex gap-3">
                      {/* Thumbnail / Number */}
                      <div className={`flex-shrink-0 w-32 h-20 rounded-lg flex items-center justify-center ${
                        isCurrent ? "bg-white/20" : "bg-muted"
                      }`}>
                        {material.type === "video" ? (
                          <div className="text-center">
                            <Play className={`w-6 h-6 mx-auto mb-1 ${isCurrent ? "text-white" : "text-muted-foreground"}`} />
                            <span className={`text-xs ${isCurrent ? "text-white/80" : "text-muted-foreground"}`}>
                              {material.duration}
                            </span>
                          </div>
                        ) : (
                          <span className={`text-2xl font-bold ${isCurrent ? "text-white" : "text-muted-foreground"}`}>
                            {index + 1}
                          </span>
                        )}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium line-clamp-2 mb-1 ${
                          isCurrent ? "text-white" : "text-foreground"
                        }`}>
                          {material.title}
                        </p>
                        <div className="flex items-center gap-2">
                          {material.type === "video" && (
                            <Video className={`w-3 h-3 ${isCurrent ? "text-white/70" : "text-muted-foreground"}`} />
                          )}
                          {material.type === "document" && (
                            <FileText className={`w-3 h-3 ${isCurrent ? "text-white/70" : "text-muted-foreground"}`} />
                          )}
                          {material.type === "presentation" && (
                            <FileText className={`w-3 h-3 ${isCurrent ? "text-white/70" : "text-muted-foreground"}`} />
                          )}
                          {material.type === "quiz" && (
                            <CheckCircle2 className={`w-3 h-3 ${isCurrent ? "text-white/70" : "text-muted-foreground"}`} />
                          )}
                          <span className={`text-xs ${isCurrent ? "text-white/70" : "text-muted-foreground"}`}>
                            {(material.fileSize / (1024 * 1024)).toFixed(2)} MB
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {isCompleted ? (
                            <span className={`text-xs flex items-center gap-1 ${isCurrent ? "text-white" : "text-green-600"}`}>
                              <CheckCircle2 className="w-3 h-3" />
                              Completed
                            </span>
                          ) : isInProgress ? (
                            <span className={`text-xs flex items-center gap-1 ${isCurrent ? "text-white" : "text-[#FFC20E]"}`}>
                              <Clock className="w-3 h-3" />
                              {progress?.progressPercentage}%
                            </span>
                          ) : (
                            <span className={`text-xs flex items-center gap-1 ${isCurrent ? "text-white/70" : "text-muted-foreground"}`}>
                              <Lock className="w-3 h-3" />
                              Not started
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
