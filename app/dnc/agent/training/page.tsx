"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, Play, FileText, CheckCircle2, Clock, 
  ChevronRight, ChevronDown, Video, Download, 
  AlertCircle, Trophy, Target, TrendingUp, Filter,
  Search, Loader2, Lock, Unlock, Star, Award, Flame,
  Volume2, Maximize, X, Shield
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

export default function AgentTrainingPage() {
  const router = useRouter();
  const { tenant } = useTenant();

  // State
  const [trainingSections, setTrainingSections] = useState<TrainingSection[]>([]);
  const [trainingMaterials, setTrainingMaterials] = useState<TrainingMaterial[]>([]);
  const [trainingProgress, setTrainingProgress] = useState<TrainingProgress[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "completed">("all");
  const [loading, setLoading] = useState(true);
  const [currentMaterial, setCurrentMaterial] = useState<TrainingMaterial | null>(null);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);

  // Fetch training data
  const fetchTrainingData = useCallback(async () => {
    try {
      setLoading(true);
      
      // TODO: Replace with actual API calls
      // const [sectionsRes, materialsRes, progressRes] = await Promise.all([
      //   trainingService.getSections(),
      //   trainingService.getMaterials(),
      //   trainingService.getProgress()
      // ]);

      // Mock data for sections
      const mockSections: TrainingSection[] = [
        {
          id: "ts1",
          title: "Onboarding Training",
          description: "Initial training for new agents joining the organization",
          category: "Onboarding",
          status: "Active",
          order: 1,
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: "Admin User",
          trainingCount: 5
        },
        {
          id: "ts2",
          title: "Compliance Training",
          description: "TCPA and DNC compliance training modules",
          category: "Compliance",
          status: "Active",
          order: 2,
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: "Compliance Team",
          trainingCount: 8
        },
        {
          id: "ts3",
          title: "Product Knowledge",
          description: "Product and service information training",
          category: "Product",
          status: "Active",
          order: 3,
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: "Product Team",
          trainingCount: 3
        }
      ];

      // Mock data for materials
      const mockMaterials: TrainingMaterial[] = [
        {
          id: "tm1",
          sectionId: "ts1",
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
          sectionId: "ts1",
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
          sectionId: "ts2",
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
          sectionId: "ts2",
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
          sectionId: "ts3",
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
          sectionId: "ts1",
          status: "completed",
          completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          progressPercentage: 100,
          timeSpent: 15,
          lastAccessedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm2",
          sectionId: "ts1",
          status: "in_progress",
          progressPercentage: 45,
          timeSpent: 8,
          lastAccessedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm3",
          sectionId: "ts2",
          status: "not_started",
          progressPercentage: 0,
          timeSpent: 0,
          lastAccessedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm4",
          sectionId: "ts2",
          status: "not_started",
          progressPercentage: 0,
          timeSpent: 0,
          lastAccessedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          materialId: "tm5",
          sectionId: "ts3",
          status: "not_started",
          progressPercentage: 0,
          timeSpent: 0,
          lastAccessedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      setTrainingSections(mockSections);
      setTrainingMaterials(mockMaterials);
      setTrainingProgress(mockProgress);

      // Expand first section by default
      if (mockSections.length > 0) {
        setExpandedSections(new Set([mockSections[0].id]));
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

  // Toggle section expansion
  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Get material progress
  const getMaterialProgress = (materialId: string) => {
    return trainingProgress.find(p => p.materialId === materialId);
  };

  // Get section progress
  const getSectionProgress = (sectionId: string) => {
    const sectionMaterials = trainingMaterials.filter(m => m.sectionId === sectionId && m.status === "Active");
    const completedCount = sectionMaterials.filter(m => {
      const progress = getMaterialProgress(m.id);
      return progress?.status === "completed";
    }).length;
    
    return {
      total: sectionMaterials.length,
      completed: completedCount,
      percentage: sectionMaterials.length > 0 ? Math.round((completedCount / sectionMaterials.length) * 100) : 0
    };
  };

  // Handle material click
  const handleMaterialClick = (material: TrainingMaterial) => {
    setCurrentMaterial(material);
    setMaterialModalOpen(true);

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
      // TODO: Replace with actual API call
      // await trainingService.markComplete(materialId);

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

  // Filter sections based on search
  const filteredSections = trainingSections.filter(section => {
    const matchesSearch = section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         section.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === "all") return matchesSearch;
    
    const sectionProgress = getSectionProgress(section.id);
    if (filterStatus === "completed") return matchesSearch && sectionProgress.percentage === 100;
    if (filterStatus === "pending") return matchesSearch && sectionProgress.percentage < 100;
    
    return matchesSearch;
  });

  // Calculate overall stats
  const overallStats = {
    totalMaterials: trainingMaterials.filter(m => m.status === "Active").length,
    completedMaterials: trainingProgress.filter(p => p.status === "completed").length,
    inProgressMaterials: trainingProgress.filter(p => p.status === "in_progress").length,
    mandatoryCompleted: trainingMaterials.filter(m => m.status === "Active" && m.mandatory).filter(m => {
      const progress = getMaterialProgress(m.id);
      return progress?.status === "completed";
    }).length,
    totalMandatory: trainingMaterials.filter(m => m.status === "Active" && m.mandatory).length,
    overallProgress: trainingMaterials.filter(m => m.status === "Active").length > 0
      ? Math.round((trainingProgress.filter(p => p.status === "completed").length / trainingMaterials.filter(m => m.status === "Active").length) * 100)
      : 0
  };

  // Get last accessed material for continue learning
  const lastAccessedMaterial = trainingProgress
    .filter(p => p.status !== "completed")
    .sort((a, b) => new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime())[0];
  const continueMaterial = lastAccessedMaterial 
    ? trainingMaterials.find(m => m.id === lastAccessedMaterial.materialId) 
    : null;

  if (loading) {
    return <AdminPageLoader message="Loading training..." />;
  }

  return (
    <div className="space-y-6">
      {/* Hero Section with Progress */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#1F56A3] via-[#192B42] to-[#1F56A3] rounded-2xl p-6 sm:p-8">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTAtOHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bS0yIDB2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0wIDR2Mmgydi0yaC0yem0tMiAwdjJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptMC00djJoMnYtMmgtMnptMCA0djJoMnYtMmgtMnptLTIgMHYyaDJ2LTJoLTJ6bTAgNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-[#FFC20E]" />
                <span className="text-[#FFC20E] text-sm font-semibold uppercase tracking-wider">Keep Learning!</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                {overallStats.overallProgress === 100 ? "🎉 All Training Complete!" : "My Training Dashboard"}
              </h1>
              <p className="text-white/80 text-sm sm:text-base mb-4">
                {overallStats.overallProgress === 100 
                  ? "Congratulations! You've completed all your training modules."
                  : "Continue your learning journey and stay compliant with the latest regulations."
                }
              </p>
              
              {continueMaterial && overallStats.overallProgress < 100 && (
                <Button
                  onClick={() => handleMaterialClick(continueMaterial)}
                  className="bg-[#FFC20E] hover:bg-[#FFC20E]/90 text-[#192B42] font-semibold"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Continue Learning: {continueMaterial.title}
                </Button>
              )}
            </div>
            
            {/* Circular Progress */}
            <div className="flex-shrink-0">
              <div className="relative w-32 h-32 sm:w-40 sm:h-40">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - overallStats.overallProgress / 100)}`}
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FFC20E" />
                      <stop offset="100%" stopColor="#1F56A3" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl sm:text-4xl font-bold text-white">
                    {overallStats.overallProgress}%
                  </span>
                  <span className="text-white/70 text-xs sm:text-sm">Complete</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-5 bg-gradient-to-br from-[#1F56A3]/5 to-transparent hover:shadow-lg transition-all duration-300 border-2 border-[#1F56A3]/20 hover:border-[#1F56A3]/40">
          <div className="flex flex-col items-center text-center">
            <div className="p-3 bg-[#1F56A3]/10 rounded-xl mb-3">
              <TrendingUp className="w-6 h-6 text-[#1F56A3]" />
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{overallStats.overallProgress}%</p>
            <p className="text-xs text-muted-foreground font-medium">Overall Progress</p>
          </div>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-green-500/5 to-transparent hover:shadow-lg transition-all duration-300 border-2 border-green-500/20 hover:border-green-500/40">
          <div className="flex flex-col items-center text-center">
            <div className="p-3 bg-green-500/10 rounded-xl mb-3">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{overallStats.completedMaterials}</p>
            <p className="text-xs text-muted-foreground font-medium">Completed</p>
          </div>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-[#FFC20E]/5 to-transparent hover:shadow-lg transition-all duration-300 border-2 border-[#FFC20E]/20 hover:border-[#FFC20E]/40">
          <div className="flex flex-col items-center text-center">
            <div className="p-3 bg-[#FFC20E]/10 rounded-xl mb-3">
              <Clock className="w-6 h-6 text-[#FFC20E]" />
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{overallStats.inProgressMaterials}</p>
            <p className="text-xs text-muted-foreground font-medium">In Progress</p>
          </div>
        </Card>
        <Card className="p-5 bg-gradient-to-br from-[#BA2C2C]/5 to-transparent hover:shadow-lg transition-all duration-300 border-2 border-[#BA2C2C]/20 hover:border-[#BA2C2C]/40">
          <div className="flex flex-col items-center text-center">
            <div className="p-3 bg-[#BA2C2C]/10 rounded-xl mb-3">
              <Target className="w-6 h-6 text-[#BA2C2C]" />
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{overallStats.mandatoryCompleted}/{overallStats.totalMandatory}</p>
            <p className="text-xs text-muted-foreground font-medium">Mandatory</p>
          </div>
        </Card>
      </div>

      {/* Achievements Section */}
      {overallStats.completedMaterials > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#FFC20E]" />
            Achievements
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {/* First Course Badge */}
            {overallStats.completedMaterials >= 1 && (
              <Card className="p-4 text-center bg-gradient-to-br from-[#FFC20E]/10 to-transparent border-2 border-[#FFC20E]/30 hover:shadow-lg transition-all duration-300 group">
                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#FFC20E] to-[#FFA500] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">First Steps</p>
                <p className="text-xs text-muted-foreground">Complete 1 training</p>
              </Card>
            )}
            
            {/* Quick Learner Badge */}
            {overallStats.completedMaterials >= 3 && (
              <Card className="p-4 text-center bg-gradient-to-br from-green-500/10 to-transparent border-2 border-green-500/30 hover:shadow-lg transition-all duration-300 group">
                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Flame className="w-8 h-8 text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">Quick Learner</p>
                <p className="text-xs text-muted-foreground">Complete 3 trainings</p>
              </Card>
            )}
            
            {/* Dedicated Badge */}
            {overallStats.completedMaterials >= 5 && (
              <Card className="p-4 text-center bg-gradient-to-br from-[#1F56A3]/10 to-transparent border-2 border-[#1F56A3]/30 hover:shadow-lg transition-all duration-300 group">
                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">Dedicated</p>
                <p className="text-xs text-muted-foreground">Complete 5 trainings</p>
              </Card>
            )}
            
            {/* Compliance Master Badge */}
            {overallStats.mandatoryCompleted === overallStats.totalMandatory && overallStats.totalMandatory > 0 && (
              <Card className="p-4 text-center bg-gradient-to-br from-purple-500/10 to-transparent border-2 border-purple-500/30 hover:shadow-lg transition-all duration-300 group">
                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">Compliance Master</p>
                <p className="text-xs text-muted-foreground">All mandatory done</p>
              </Card>
            )}
            
            {/* Perfect Score Badge */}
            {overallStats.overallProgress === 100 && overallStats.totalMaterials > 0 && (
              <Card className="p-4 text-center bg-gradient-to-br from-[#BA2C2C]/10 to-transparent border-2 border-[#BA2C2C]/30 hover:shadow-lg transition-all duration-300 group">
                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#BA2C2C] to-[#8B0000] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">Perfect Score</p>
                <p className="text-xs text-muted-foreground">100% completion</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search training..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full sm:w-64"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1F56A3]"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Training Sections - Udemy-style Course Cards */}
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-4">Training Courses</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSections.length === 0 ? (
            <Card className="p-8 text-center col-span-full">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No training sections found</p>
            </Card>
          ) : (
            filteredSections.map((section) => {
              const sectionProgress = getSectionProgress(section.id);
              const sectionMaterials = trainingMaterials.filter(m => m.sectionId === section.id && m.status === "Active");

              return (
                <Card 
                  key={section.id} 
                  className="group overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-[#1F56A3]/30"
                  onClick={() => toggleSection(section.id)}
                >
                  {/* Course Thumbnail */}
                  <div className="relative h-40 bg-gradient-to-br from-[#1F56A3] to-[#192B42] overflow-hidden">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMjAgMjBoMnYyaC0yem0wLTRoMnYyaC0yem0wLThoMnYyaC0yem0tNCAwaDJ2MmgtMnptMCA0aDJ2MmgtMnptMCA0aDJ2MmgtMnptLTQgMGgydjJoLTJ6bTAtNGgydjJoLTJ6bTAtNGgydjJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-white/30 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    
                    {/* Progress Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/30">
                      <div 
                        className="h-full bg-gradient-to-r from-[#FFC20E] to-[#1F56A3] transition-all duration-500"
                        style={{ width: `${sectionProgress.percentage}%` }}
                      />
                    </div>

                    {/* Completion Badge */}
                    {sectionProgress.percentage === 100 && (
                      <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Complete
                      </div>
                    )}

                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                        <Play className="w-5 h-5 text-[#1F56A3] ml-1" />
                      </div>
                    </div>
                  </div>

                  {/* Course Content */}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 text-xs rounded-full bg-[#1F56A3]/10 text-[#1F56A3] font-medium">
                        {section.category}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {sectionProgress.total} materials
                      </span>
                    </div>
                    
                    <h4 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-[#1F56A3] transition-colors">
                      {section.title}
                    </h4>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {section.description}
                    </p>

                    {/* Progress Info */}
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-2">
                        {sectionProgress.percentage === 100 ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : sectionProgress.percentage > 0 ? (
                          <Clock className="w-4 h-4 text-[#FFC20E]" />
                        ) : (
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        )}
                        <span className="text-xs text-muted-foreground">
                          {sectionProgress.percentage === 100 
                            ? "Completed" 
                            : sectionProgress.percentage > 0 
                              ? `${sectionProgress.percentage}% complete` 
                              : "Not started"
                          }
                        </span>
                      </div>
                      <span className="text-xs font-medium text-foreground">
                        {sectionProgress.completed}/{sectionProgress.total}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Materials */}
                  {expandedSections.has(section.id) && (
                    <div className="border-t bg-muted/30 p-4 space-y-2">
                      {sectionMaterials.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-2">
                          No materials in this section
                        </p>
                      ) : (
                        sectionMaterials.map((material) => {
                          const progress = getMaterialProgress(material.id);
                          const isCompleted = progress?.status === "completed";
                          const isInProgress = progress?.status === "in_progress";

                          return (
                            <div
                              key={material.id}
                              className="flex items-center gap-3 p-2 rounded-lg hover:bg-background transition-colors cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMaterialClick(material);
                              }}
                            >
                              <div className={`p-1.5 rounded ${
                                isCompleted 
                                  ? "bg-green-100" 
                                  : isInProgress 
                                    ? "bg-[#FFC20E]/20" 
                                    : "bg-muted"
                              }`}>
                                {material.type === "video" && <Video className="w-4 h-4 text-muted-foreground" />}
                                {material.type === "document" && <FileText className="w-4 h-4 text-muted-foreground" />}
                                {material.type === "presentation" && <FileText className="w-4 h-4 text-muted-foreground" />}
                                {material.type === "quiz" && <CheckCircle2 className="w-4 h-4 text-muted-foreground" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">{material.title}</p>
                                {material.duration && (
                                  <p className="text-xs text-muted-foreground">{material.duration}</p>
                                )}
                              </div>
                              {isCompleted && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Material Modal - Udemy-style */}
      {materialModalOpen && currentMaterial && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-6xl h-[90vh] bg-background rounded-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-muted/30">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMaterialModalOpen(false)}
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </Button>
                <div>
                  <h3 className="font-semibold text-foreground">{currentMaterial.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {currentMaterial.type.charAt(0).toUpperCase() + currentMaterial.type.slice(1)}
                    {currentMaterial.duration && ` • ${currentMaterial.duration}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getMaterialProgress(currentMaterial.id)?.status !== "completed" && (
                  <Button
                    onClick={() => handleMarkComplete(currentMaterial.id)}
                    className="bg-[#1F56A3] hover:bg-[#1F56A3]/90"
                    size="sm"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark Complete
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMaterialModalOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex overflow-hidden">
              {/* Main Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {currentMaterial.type === "video" && (
                  <div className="space-y-4">
                    <div className="aspect-video bg-black rounded-xl overflow-hidden relative">
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1F56A3]/20 to-[#192B42]/20">
                        <div className="text-center">
                          <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-white/20 transition-colors cursor-pointer">
                            <Play className="w-10 h-10 text-white ml-1" />
                          </div>
                          <p className="text-white/80 font-medium">Click to play video</p>
                          <p className="text-white/60 text-sm mt-1">{currentMaterial.duration}</p>
                        </div>
                      </div>
                      {/* Video Controls Placeholder */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                        <div className="flex items-center gap-3">
                          <Play className="w-5 h-5 text-white" />
                          <div className="flex-1 h-1 bg-white/30 rounded-full">
                            <div className="h-full w-1/3 bg-[#FFC20E] rounded-full" />
                          </div>
                          <span className="text-white text-xs">5:15 / 15:30</span>
                          <div className="flex items-center gap-2">
                            <Volume2 className="w-5 h-5 text-white" />
                            <Maximize className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Video Info */}
                    <div className="bg-muted/30 rounded-xl p-4">
                      <h4 className="font-semibold text-foreground mb-2">About this video</h4>
                      <p className="text-sm text-muted-foreground">
                        This training video covers essential topics related to the course material. 
                        Watch carefully and take notes as needed.
                      </p>
                    </div>
                  </div>
                )}
                
                {currentMaterial.type === "document" && (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed rounded-xl p-12 text-center bg-muted/20">
                      <FileText className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-foreground mb-2">Document Viewer</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        {(currentMaterial.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <Button className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 gap-2">
                        <Download className="w-4 h-4" />
                        Download Document
                      </Button>
                    </div>
                    
                    <div className="bg-muted/30 rounded-xl p-4">
                      <h4 className="font-semibold text-foreground mb-2">Document Information</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p><span className="font-medium">Type:</span> PDF Document</p>
                        <p><span className="font-medium">Size:</span> {(currentMaterial.fileSize / (1024 * 1024)).toFixed(2)} MB</p>
                        <p><span className="font-medium">Uploaded:</span> {formatDistanceToNow(currentMaterial.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {currentMaterial.type === "presentation" && (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed rounded-xl p-12 text-center bg-muted/20">
                      <FileText className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-foreground mb-2">Presentation Viewer</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        {(currentMaterial.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <Button className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 gap-2">
                        <Download className="w-4 h-4" />
                        Download Presentation
                      </Button>
                    </div>
                    
                    <div className="bg-muted/30 rounded-xl p-4">
                      <h4 className="font-semibold text-foreground mb-2">Presentation Information</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p><span className="font-medium">Type:</span> PowerPoint Presentation</p>
                        <p><span className="font-medium">Size:</span> {(currentMaterial.fileSize / (1024 * 1024)).toFixed(2)} MB</p>
                        <p><span className="font-medium">Uploaded:</span> {formatDistanceToNow(currentMaterial.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {currentMaterial.type === "quiz" && (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed rounded-xl p-12 text-center bg-muted/20">
                      <CheckCircle2 className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-foreground mb-2">Knowledge Quiz</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Test your understanding of the material
                      </p>
                      <Button className="bg-[#1F56A3] hover:bg-[#1F56A3]/90">
                        Start Quiz
                      </Button>
                    </div>
                    
                    <div className="bg-muted/30 rounded-xl p-4">
                      <h4 className="font-semibold text-foreground mb-2">Quiz Information</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p><span className="font-medium">Questions:</span> 10</p>
                        <p><span className="font-medium">Time Limit:</span> 15 minutes</p>
                        <p><span className="font-medium">Passing Score:</span> 70%</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar - Course Content */}
              <div className="w-80 border-l bg-muted/20 overflow-y-auto">
                <div className="p-4">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Course Content
                  </h4>
                  
                  {/* Section Materials */}
                  {(() => {
                    const section = trainingSections.find(s => s.id === currentMaterial.sectionId);
                    const sectionMaterials = trainingMaterials.filter(m => m.sectionId === currentMaterial.sectionId && m.status === "Active");
                    
                    return (
                      <div className="space-y-2">
                        {section && (
                          <div className="mb-4">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                              {section.title}
                            </p>
                          </div>
                        )}
                        
                        {sectionMaterials.map((material) => {
                          const progress = getMaterialProgress(material.id);
                          const isCompleted = progress?.status === "completed";
                          const isInProgress = progress?.status === "in_progress";
                          const isCurrent = material.id === currentMaterial.id;
                          
                          return (
                            <div
                              key={material.id}
                              className={`p-3 rounded-lg cursor-pointer transition-all ${
                                isCurrent 
                                  ? "bg-[#1F56A3] text-white" 
                                  : "bg-background hover:bg-muted/50"
                              }`}
                              onClick={() => {
                                setCurrentMaterial(material);
                              }}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`mt-0.5 ${
                                  isCurrent ? "text-white" : isCompleted ? "text-green-600" : "text-muted-foreground"
                                }`}>
                                  {isCompleted ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                  ) : (
                                    <Lock className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-medium line-clamp-2 ${
                                    isCurrent ? "text-white" : "text-foreground"
                                  }`}>
                                    {material.title}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    {material.duration && (
                                      <span className={`text-xs ${
                                        isCurrent ? "text-white/70" : "text-muted-foreground"
                                      }`}>
                                        {material.duration}
                                      </span>
                                    )}
                                    {material.type === "video" && (
                                      <Video className={`w-3 h-3 ${
                                        isCurrent ? "text-white/70" : "text-muted-foreground"
                                      }`} />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="p-4 border-t bg-muted/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Your Progress</span>
                <span className="text-sm font-medium text-foreground">
                  {getMaterialProgress(currentMaterial.id)?.progressPercentage || 0}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#1F56A3] to-[#FFC20E] transition-all duration-500"
                  style={{ width: `${getMaterialProgress(currentMaterial.id)?.progressPercentage || 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
