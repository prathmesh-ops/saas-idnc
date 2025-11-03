"use client";

import { useState, useRef } from "react";
import { Upload, X, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImageData } from "@/lib/types/organization";
import { convertToBase64, getImageDimensions } from "@/lib/utils/imageUtils";
import { validateImage } from "@/lib/utils/validation";

interface ImageUploadProps {
  label: string;
  accept: string;
  maxSize: number;
  recommended?: { width: number; height: number };
  value: ImageData | null;
  onChange: (image: ImageData | null) => void;
  error?: string;
  required?: boolean;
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
}: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [dimensionWarning, setDimensionWarning] = useState<string | null>(null);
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

    // Validate file type and size
    const allowedTypes = accept.split(",").map((type) => {
      if (type.startsWith(".")) {
        return `image/${type.substring(1)}`;
      }
      return type;
    });

    const validation = validateImage(file, maxSize, allowedTypes);
    if (!validation.valid) {
      onChange(null);
      return;
    }

    try {
      // Convert to Base64
      const preview = await convertToBase64(file);

      // Check dimensions if recommended size provided
      if (recommended) {
        const dimensions = await getImageDimensions(file);
        if (
          dimensions.width !== recommended.width ||
          dimensions.height !== recommended.height
        ) {
          setDimensionWarning(
            `Recommended size: ${recommended.width}x${recommended.height}px. Actual: ${dimensions.width}x${dimensions.height}px`
          );
        }
      }

      const imageData: ImageData = {
        file,
        preview,
        name: file.name,
        size: file.size,
        type: file.type,
      };

      onChange(imageData);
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
                src={value.preview}
                alt={value.name}
                className="h-20 w-20 rounded-lg object-cover border border-border"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {value.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(value.size)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleRemove}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {dimensionWarning && (
                <div className="flex items-start gap-2 mt-2 text-xs text-warning">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{dimensionWarning}</span>
                </div>
              )}
              {!dimensionWarning && !error && (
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
