"use client";

import { useState, useRef } from "react";
import { X, Upload, FileText, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { Textarea } from "../ui/textarea";
import storageService from "@/services/storageService";
import dncInternalService from "@/services/dncInternalService";

interface RemovalRequestFormProps {
  phoneNumber: string;
  entry?: {
    id: string;
    consumer_first_name: string;
    consumer_last_name: string;
    phone_1: string;
    phone_2?: string;
    address?: string;
    remarks?: string;
  };
  currentUser: {
    id: string;
    name: string;
    email: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (requestData: any) => void;
  loading?: boolean;
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

export function RemovalRequestForm({
  phoneNumber,
  entry,
  currentUser,
  isOpen,
  onClose,
  onSubmit,
  loading = false,
}: RemovalRequestFormProps) {
  const [agentNotes, setAgentNotes] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/gif",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const maxFileSize = 10 * 1024 * 1024; // 10MB

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files: FileList) => {
    const filesArray = Array.from(files);

    for (const file of filesArray) {
      // Validate file type
      if (!allowedTypes.includes(file.type)) {
        toast.error(`Invalid file type: ${file.name}. Only PDF, images, and documents are allowed.`);
        continue;
      }

      // Validate file size
      if (file.size > maxFileSize) {
        toast.error(`File too large: ${file.name}. Maximum size is 10MB.`);
        continue;
      }

      await uploadFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    setUploading(true);

    try {
      // Use the storage service to upload the file
      const key = `removal-requests/${currentUser.id}/${Date.now()}-${file.name}`;
      const fileUrl = await storageService.uploadFile(file, key, ""); // Access token handled by axios interceptor/api

      const uploadedFile: UploadedFile = {
        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: fileUrl,
      };

      setUploadedFiles(prev => [...prev, uploadedFile]);
      toast.success(`File uploaded: ${file.name}`);
    } catch (error) {
      console.error("File upload error:", error);
      toast.error(`Failed to upload file: ${file.name}`);
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agentNotes.trim()) {
      toast.error("Please provide agent notes explaining the removal request");
      return;
    }

    const requestData = {
      internal_dnc_id: Number(entry?.id),
      reason: "Other", // Defaulting to Other if no reason select is provided in UI yet
      agent_notes: agentNotes.trim(),
      proof_files: uploadedFiles.map(file => ({
        name: file.name,
        size: file.size,
        type: file.type,
        url: file.url,
      })),
    };

    try {
      await dncInternalService.createDeactivationRequest(requestData);
      toast.success("Removal request submitted successfully");
      onSubmit(requestData);
      onClose();
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(error.message || "Failed to submit removal request");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Request Removal from DNC Registry
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Submit a request to remove this phone number from the Internal DNC registry for admin review
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={loading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Entry Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Phone Number Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="font-medium text-gray-700">Phone Number:</span>
                <p className="text-gray-900 font-mono">{phoneNumber}</p>
              </div>
              {entry && (
                <>
                  <div>
                    <span className="font-medium text-gray-700">Name:</span>
                    <p className="text-gray-900">
                      {entry.consumer_first_name} {entry.consumer_last_name}
                    </p>
                  </div>
                  {entry.phone_2 && (
                    <div>
                      <span className="font-medium text-gray-700">Alternate Phone:</span>
                      <p className="text-gray-900">{entry.phone_2}</p>
                    </div>
                  )}
                  {entry.address && (
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-700">Address:</span>
                      <p className="text-gray-900">{entry.address}</p>
                    </div>
                  )}
                  {entry.remarks && (
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-700">Current Remarks:</span>
                      <p className="text-gray-900">{entry.remarks}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Agent Notes */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Agent Notes <span className="text-red-500">*</span>
            </label>
            <Textarea
              value={agentNotes}
              onChange={(e) => setAgentNotes(e.target.value)}
              placeholder="Please explain why this phone number should be removed from the DNC registry. Include details about the consumer's request and any relevant context."
              className="min-h-[120px]"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              This information will be reviewed by an administrator
            </p>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Proof of Consumer Request
            </label>
            <p className="text-xs text-gray-600 mb-3">
              Upload supporting documents (PDF, images, or documents) that show the consumer requested removal in writing.
            </p>

            {/* Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-gray-400"
                }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <p className="text-sm text-gray-600 mb-2">
                Drag and drop files here, or click to browse
              </p>
              <p className="text-xs text-gray-500 mb-3">
                PDF, JPG, PNG, GIF, DOC, DOCX (max 10MB each)
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Choose Files"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
                onChange={handleFileInput}
                className="hidden"
              />
            </div>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-sm font-medium text-gray-900">Uploaded Files:</h4>
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(file.id)}
                      disabled={loading}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Compliance Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-amber-900">
                  Compliance Notice
                </h4>
                <p className="text-xs text-amber-800 mt-1">
                  This removal request will be reviewed by an administrator.
                  The phone number will only be removed from the DNC registry after approval. False or misleading
                  information may result in disciplinary action.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || uploading}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {loading ? "Submitting..." : "Submit Removal Request"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
