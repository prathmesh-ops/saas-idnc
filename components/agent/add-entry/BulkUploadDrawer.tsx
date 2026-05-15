"use client";

import { X, Upload, Download, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EntryForm {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
  status: string;
}

interface BulkUploadDrawerProps {
  showBulkUpload: boolean;
  parsedEntries: EntryForm[];
  validationErrors: string[];
  dragActive: boolean;
  loading: boolean;
  onCancel: () => void;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileSelect: (file: File) => void;
  onDownloadSample: () => void;
  onBulkUpload: () => void;
  onClearErrors: () => void;
}

export function BulkUploadDrawer({
  showBulkUpload,
  parsedEntries,
  validationErrors,
  dragActive,
  loading,
  onCancel,
  onDrag,
  onDrop,
  onFileSelect,
  onDownloadSample,
  onBulkUpload,
  onClearErrors,
}: BulkUploadDrawerProps) {
  if (!showBulkUpload) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onCancel}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-white shadow-2xl z-50 overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold">Bulk Upload Contacts</h2>
              <p className="text-sm text-gray-600 mt-1">
                Upload a CSV file with contact information
              </p>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-red-800 mb-2">
                    CSV Validation Errors ({validationErrors.length})
                  </h4>
                  <div className="max-h-40 overflow-y-auto">
                    {validationErrors.slice(0, 5).map((error, index) => (
                      <p key={index} className="text-sm text-red-700 mb-1">
                        {error}
                      </p>
                    ))}
                    {validationErrors.length > 5 && (
                      <p className="text-sm text-red-600 italic">
                        ... and {validationErrors.length - 5} more errors
                      </p>
                    )}
                  </div>
                  <button
                    onClick={onClearErrors}
                    className="text-xs text-red-600 hover:text-red-800 mt-2 underline"
                  >
                    Clear errors
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CSV Format Info */}
          {parsedEntries.length === 0 && (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">
                      CSV Format:
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      consumer_first_name, consumer_last_name, phone_1,
                      phone_2, address
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={onDownloadSample}
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download sample
                </Button>
              </div>

              {/* File Upload Area */}
              <div
                onDragEnter={onDrag}
                onDragLeave={onDrag}
                onDragOver={onDrag}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                  ? "border-primary bg-primary/5"
                  : "border-gray-300"
                  }`}
              >
                <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-sm font-medium mb-2">
                  Drag and drop CSV file here
                </p>
                <p className="text-xs text-gray-500 mb-4">or</p>
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90">
                    <Upload className="h-4 w-4" />
                    Select CSV File
                  </span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) =>
                      e.target.files && onFileSelect(e.target.files[0])
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </>
          )}

          {/* Parsed Entries Preview */}
          {parsedEntries.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">
                  Parsed Entries ({parsedEntries.length})
                </h3>
                <Button
                  onClick={onCancel}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>

              {/* Entries List */}
              <div className="max-h-[400px] overflow-y-auto space-y-2">
                {parsedEntries.map((entry, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg border"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {entry.consumer_first_name}{" "}
                          {entry.consumer_last_name}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          Phone 1: {entry.phone_1}
                        </p>
                        {entry.phone_2 && (
                          <p className="text-xs text-gray-600">
                            Phone 2: {entry.phone_2}
                          </p>
                        )}
                        {entry.address && (
                          <p className="text-xs text-gray-600">
                            Address: {entry.address}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Upload Button */}
              <Button
                onClick={onBulkUpload}
                disabled={loading}
                className="w-full"
                style={{ backgroundColor: "#000" }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span>
                    Uploading...
                  </span>
                ) : (
                  `Upload ${parsedEntries.length} ${parsedEntries.length === 1 ? "Entry" : "Entries"
                  }`
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
