import { memo, useRef } from "react";
import { Upload, X, Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ParsedEntry {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
  status: string;
}

interface BulkUploadModalProps {
  isOpen: boolean;
  csvFile: File | null;
  parsedEntries: ParsedEntry[];
  dragActive: boolean;
  loading: boolean;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileSelect: (file: File) => void;
  onCancel: () => void;
  onUpload: () => void;
  onDownloadSample: () => void;
  onClearFile: () => void;
}

function BulkUploadModal({
  isOpen,
  csvFile,
  parsedEntries,
  dragActive,
  loading,
  onDrag,
  onDrop,
  onFileSelect,
  onCancel,
  onUpload,
  onDownloadSample,
  onClearFile,
}: BulkUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onCancel}
      />
      <div className="fixed inset-y-0 right-0 w-full max-w-xl bg-background shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
                <Upload className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Bulk Upload Entries</h2>
                <p className="text-sm text-muted-foreground">
                  Upload a CSV file with IDNC entries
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
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Download Sample */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
            <div>
              <p className="font-medium">Need a template?</p>
              <p className="text-sm text-muted-foreground">
                Download our sample CSV file
              </p>
            </div>
            <Button
              onClick={onDownloadSample}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Download Sample
            </Button>
          </div>

          {/* Drop Zone */}
          <div
            onDragEnter={onDrag}
            onDragLeave={onDrag}
            onDragOver={onDrag}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
          >
            <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="font-medium mb-2">
              Drag and drop your CSV file here
            </p>
            <p className="text-sm text-muted-foreground mb-4">or</p>
            <label className="cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) =>
                  e.target.files?.[0] && onFileSelect(e.target.files[0])
                }
              />
              <span className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                Browse Files
              </span>
            </label>
          </div>

          {/* Selected File */}
          {csvFile && (
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-800 dark:text-green-200">
                    {csvFile.name}
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    {parsedEntries.length} entries parsed
                  </p>
                </div>
              </div>
              <button
                onClick={onClearFile}
                className="p-2 hover:bg-green-100 dark:hover:bg-green-900 rounded-lg transition-colors"
              >
                <X className="h-4 w-4 text-green-600" />
              </button>
            </div>
          )}

          {/* Preview */}
          {parsedEntries.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Preview (First 5 entries)</h3>
              <div className="border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-3 text-left font-medium">Name</th>
                      <th className="p-3 text-left font-medium">Phone 1</th>
                      <th className="p-3 text-left font-medium">Phone 2</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedEntries.slice(0, 5).map((entry, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="p-3">
                          {entry.consumer_first_name} {entry.consumer_last_name}
                        </td>
                        <td className="p-3 font-mono">{entry.phone_1}</td>
                        <td className="p-3 font-mono">{entry.phone_2 || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedEntries.length > 5 && (
                <p className="text-sm text-muted-foreground text-center">
                  And {parsedEntries.length - 5} more entries...
                </p>
              )}
            </div>
          )}

          {/* Format Info */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
              CSV Format Requirements
            </h4>
            <ul className="text-sm text-blue-600 dark:text-blue-400 space-y-1">
              <li>
                • Headers: consumer_first_name, consumer_last_name, phone_1,
                phone_2, address, remarks
              </li>
              <li>• First name and phone_1 are required</li>
              <li>• Phone numbers must be 10 digits</li>
              <li>• Address max 250 chars, remarks max 200 chars</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gradient-to-r from-muted/30 to-transparent">
          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={onUpload}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700"
              disabled={loading || parsedEntries.length === 0}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload {parsedEntries.length} Entries
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(BulkUploadModal);
