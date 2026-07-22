"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen, Plus, Upload, FolderOpen,
  Clock, AlertCircle, Edit, Trash2,
  Search, User, X, Loader2, Eye, Archive, Play,
  Users, Lock, GripVertical
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "@/lib/utils/dateUtils";
import { AdminPageLoader } from "@/components/admin/AdminPageLoader";
import SectionDrawer from "@/components/admin/training/SectionDrawer";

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

export default function TrainingManagementPage() {
  const router = useRouter();
  const { tenant } = useTenant();


  // Training Sections state
  const [trainingSections, setTrainingSections] = useState<TrainingSection[]>([]);
  const [sectionDrawerOpen, setSectionDrawerOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<Partial<TrainingSection> | null>(null);
  const [sectionFormErrors, setSectionFormErrors] = useState<Record<string, string>>({});
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailProgress, setThumbnailProgress] = useState(0);
  const [materialDrawerOpen, setMaterialDrawerOpen] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    sectionId: "",
    title: "",
    type: "video" as "video" | "document" | "presentation" | "quiz",
    fileUrl: "",
    fileSize: 0,
    duration: "",
    mandatory: false,
    visibility: "everyone" as "admin" | "everyone",
    status: "Active" as "Active" | "Archived"
  });
  const [materialFormErrors, setMaterialFormErrors] = useState<Record<string, string>>({});
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileUploadProgress, setFileUploadProgress] = useState(0);
  const [unassignedMaterials, setUnassignedMaterials] = useState<any[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);


  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Fetch training sections
  const fetchTrainingSections = useCallback(async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const response = await trainingService.getSections();
      
      // Mock data for now
      const mockSections: TrainingSection[] = [
        {
          id: "ts1",
          title: "Onboarding Training",
          description: "Initial training for new agents joining the organization",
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
        },
        {
          id: "ts2",
          title: "Compliance Training",
          description: "TCPA and DNC compliance training modules",
          category: "Compliance",
          status: "Active",
          visibility: "admin",
          order: 2,
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: "Compliance Team",
          trainingCount: 8,
          thumbnailUrl: "/thumbnails/compliance.mp4",
          thumbnailType: "video"
        },
        {
          id: "ts3",
          title: "Product Knowledge",
          description: "Product and service information training",
          category: "Product",
          status: "Active",
          visibility: "everyone",
          order: 3,
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: "Product Team",
          trainingCount: 3,
          thumbnailUrl: "/thumbnails/product.jpg",
          thumbnailType: "image"
        }
      ];
      
      setTrainingSections(mockSections);
    } catch (error: any) {
      console.error("Failed to fetch training sections:", error);
      toast.error(error.message || "Failed to fetch training sections");
    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    fetchTrainingSections();
  }, [fetchTrainingSections]);

  // Section handlers
  const handleAddSection = () => {
    setEditingSection({
      title: "",
      description: "",
      category: "",
      status: "Active",
      visibility: "everyone",
      order: trainingSections.length + 1
    });
    setSectionFormErrors({});
    setSectionDrawerOpen(true);
  };

  const handleEditSection = (section: TrainingSection) => {
    setEditingSection(section);
    setSectionFormErrors({});
    setSectionDrawerOpen(true);
  };

  const handleViewSection = (section: TrainingSection) => {
    router.push(`/dnc/admin/training-management/${section.id}`);
  };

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

  const handleAddMaterialToSection = (sectionId: string) => {
    router.push(`/dnc/admin/training-management/add-material?sectionId=${sectionId}`);
  };

  const validateSectionForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!editingSection?.title?.trim()) {
      errors.title = "Training section title is required";
    }

    if (!editingSection?.description?.trim()) {
      errors.description = "Description is required";
    }

    if (!editingSection?.category?.trim()) {
      errors.category = "Category is required";
    }

    setSectionFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveSection = async () => {
    if (!validateSectionForm()) return;

    try {
      // TODO: Replace with actual API call
      // await trainingService.createSection(editingSection);

      toast.success("Training section created successfully");
      setSectionDrawerOpen(false);
      setEditingSection(null);
      fetchTrainingSections();
    } catch (error: any) {
      console.error("Failed to save training section:", error);
      toast.error(error.message || "Failed to save training section");
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!confirm("Are you sure you want to delete this training section? This will also delete all associated training materials.")) {
      return;
    }

    try {
      // TODO: Replace with actual API call
      // await trainingService.deleteSection(sectionId);

      toast.success("Training section deleted successfully");
      fetchTrainingSections();
    } catch (error: any) {
      console.error("Failed to delete training section:", error);
      toast.error(error.message || "Failed to delete training section");
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleAddMaterial = () => {
    setMaterialForm({
      sectionId: "",
      title: "",
      type: "video",
      fileUrl: "",
      fileSize: 0,
      duration: "",
      mandatory: false,
      visibility: "everyone",
      status: "Active"
    });
    setMaterialFormErrors({});
    setMaterialDrawerOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    setUploadingFile(true);
    setFileUploadProgress(0);

    try {
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setFileUploadProgress(i);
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
      setFileUploadProgress(0);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      handleFileUpload(file).then((fileUrl) => {
        setMaterialForm({
          ...materialForm,
          fileUrl,
          fileSize: file.size
        });
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file).then((fileUrl) => {
        setMaterialForm({
          ...materialForm,
          fileUrl,
          fileSize: file.size
        });
      });
    }
  };

  const handleSectionDragStart = (e: React.DragEvent, sectionId: string) => {
    setDraggedSection(sectionId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleSectionDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: string) => {
    e.preventDefault();
    if (draggedSection && draggedSection !== targetSectionId) {
      const sections = [...trainingSections];
      const draggedIndex = sections.findIndex(s => s.id === draggedSection);
      const targetIndex = sections.findIndex(s => s.id === targetSectionId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const [removed] = sections.splice(draggedIndex, 1);
        sections.splice(targetIndex, 0, removed);
        setTrainingSections(sections);

        // TODO: Replace with actual API call to save new order
        // await trainingService.updateSectionOrder(sections.map(s => s.id));

        toast.success("Section order updated successfully");
      }
    }
    setDraggedSection(null);
  };

  const validateMaterialForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!materialForm.title?.trim()) {
      errors.title = "Material title is required";
    }

    if (!materialForm.fileUrl?.trim()) {
      errors.fileUrl = "Please upload a file";
    }

    setMaterialFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveMaterial = async () => {
    if (!validateMaterialForm()) return;

    try {
      // TODO: Replace with actual API call
      // await trainingService.createMaterial(materialForm);

      // If no section selected, add to unassigned materials
      if (!materialForm.sectionId) {
        const newMaterial = {
          id: `um${Date.now()}`,
          ...materialForm,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          uploadedBy: "Admin User"
        };
        setUnassignedMaterials([...unassignedMaterials, newMaterial]);
      }

      toast.success("Training material added successfully");
      setMaterialDrawerOpen(false);
      setMaterialForm({
        sectionId: "",
        title: "",
        type: "video",
        fileUrl: "",
        fileSize: 0,
        duration: "",
        mandatory: false,
        visibility: "everyone",
        status: "Active"
      });
    } catch (error: any) {
      console.error("Failed to save training material:", error);
      toast.error(error.message || "Failed to save training material");
    }
  };


  // Filter sections
  const filteredSections = trainingSections.filter(section => {
    const matchesSearch = section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         section.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         section.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = showArchived || section.status === "Active";
    return matchesSearch && matchesStatus;
  });


  // Stats
  const stats = {
    totalSections: trainingSections.filter(s => s.status === "Active").length,
    archivedSections: trainingSections.filter(s => s.status === "Archived").length
  };

  if (loading) {
    return <AdminPageLoader message="Loading training management..." />;
  }

  return (
  <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-2">
            Training Management
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage training playlists and upload content for agents
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-4 border-l-4 border-l-[#1F56A3]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Playlists</p>
              <p className="text-2xl font-bold text-foreground">{stats.totalSections}</p>
            </div>
            <FolderOpen className="w-8 h-8 text-[#1F56A3]" />
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-[#7A7B7B]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Archived</p>
              <p className="text-2xl font-bold text-foreground">{stats.archivedSections}</p>
            </div>
            <Archive className="w-8 h-8 text-[#7A7B7B]" />
          </div>
        </Card>
      </div>


      {/* Sections Content */}
      <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search playlists..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowArchived(!showArchived)}
              >
                {showArchived ? "Hide Archived" : "Show Archived"}
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleAddSection}
                className="bg-[#1F56A3] hover:bg-[#1F56A3]/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Playlist
              </Button>
              <Button
                onClick={handleAddMaterial}
                variant="outline"
              >
                <Upload className="w-4 h-4 mr-2" />
                Add Content
              </Button>
            </div>
          </div>

          {/* Sections List */}
          <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Training Playlists</h3>
              <span className="text-sm text-muted-foreground">{filteredSections.length} playlists</span>
            </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSections.length === 0 ? (
              <Card className="p-8 text-center col-span-full">
                <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No training playlists found</p>
              </Card>
            ) : (
              filteredSections.map((section) => (
                <Card 
                  key={section.id} 
                  className="group overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-[#1F56A3]/30"
                  draggable
                  onDragStart={(e) => handleSectionDragStart(e, section.id)}
                  onDragOver={handleSectionDragOver}
                  onDrop={(e) => handleSectionDrop(e, section.id)}
                  style={{ opacity: draggedSection === section.id ? 0.5 : 1 }}
                >
                  {/* Thumbnail */}
                  <div 
                    className="relative h-40 bg-gradient-to-br from-[#1F56A3] to-[#192B42] overflow-hidden cursor-pointer"
                    onClick={() => handleViewSection(section)}
                  >
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMjAgMjBoMnYyaC0yem0wLTRoMnYyaC0yem0wLThoMnYyaC0yem0tNCAwaDJ2MmgtMnptMCA0aDJ2MmgtMnptMCA0aDJ2MmgtMnptLTQgMGgydjJoLTJ6bTAtNGgydjJoLTJ6bTAtNGgydjJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
                    {/* Drag Handle */}
                    <div
                      className="absolute top-3 left-3 z-10 cursor-grab active:cursor-grabbing p-1.5 bg-white/20 rounded-lg backdrop-blur-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <GripVertical className="w-4 h-4 text-white" />
                    </div>
                    {section.thumbnailUrl ? (
                      section.thumbnailType === "video" ? (
                        <div className="absolute inset-0">
                          <video className="w-full h-full object-cover" poster={section.thumbnailUrl}>
                            <source src={section.thumbnailUrl} type="video/mp4" />
                          </video>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                            <Play className="w-12 h-12 text-white" />
                          </div>
                        </div>
                      ) : (
                        <img 
                          src={section.thumbnailUrl} 
                          alt={section.title}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <FolderOpen className="w-16 h-16 text-white/30 group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    )}

                    {/* Badges */}
                    <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        section.status === "Active" 
                          ? "bg-green-500 text-white" 
                          : "bg-gray-500 text-white"
                      }`}>
                        {section.status}
                      </span>
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${
                        section.visibility === "admin"
                          ? "bg-[#BA2C2C] text-white"
                          : "bg-[#1F56A3] text-white"
                      }`}>
                        {section.visibility === "admin" ? (
                          <><Lock className="w-3 h-3" /> Admin Only</>
                        ) : (
                          <><Users className="w-3 h-3" /> Everyone</>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 text-xs rounded-full bg-[#1F56A3]/10 text-[#1F56A3] font-medium">
                        {section.category}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {section.trainingCount} content items
                      </span>
                    </div>

                    <h4 
                      className="font-semibold text-foreground mb-2 line-clamp-1 group-hover:text-[#1F56A3] transition-colors cursor-pointer"
                      onClick={() => handleViewSection(section)}
                    >
                      {section.title}
                    </h4>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {section.description}
                    </p>

                    {/* Metadata */}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground pb-3 border-b">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {section.createdBy}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(section.updatedAt)}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewSection(section)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddMaterialToSection(section.id)}
                        className="flex-1"
                      >
                        <Upload className="w-4 h-4 mr-1" />
                        Content
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditSection(section)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSection(section.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Unassigned Materials Section */}
        {unassignedMaterials.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Standalone Content</h3>
              <span className="text-sm text-muted-foreground">{unassignedMaterials.length} content items without playlists</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {unassignedMaterials.map((material) => (
                <Card key={material.id} className="overflow-hidden hover:shadow-lg transition-all group">
                  {/* Icon Header */}
                  <div className="relative h-32 bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 flex items-center justify-center">
                    <div className="p-4 bg-white rounded-full shadow-md">
                      {material.type === "video" ? (
                        <Play className="w-5 h-5" />
                      ) : (
                        <BookOpen className="w-5 h-5" />
                      )}
                    </div>
                    <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                      {material.mandatory && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-[#BA2C2C] text-white">
                          Mandatory
                        </span>
                      )}
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${
                        material.visibility === "admin"
                          ? "bg-[#BA2C2C] text-white"
                          : "bg-[#1F56A3] text-white"
                      }`}>
                        {material.visibility === "admin" ? (
                          <><Lock className="w-3 h-3" /> Admin Only</>
                        ) : (
                          <><Users className="w-3 h-3" /> Everyone</>
                        )}
                      </span>
                    </div>
                    <div className="absolute top-3 left-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-500 text-white">
                        Unassigned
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
                        onClick={() => {
                          if (confirm("Delete this unassigned material?")) {
                            setUnassignedMaterials(unassignedMaterials.filter(m => m.id !== material.id));
                            toast.success("Material deleted successfully");
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}


      {/* Section Drawer */}
      <SectionDrawer
        isOpen={sectionDrawerOpen}
        section={editingSection}
        errors={sectionFormErrors}
        uploadingThumbnail={uploadingThumbnail}
        thumbnailProgress={thumbnailProgress}
        onFieldChange={(field, value) => setEditingSection({ ...editingSection, [field]: value })}
        onThumbnailUpload={handleThumbnailUpload}
        onRemoveThumbnail={() => setEditingSection({ ...editingSection, thumbnailUrl: undefined, thumbnailType: undefined })}
        onCancel={() => setSectionDrawerOpen(false)}
        onSubmit={handleSaveSection}
      />

      {/* Material Drawer */}
      {materialDrawerOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setMaterialDrawerOpen(false)}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-full w-[600px] bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="p-6 border-b bg-gradient-to-r from-[#1F56A3]/5 to-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#1F56A3]/10 rounded-xl">
                      <Upload className="h-5 w-5 text-[#1F56A3]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Add Content
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Upload content to a playlist or standalone
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setMaterialDrawerOpen(false)}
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
                  {/* Playlist Selection */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                      Playlist <span className="text-muted-foreground">(optional)</span>
                    </label>
                    <select
                      value={materialForm.sectionId}
                      onChange={(e) => setMaterialForm({ ...materialForm, sectionId: e.target.value })}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
                    >
                      <option value="">No playlist (will appear in Standalone Content)</option>
                      {trainingSections.filter(s => s.status === "Active").map((section) => (
                        <option key={section.id} value={section.id}>
                          {section.title}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground mt-1">
                      Leave empty to add content without assigning to a playlist
                    </p>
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
                        onClick={() => setMaterialForm({ ...materialForm, visibility: "everyone" })}
                        className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                          materialForm.visibility === "everyone"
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
                        onClick={() => setMaterialForm({ ...materialForm, visibility: "admin" })}
                        className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                          materialForm.visibility === "admin"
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

                  {/* Title */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <BookOpen className="h-4 w-4 text-[#1F56A3]" />
                      Content Title <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={materialForm.title}
                      onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                      placeholder="Enter material title"
                      className={materialFormErrors.title ? "border-red-500" : ""}
                    />
                    {materialFormErrors.title && (
                      <p className="text-xs text-red-500 mt-1">{materialFormErrors.title}</p>
                    )}
                  </div>

                  {/* Type */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <BookOpen className="h-4 w-4 text-[#1F56A3]" />
                      Material Type
                    </label>
                    <select
                      value={materialForm.type}
                      onChange={(e) => setMaterialForm({ ...materialForm, type: e.target.value as any })}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
                    >
                      <option value="video">Video</option>
                      <option value="document">Document</option>
                      <option value="presentation">Presentation</option>
                      <option value="quiz">Quiz</option>
                    </select>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <Upload className="h-4 w-4 text-[#1F56A3]" />
                      Upload File <span className="text-red-500">*</span>
                    </label>
                    <div
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                        isDragging
                          ? "border-[#1F56A3] bg-[#1F56A3]/5"
                          : "border-border hover:border-[#1F56A3]/50 hover:bg-[#1F56A3]/5"
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById('fileInput')?.click()}
                    >
                      <input
                        id="fileInput"
                        type="file"
                        accept="video/*,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                      {materialForm.fileUrl ? (
                        <div className="mb-4">
                          <div className="p-4 bg-[#1F56A3]/5 rounded-xl inline-block mb-3">
                            <BookOpen className="w-8 h-8 text-[#1F56A3]" />
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {materialForm.fileUrl.split('/').pop()}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMaterialForm({ ...materialForm, fileUrl: "", fileSize: 0 });
                            }}
                            className="text-red-500 border-red-200 hover:bg-red-50"
                          >
                            Remove File
                          </Button>
                        </div>
                      ) : (
                        <div>
                          <div className="p-4 bg-[#1F56A3]/5 rounded-xl inline-block mb-3">
                            <Upload className="w-8 h-8 text-[#1F56A3]" />
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {isDragging ? "Drop file here" : "Click or drag file to upload"}
                          </p>
                          <p className="text-xs text-muted-foreground mb-4">
                            Supports: MP4, PDF, PPTX, DOCX, JPG, PNG
                          </p>
                          {uploadingFile && (
                            <div className="mt-4">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-[#1F56A3] h-2 rounded-full transition-all"
                                  style={{ width: `${fileUploadProgress}%` }}
                                />
                              </div>
                              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Uploading... {fileUploadProgress}%
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {materialFormErrors.fileUrl && (
                      <p className="text-xs text-red-500 mt-1">{materialFormErrors.fileUrl}</p>
                    )}
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <Clock className="h-4 w-4 text-[#1F56A3]" />
                      Duration (for videos)
                    </label>
                    <Input
                      value={materialForm.duration}
                      onChange={(e) => setMaterialForm({ ...materialForm, duration: e.target.value })}
                      placeholder="e.g., 15:30"
                    />
                  </div>

                  {/* Mandatory */}
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="mandatory"
                      checked={materialForm.mandatory}
                      onChange={(e) => setMaterialForm({ ...materialForm, mandatory: e.target.checked })}
                      className="w-5 h-5 text-[#1F56A3] rounded focus:ring-[#1F56A3]"
                    />
                    <label htmlFor="mandatory" className="text-sm font-medium text-foreground">
                      Mark as mandatory training
                    </label>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <BookOpen className="h-4 w-4 text-[#1F56A3]" />
                      Status
                    </label>
                    <select
                      value={materialForm.status}
                      onChange={(e) => setMaterialForm({ ...materialForm, status: e.target.value as any })}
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
                    onClick={() => setMaterialDrawerOpen(false)}
                    className="px-6"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveMaterial}
                    className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 px-6"
                    disabled={uploadingFile}
                  >
                    {uploadingFile ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      "Add Content"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
