import { memo } from "react";
import { X, FolderOpen, Upload, Play, Loader2, Users, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TrainingSection {
  id?: string;
  title: string;
  description: string;
  category: string;
  status: "Active" | "Archived";
  visibility: "admin" | "everyone";
  order: number;
  thumbnailUrl?: string;
  thumbnailType?: "image" | "video";
}

interface SectionDrawerProps {
  isOpen: boolean;
  section: Partial<TrainingSection> | null;
  errors: Record<string, string>;
  uploadingThumbnail: boolean;
  thumbnailProgress: number;
  onFieldChange: (field: keyof TrainingSection, value: any) => void;
  onThumbnailUpload: (file: File) => Promise<string>;
  onRemoveThumbnail: () => void;
  onCancel: () => void;
  onSubmit: () => void;
}

function SectionDrawer({
  isOpen,
  section,
  errors,
  uploadingThumbnail,
  thumbnailProgress,
  onFieldChange,
  onThumbnailUpload,
  onRemoveThumbnail,
  onCancel,
  onSubmit,
}: SectionDrawerProps) {
  if (!isOpen || !section) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onCancel}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[600px] bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b bg-gradient-to-r from-[#1F56A3]/5 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1F56A3]/10 rounded-xl">
                  <FolderOpen className="h-5 w-5 text-[#1F56A3]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {section.id ? "Edit Playlist" : "Add Playlist"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {section.id ? "Update playlist details" : "Create a new training playlist"}
                  </p>
                </div>
              </div>
              <button
                onClick={onCancel}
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
                onSubmit();
              }}
              className="space-y-6"
            >
              {/* Title */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <FolderOpen className="h-4 w-4 text-[#1F56A3]" />
                  Playlist Title <span className="text-red-500">*</span>
                </label>
                <Input
                  value={section.title || ""}
                  onChange={(e) => onFieldChange("title", e.target.value)}
                  placeholder="Enter playlist title"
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
                  onChange={(e) => onFieldChange("description", e.target.value)}
                  placeholder="Enter playlist description"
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
                  onChange={(e) => onFieldChange("category", e.target.value)}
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
                  onChange={(e) => onFieldChange("status", e.target.value as "Active" | "Archived")}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent bg-background hover:border-[#1F56A3]/50 transition-all duration-200"
                >
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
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
                    onClick={() => onFieldChange("visibility", "everyone")}
                    className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                      (section.visibility || "everyone") === "everyone"
                        ? "border-[#1F56A3] bg-[#1F56A3]/5"
                        : "border-border hover:border-[#1F56A3]/50"
                    }`}
                  >
                    <div className="p-2 bg-[#1F56A3]/10 rounded-lg">
                      <Users className="w-5 h-5 text-[#1F56A3]" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Everyone</p>
                      <p className="text-xs text-muted-foreground">Visible to all agents</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onFieldChange("visibility", "admin")}
                    className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
                      section.visibility === "admin"
                        ? "border-[#1F56A3] bg-[#1F56A3]/5"
                        : "border-border hover:border-[#1F56A3]/50"
                    }`}
                  >
                    <div className="p-2 bg-[#BA2C2C]/10 rounded-lg">
                      <Lock className="w-5 h-5 text-[#BA2C2C]" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Admin Only</p>
                      <p className="text-xs text-muted-foreground">Restricted access</p>
                    </div>
                  </button>
                </div>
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
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onRemoveThumbnail}
                        className="mt-3 text-red-500 border-red-200 hover:bg-red-50"
                      >
                        Remove Thumbnail
                      </Button>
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
                            onThumbnailUpload(file).then((thumbnailUrl) => {
                              const isVideo = file.type.startsWith('video/');
                              onFieldChange("thumbnailUrl", thumbnailUrl);
                              onFieldChange("thumbnailType", isVideo ? "video" : "image");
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
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t bg-gradient-to-r from-[#1F56A3]/5 to-transparent">
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={onCancel}
                className="px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={onSubmit}
                className="bg-[#1F56A3] hover:bg-[#1F56A3]/90 px-6"
                disabled={uploadingThumbnail}
              >
                {uploadingThumbnail ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  section.id ? "Update Playlist" : "Create Playlist"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(SectionDrawer);
