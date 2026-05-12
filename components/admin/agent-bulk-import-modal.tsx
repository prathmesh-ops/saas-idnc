"use client";

import { Upload, X, CheckCircle2, AlertCircle } from "lucide-react";

interface BulkImportModalProps {
  open: boolean;
  onClose: () => void;
  importFile: File | null;
  setImportFile: (file: File | null) => void;
  importing: boolean;
  csvPreview: Array<any>;
  showPreview: boolean;
  setShowPreview: (show: boolean) => void;
  importResults: {
    total: number;
    successful: number;
    failed: number;
    duplicates: number;
    successList?: Array<{ email: string; agentName: string }>;
    failedList?: Array<{ email: string; agentName: string; reason: string }>;
    duplicatesList?: Array<{ email: string; agentName: string; reason: string }>;
  } | null;
  onBulkImport: () => void;
}

export function AgentBulkImportModal({
  open,
  onClose,
  importFile,
  setImportFile,
  importing,
  csvPreview,
  showPreview,
  setShowPreview,
  importResults,
  onBulkImport,
}: BulkImportModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Bulk Import Agents</h2>
            <button
              onClick={onClose}
              disabled={importing}
              className="p-2 hover:bg-muted rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* File Upload */}
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-4">
              Drag and drop CSV file here, or click to select
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setImportFile(file);
                }
              }}
              disabled={importing}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-5 h-5" />
              Select CSV File
            </label>
            {importFile && (
              <p className="mt-4 text-sm text-muted-foreground">
                Selected: {importFile.name}
              </p>
            )}
          </div>

          {/* Preview */}
          {csvPreview.length > 0 && (
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">CSV Preview</h3>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-sm text-primary hover:underline"
                >
                  {showPreview ? "Hide" : "Show"} Preview
                </button>
              </div>
              {showPreview && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        {Object.keys(csvPreview[0] || {}).map((key) => (
                          <th key={key} className="text-left p-2 font-medium">
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {csvPreview.slice(0, 5).map((row, idx) => (
                        <tr key={idx} className="border-b">
                          {Object.values(row).map((value, cellIdx) => (
                            <td key={cellIdx} className="p-2">
                              {String(value)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {csvPreview.length > 5 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Showing 5 of {csvPreview.length} rows
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Import Results */}
          {importResults && (
            <div className="border rounded-lg p-4 bg-card">
              <div className="flex items-start gap-3 mb-4">
                {importResults.successful === importResults.total ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                ) : importResults.failed > 0 ||
                  importResults.duplicates > 0 ? (
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <h4 className="text-sm font-semibold mb-3 text-foreground">
                    Import Summary
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">
                        Total
                      </p>
                      <p className="text-lg font-bold text-foreground">
                        {importResults.total}
                      </p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                      <p className="text-xs text-green-600 dark:text-green-400 mb-1">
                        Successful
                      </p>
                      <p className="text-lg font-bold text-green-700 dark:text-green-400">
                        {importResults.successful}
                      </p>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                      <p className="text-xs text-red-600 dark:text-red-400 mb-1">
                        Failed
                      </p>
                      <p className="text-lg font-bold text-red-700 dark:text-red-400">
                        {importResults.failed}
                      </p>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3">
                      <p className="text-xs text-orange-600 dark:text-orange-400 mb-1">
                        Duplicates
                      </p>
                      <p className="text-lg font-bold text-orange-700 dark:text-orange-400">
                        {importResults.duplicates}
                      </p>
                    </div>
                  </div>

                  {/* Success List */}
                  {importResults.successList &&
                    importResults.successList.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Successfully Imported (
                          {importResults.successList.length})
                        </p>
                        <div className="max-h-32 overflow-y-auto bg-green-50 dark:bg-green-900/10 rounded p-2">
                          <ul className="text-xs space-y-1">
                            {importResults.successList.map(
                              (agent, idx) => (
                                <li
                                  key={idx}
                                  className="text-green-700 dark:text-green-400"
                                >
                                  • {agent.agentName} ({agent.email})
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    )}

                  {/* Duplicates List */}
                  {importResults.duplicatesList &&
                    importResults.duplicatesList.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-orange-700 dark:text-orange-400 mb-2 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Duplicate Entries (
                          {importResults.duplicatesList.length})
                        </p>
                        <div className="max-h-32 overflow-y-auto bg-orange-50 dark:bg-orange-900/10 rounded p-2">
                          <ul className="text-xs space-y-1">
                            {importResults.duplicatesList.map(
                              (agent, idx) => (
                                <li
                                  key={idx}
                                  className="text-orange-700 dark:text-orange-400"
                                >
                                  • {agent.agentName} ({agent.email}) -{" "}
                                  {agent.reason}
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    )}

                  {/* Failed List */}
                  {importResults.failedList &&
                    importResults.failedList.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Failed Imports ({importResults.failedList.length})
                        </p>
                        <div className="max-h-32 overflow-y-auto bg-red-50 dark:bg-red-900/10 rounded p-2">
                          <ul className="text-xs space-y-1">
                            {importResults.failedList.map(
                              (agent, idx) => (
                                <li
                                  key={idx}
                                  className="text-red-700 dark:text-red-400"
                                >
                                  • {agent.agentName} ({agent.email}) -{" "}
                                  {agent.reason}
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-muted/50 rounded-lg p-4 border">
            <p className="text-sm font-medium mb-2 text-foreground">
              File Format Requirements:
            </p>
            <ul className="text-xs text-muted-foreground space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>
                  <strong>Required columns:</strong> agentName, email, password
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>
                  <strong>Optional columns:</strong> phone, status (active/inactive)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Email addresses must be unique and valid</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>
                  Password must be at least 8 characters with uppercase,
                  lowercase, number, and special character
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>
                  Phone numbers should include country code (e.g., +1
                  555-123-4567)
                </span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onBulkImport}
              disabled={!importFile || importing}
              className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {importing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Import Agents
                </>
              )}
            </button>
            <button
              onClick={() => {
                onClose();
                setImportFile(null);
              }}
              disabled={importing}
              className="px-6 py-3 border rounded-lg font-semibold hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
