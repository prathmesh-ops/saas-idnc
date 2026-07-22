"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  BookOpen, Plus, Upload, FolderOpen, 
  Clock, AlertCircle, Edit, Trash2, 
  Search, User, X, Loader2, Eye, Archive, Play, ArrowLeft, GripVertical,
  Users, Lock
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { AdminSidebar } from "@/components/admin-sidebar";

// Training Section Interface
interface TrainingSection {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "Active" | "Archived";
  visibility: "admin" | "everyone";
  order: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  trainingCount: number;
  thumbnailUrl?: string;
  thumbnailType?: "image" | "video";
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
  visibility: "admin" | "everyone";
  createdAt: string;
  updatedAt: string;
  uploadedBy: string;
}

export default function TrainingSectionDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { tenant } = useTenant();
  const sectionId = params.sectionId as string;

  const [section, setSection] = useState<TrainingSection | null>(null);
  const [materials, setMaterials] = useState<TrainingMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<TrainingMaterial | null>(null);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);

  const fetchSectionData = useCallback(async () => {
    try {
      setLoading(true);

      // TODO: Replace with actual API calls
      // const [sectionRes, materialsRes] = await Promise.all([
      //   trainingService.getSection(sectionId),
      //   trainingService.getSectionMaterials(sectionId)
      // ]);

      // Mock data for section
      const mockSection: TrainingSection = {
        id: sectionId,
        title: "Onboarding Training",
        description: "Initial training for new agents joining the organization. This section covers company policies, compliance requirements, and essential skills needed for success.",
        category: "Onboarding",
        status: "Active",
        visibility: "everyone",
        order: 1,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: "Admin User",
        trainingCount: 5,
        thumbnailUrl: "/thumbnails/onboarding.jpg",
        thumbnailType: "image"
      };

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
          visibility: "everyone",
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
          visibility: "everyone",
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
          visibility: "admin",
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
          visibility: "admin",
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
          visibility: "everyone",
          createdAt: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
          uploadedBy: "Product Team"
        }
      ];

      setSection(mockSection);
      setMaterials(mockMaterials);
    } catch (error: any) {
      console.error("Failed to fetch section data:", error);
      toast.error(error.message || "Failed to load section details");
    } finally {
      setLoading(false);
    }
  }, [sectionId]);

  useEffect(() => {
    fetchSectionData();
  }, [fetchSectionData]);

  const handleAddMaterial = () => {
    router.push(`/dnc/admin/training-management/add-material?sectionId=${sectionId}`);
  };

  const handleEditSection = () => {
    router.push(`/dnc/admin/training-management/edit/${sectionId}`);
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!confirm("Are you sure you want to delete this training material?")) {
      return;
    }

    try {
      // TODO: Replace with actual API call
      // await trainingService.deleteMaterial(materialId);
      toast.success("Training material deleted successfully");
      fetchSectionData();
    } catch (error: any) {
      console.error("Failed to delete material:", error);
      toast.error(error.message || "Failed to delete material");
    }
  };

  const handleEditMaterial = (material: TrainingMaterial) => {
    setEditingMaterial(material);
    setEditDrawerOpen(true);
  };

  const handleDragStart = (e: React.DragEvent, materialId: string) => {
    setDraggedItem(materialId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetId) return;

    const newMaterials = [...materials];
    const draggedIndex = newMaterials.findIndex(m => m.id === draggedItem);
    const targetIndex = newMaterials.findIndex(m => m.id === targetId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
      const [draggedItemData] = newMaterials.splice(draggedIndex, 1);
      newMaterials.splice(targetIndex, 0, draggedItemData);
      setMaterials(newMaterials);

      // TODO: Replace with actual API call to save new order
      // await trainingService.reorderMaterials(sectionId, newMaterials.map(m => m.id));
      toast.success("Materials reordered successfully");
    }

    setDraggedItem(null);
  };

  const handleSaveMaterial = async () => {
    if (!editingMaterial) return;

    try {
      // TODO: Replace with actual API call
      // await trainingService.updateMaterial(editingMaterial.id, editingMaterial);
      toast.success("Training material updated successfully");
      setEditDrawerOpen(false);
      setEditingMaterial(null);
      fetchSectionData();
    } catch (error: any) {
      console.error("Failed to update material:", error);
      toast.error(error.message || "Failed to update material");
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Play className="w-5 h-5" />;
      case "document":
        return <BookOpen className="w-5 h-5" />;
      case "presentation":
        return <BookOpen className="w-5 h-5" />;
      case "quiz":
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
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
    return <AdminPageLoader message="Loading section details..." />;
  }

  if (!section) {
    return (
      <DashboardLayout
        title="Section Not Found"
        subtitle="The requested training section could not be found"
        sidebar={<AdminSidebar activeView="training-management" />}
      >
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Section not found</p>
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
      title={section.title}
      subtitle={section.category}
      sidebar={<AdminSidebar activeView="training-management" />}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Actions */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dnc/admin/training-management")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Training Management
          </Button>
          <div className="flex-1" />
          <Button
            onClick={handleAddMaterial}
            className="bg-[#1F56A3] hover:bg-[#1F56A3]/90"
          >
            <Upload className="w-4 h-4 mr-2" />
            Add Content
          </Button>
          <Button
            variant="outline"
            onClick={handleEditSection}
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Section
          </Button>
        </div>

        {/* Section Overview */}
        <Card className="p-6">
          <div className="flex gap-6">
            {/* Thumbnail */}
            <div className="flex-shrink-0 w-64 h-40 bg-muted rounded-lg overflow-hidden">
              {section.thumbnailUrl ? (
                section.thumbnailType === "video" ? (
                  <div className="relative w-full h-full">
                    <video 
                      className="w-full h-full object-cover"
                      poster={section.thumbnailUrl}
                    >
                      <source src={section.thumbnailUrl} type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-10 h-10 text-white" />
                    </div>
                  </div>
                ) : (
                  <img 
                    src={section.thumbnailUrl} 
                    alt={section.title}
                    className="w-full h-full object-cover"
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FolderOpen className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Section Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-2">{section.title}</h2>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      section.status === "Active" 
                        ? "bg-green-100 text-green-800" 
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {section.status}
                    </span>
                    <span className="px-2 py-1 text-xs rounded-full bg-[#1F56A3]/10 text-[#1F56A3]">
                      {section.category}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 ${
                      section.visibility === "admin"
                        ? "bg-[#BA2C2C]/10 text-[#BA2C2C]"
                        : "bg-[#1F56A3]/10 text-[#1F56A3]"
                    }`}>
                      {section.visibility === "admin" ? (
                        <><Lock className="w-3 h-3" /> Admin Only</>
                      ) : (
                        <><Users className="w-3 h-3" /> Everyone</>
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{section.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Content</p>
                  <p className="text-sm font-medium">{section.trainingCount}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created By</p>
                  <p className="text-sm font-medium">{section.createdBy}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{new Date(section.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-sm font-medium">{formatDistanceToNow(section.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Training Materials */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground">Content</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{materials.length} total</span>
              <span>•</span>
              <span>{materials.filter(m => m.mandatory).length} mandatory</span>
            </div>
          </div>

          {materials.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No content added yet</p>
              <Button onClick={handleAddMaterial}>
                <Upload className="w-4 h-4 mr-2" />
                Add First Content
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {materials.map((material) => (
                <Card 
                  key={material.id} 
                  className="overflow-hidden hover:shadow-lg transition-all group cursor-move"
                  draggable
                  onDragStart={(e) => handleDragStart(e, material.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, material.id)}
                  style={{ opacity: draggedItem === material.id ? 0.5 : 1 }}
                >
                  {/* Icon Header */}
                  <div className="relative h-32 bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 flex items-center justify-center">
                    <div className="absolute top-3 left-3 cursor-grab active:cursor-grabbing">
                      <GripVertical className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="p-4 bg-white rounded-full shadow-md">
                      {getMaterialIcon(material.type)}
                    </div>
                    <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                      {material.mandatory && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-[#BA2C2C] text-white">
                          Mandatory
                        </span>
                      )}
                      <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${
                        material.visibility === "admin"
                          ? "bg-[#BA2C2C] text-white"
                          : "bg-[#1F56A3] text-white"
                      }`}>
                        {material.visibility === "admin" ? (
                          <><Lock className="w-3 h-3" /> Admin</>
                        ) : (
                          <><Users className="w-3 h-3" /> Everyone</>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h4 
                      className="font-semibold text-foreground mb-2 group-hover:text-[#1F56A3] transition-colors cursor-pointer"
                      onClick={() => router.push(`/dnc/admin/training-management/content/${material.id}`)}
                    >
                      {material.title}
                    </h4>
                    
                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1 px-2 py-1 bg-muted rounded-full capitalize">
                        {material.type}
                      </span>
                      <span className="flex items-center gap-1 px-2 py-1 bg-muted rounded-full">
                        {formatFileSize(material.fileSize)}
                      </span>
                      {material.duration && (
                        <span className="flex items-center gap-1 px-2 py-1 bg-muted rounded-full">
                          <Clock className="w-3 h-3" />
                          {material.duration}
                        </span>
                      )}
                    </div>

                    {/* Upload Info */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                      <User className="w-3 h-3" />
                      <span>Uploaded by {material.uploadedBy}</span>
                      <span>•</span>
                      <span>{formatDistanceToNow(material.createdAt)}</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-3 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/dnc/admin/training-management/content/${material.id}`)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditMaterial(material)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteMaterial(material.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>

        {/* Edit Material Drawer */}
        {editDrawerOpen && editingMaterial && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={() => setEditDrawerOpen(false)}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-full w-[600px] bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
              <div className="h-full flex flex-col">
                {/* Header */}
                <div className="p-6 border-b bg-gradient-to-r from-[#1F56A3]/5 to-transparent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#1F56A3]/10 rounded-xl">
                        <Edit className="h-5 w-5 text-[#1F56A3]" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">
                          Edit Content
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Update content details
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setEditDrawerOpen(false)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveMaterial();
                    }}
                    className="space-y-6"
                  >
                    {/* Title */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <BookOpen className="h-4 w-4 text-[#1F56A3]" />
                        Content Title <span className="text-red-500">*</span>
                      </label>
                      <Input
                        value={editingMaterial.title}
                        onChange={(e) => setEditingMaterial({ ...editingMaterial, title: e.target.value })}
                        placeholder="Enter content title"
                      />
                    </div>

                    {/* Type */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <BookOpen className="h-4 w-4 text-[#1F56A3]" />
                        Content Type
                      </label>
                      <select
                        value={editingMaterial.type}
                        onChange={(e) => setEditingMaterial({ ...editingMaterial, type: e.target.value as any })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
                      >
                        <option value="video">Video</option>
                        <option value="document">Document</option>
                        <option value="presentation">Presentation</option>
                        <option value="quiz">Quiz</option>
                      </select>
                    </div>

                    {/* Duration */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <Clock className="h-4 w-4 text-[#1F56A3]" />
                        Duration (for videos)
                      </label>
                      <Input
                        value={editingMaterial.duration || ""}
                        onChange={(e) => setEditingMaterial({ ...editingMaterial, duration: e.target.value })}
                        placeholder="e.g., 15:30"
                      />
                    </div>

                    {/* Mandatory */}
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="mandatory"
                        checked={editingMaterial.mandatory}
                        onChange={(e) => setEditingMaterial({ ...editingMaterial, mandatory: e.target.checked })}
                        className="w-5 h-5 text-[#1F56A3] rounded focus:ring-[#1F56A3]"
                      />
                      <label htmlFor="mandatory" className="text-sm font-medium text-foreground">
                        Mark as mandatory training
                      </label>
                    </div>

                    {/* Visibility */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <Users className="h-4 w-4 text-[#1F56A3]" />
                        Visibility
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingMaterial({ ...editingMaterial, visibility: "everyone" })}
                          className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                            editingMaterial.visibility === "everyone"
                              ? "border-[#1F56A3] bg-[#1F56A3]/5"
                              : "border-border hover:border-[#1F56A3]/50"
                          }`}
                        >
                          <div className="p-2 bg-[#1F56A3]/10 rounded-lg">
                            <Users className="w-5 h-5 text-[#1F56A3]" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium text-foreground">Everyone</p>
                            <p className="text-xs text-muted-foreground">All agents</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMaterial({ ...editingMaterial, visibility: "admin" })}
                          className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                            editingMaterial.visibility === "admin"
                              ? "border-[#1F56A3] bg-[#1F56A3]/5"
                              : "border-border hover:border-[#1F56A3]/50"
                          }`}
                        >
                          <div className="p-2 bg-[#BA2C2C]/10 rounded-lg">
                            <Lock className="w-5 h-5 text-[#BA2C2C]" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium text-foreground">Admin Only</p>
                            <p className="text-xs text-muted-foreground">Restricted</p>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <BookOpen className="h-4 w-4 text-[#1F56A3]" />
                        Status
                      </label>
                      <select
                        value={editingMaterial.status}
                        onChange={(e) => setEditingMaterial({ ...editingMaterial, status: e.target.value as any })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
                      >
                        <option value="Active">Active</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>
                  </form>
                </div>

                {/* Footer */}
                <div className="p-6 border-t bg-gradient-to-r from-[#1F56A3]/5 to-transparent">
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setEditDrawerOpen(false)}
                      className="px-6"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveMaterial}
                      className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 px-6"
                    >
                      Save Changes
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
