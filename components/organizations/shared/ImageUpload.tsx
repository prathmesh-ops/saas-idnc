"use client";

import { useState, useRef } from "react";
import { Upload, X, AlertCircle, CheckCircle, Loader2, CloudCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImageData } from "@/lib/types/organization";
import { convertToBase64, getImageDimensions } from "@/lib/utils/imageUtils";
import { validateImage } from "@/lib/utils/validation";
import { uploadFile } from "@/services/storageService";

interface ImageUploadProps {
  label: string;
  accept: string;
  maxSize: number;
  recommended?: { width: number; height: number };
  value: ImageData | string | null;
  onChange: (image: ImageData | string | null) => void;
  error?: string;
  required?: boolean;
  // S3 Upload options
  uploadToS3?: boolean;
  organizationId?: string;
  imageType?: 'logos';
  accessToken?: string;
  onUploadComplete?: (url: string) => void;
  isEdit?: boolean;
}

export function ImageUpload({
  label,
  accept,
  maxSize,
  recommended,
  value,
  onChange,
  error,
  required = false,
  uploadToS3 = false,
  organizationId,
  imageType,
  accessToken,
  onUploadComplete,
  isEdit = true
}: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [dimensionWarning, setDimensionWarning] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      await handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      await handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    setDimensionWarning(null);
    setUploadProgress("");

    debugger;
    try {
      // Convert to Base64 for preview
      const preview = await convertToBase64(file);

      // Check dimensions if recommended size provided

      const imageData: ImageData = {
        file,
        preview,
        name: file.name,
        size: file.size,
        type: file.type,
      };

      onChange(imageData);
console.log(uploadToS3,organizationId,imageType,accessToken,">>>>>>>>>>")
      // Upload to S3 if enabled
      if (uploadToS3 && imageType && accessToken) {
        setUploading(true);
        setUploadProgress("Uploading to cloud storage...");
        
        try {
          const fileExtension = file.name.split('.').pop();
          const key = `organizations/${imageType}/${organizationId}-${imageType}1.${fileExtension}`;
          
          const fileUrl = await uploadFile(file, key, accessToken);
          
          setUploadProgress("Upload complete!");
          
          // Call the callback with the uploaded URL
          if (onUploadComplete) {
            onUploadComplete(fileUrl);
          }
          console.log(fileUrl,"fileUrl")
          // Update image data with the URL
          onChange({
            ...imageData,
            url: fileUrl,
          });
        } catch (uploadError) {
          console.error("S3 upload failed:", uploadError);
          setUploadProgress("Upload failed. Using local preview.");
        } finally {
          setUploading(false);
        }
      }
    } catch (err) {
      console.error("Error processing image:", err);
      onChange(null);
    }
  };

  const handleRemove = () => {
    onChange(null);
    setDimensionWarning(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>

      {!value ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors cursor-pointer",
            dragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-accent/20/50",
            error && "border-destructive"
          )}
        >
          <Upload className="h-10 w-10 text-muted-foreground mb-4" />
          <p className="text-sm font-medium text-foreground mb-1">
            Drop your image here, or click to browse
          </p>
          <p className="text-xs text-muted-foreground">
            {accept.replace(/\./g, "").toUpperCase()} (max{" "}
            {formatFileSize(maxSize)})
          </p>
          {recommended && (
            <p className="text-xs text-muted-foreground mt-1">
              Recommended: {recommended.width}x{recommended.height}px
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <img
                src={typeof value === 'string' ? value : value.preview}
                alt={typeof value === 'string' ? 'Uploaded image' : value.name}
                className="h-20 w-20 rounded-lg object-cover border border-border"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {typeof value === 'string' ? 'Uploaded image' : value.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {typeof value === 'string' ? 'From cloud storage' : formatFileSize(value.size)}
                  </p>
                </div>
                {isEdit && <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleRemove}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>}
              </div>
              {uploading && isEdit && (
                <div className="flex items-center gap-2 mt-2 text-xs text-primary">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{uploadProgress}</span>
                </div>
              )}
              {!uploading && dimensionWarning && isEdit && (
                <div className="flex items-start gap-2 mt-2 text-xs text-warning">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{dimensionWarning}</span>
                </div>
              )}
              {!uploading && !dimensionWarning && !error && uploadProgress && isEdit && (
                <div className="flex items-center gap-2 mt-2 text-xs text-success">
                  <CheckCircle className="h-4 w-4" />
                  <span>{uploadProgress}</span>
                </div>
              )}
              {!uploading && !dimensionWarning && !error && !uploadProgress && isEdit && (
                <div className="flex items-center gap-2 mt-2 text-xs text-success">
                  <CheckCircle className="h-4 w-4" />
                  <span>Image uploaded successfully</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />

      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
