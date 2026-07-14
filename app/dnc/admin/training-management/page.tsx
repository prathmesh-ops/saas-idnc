"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, Plus, Upload, FolderOpen, 
  Clock, AlertCircle, Edit, Trash2, 
  Search, User, X, Loader2, Eye, Archive, Play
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
  const [viewSectionModalOpen, setViewSectionModalOpen] = useState(false);
  const [viewingSection, setViewingSection] = useState<TrainingSection | null>(null);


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
    setViewingSection(section);
    setViewSectionModalOpen(true);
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
            Manage training sections and upload training materials for agents
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-4 border-l-4 border-l-[#1F56A3]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Sections</p>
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
                  placeholder="Search sections..."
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
            <Button
              onClick={handleAddSection}
              className="bg-[#1F56A3] hover:bg-[#1F56A3]/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Section
            </Button>
          </div>

          {/* Sections List */}
          <div className="grid gap-4">
            {filteredSections.length === 0 ? (
              <Card className="p-8 text-center">
                <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No training sections found</p>
              </Card>
            ) : (
              filteredSections.map((section) => (
                <Card key={section.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row">
                    {/* Thumbnail */}
                    <div className="sm:w-48 h-32 sm:h-auto bg-muted flex items-center justify-center relative overflow-hidden">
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
                              <Play className="w-8 h-8 text-white" />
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
                        <div className="text-center p-4">
                          <FolderOpen className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">No thumbnail</p>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-foreground">{section.title}</h3>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              section.status === "Active" 
                                ? "bg-green-100 text-green-800" 
                                : "bg-gray-100 text-gray-800"
                            }`}>
                              {section.status}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{section.description}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              {section.trainingCount} materials
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {section.createdBy}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDistanceToNow(section.updatedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewSection(section)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddMaterialToSection(section.id)}
                          >
                            <Upload className="w-4 h-4 mr-1" />
                            Add Material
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
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>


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

      {/* View Section Modal */}
      {viewSectionModalOpen && viewingSection && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-semibold">{viewingSection.title}</h3>
                <p className="text-sm text-muted-foreground">{viewingSection.category}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewSectionModalOpen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Thumbnail */}
            {viewingSection.thumbnailUrl && (
              <div className="mb-6">
                {viewingSection.thumbnailType === "video" ? (
                  <div className="relative w-full h-64 bg-black rounded-lg overflow-hidden">
                    <video 
                      className="w-full h-full object-cover"
                      poster={viewingSection.thumbnailUrl}
                      controls
                    >
                      <source src={viewingSection.thumbnailUrl} type="video/mp4" />
                    </video>
                  </div>
                ) : (
                  <img 
                    src={viewingSection.thumbnailUrl} 
                    alt={viewingSection.title}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                )}
              </div>
            )}

            {/* Description */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">{viewingSection.description}</p>
            </div>

            {/* Section Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-sm font-medium">{viewingSection.status}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Materials</p>
                <p className="text-sm font-medium">{viewingSection.trainingCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Created By</p>
                <p className="text-sm font-medium">{viewingSection.createdBy}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="text-sm font-medium">{formatDistanceToNow(viewingSection.updatedAt)}</p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setViewSectionModalOpen(false);
                  handleEditSection(viewingSection);
                }}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Section
              </Button>
              <Button
                onClick={() => setViewSectionModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
