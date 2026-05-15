"use client";

import { X, Upload, Download, AlertCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BulkUploadDrawerProps {
  showBulkUpload: boolean;
  parsedNumbers: string[];
  dragActive: boolean;
  loading: boolean;
  onCancel: () => void;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileSelect: (file: File) => void;
  onDownloadSample: () => void;
  onBulkVerify: () => void;
  onRemoveNumber: (index: number) => void;
}

export function BulkUploadDrawer({
  showBulkUpload,
  parsedNumbers,
  dragActive,
  loading,
  onCancel,
  onDrag,
  onDrop,
  onFileSelect,
  onDownloadSample,
  onBulkVerify,
  onRemoveNumber,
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
              <h2 className="text-xl font-semibold">Bulk Verify Numbers</h2>
              <p className="text-sm text-gray-600 mt-1">
                Upload a CSV file with phone numbers to verify
              </p>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* CSV Format Info */}
          {parsedNumbers.length === 0 && (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">
                      CSV Format:
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      phone_number
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      Example: (555) 123-4567
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={onDownloadSample}
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full gap-2"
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
                  <span className="inline-flex items-center gap-2 px-2 py-1 bg-primary text-white rounded-lg hover:opacity-90">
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

          {/* Parsed Numbers Preview */}
          {parsedNumbers.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">
                  Phone Numbers ({parsedNumbers.length})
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

              {/* Numbers List */}
              <div className="max-h-[400px] overflow-y-auto space-y-2">
                {parsedNumbers.map((number, index) => (
                  <div
                    key={index}
                    className="p-2 bg-gray-50 rounded-lg border flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="font-mono text-xs">{number}</span>
                      <span className="text-xs text-gray-500">
                        #{index + 1}
                      </span>
                    </div>
                    <button
                      onClick={() => onRemoveNumber(index)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Verify Button */}
              <Button
                onClick={onBulkVerify}
                disabled={loading}
                className="w-full"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span>
                    Verifying...
                  </span>
                ) : (
                  `Verify ${parsedNumbers.length} ${parsedNumbers.length === 1 ? "Number" : "Numbers"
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
