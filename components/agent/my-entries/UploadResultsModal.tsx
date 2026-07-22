import { memo } from "react";
import { CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UploadResults {
  totalProcessed: number;
  successCount: number;
  failedCount: number;
  duplicateCount: number;
  successEntries: any[];
  failedEntries: any[];
  duplicateEntries: any[];
}

interface UploadResultsModalProps {
  isOpen: boolean;
  results: UploadResults | null;
  onClose: () => void;
}

function UploadResultsModal({ isOpen, results, onClose }: UploadResultsModalProps) {
  if (!isOpen || !results) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <div className="text-center mb-6">
          <div
            className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${
              results.failedCount === 0 ? "bg-green-100" : "bg-yellow-100"
            }`}
          >
            {results.failedCount === 0 ? (
              <CheckCircle className="h-8 w-8 text-green-600" />
            ) : (
              <AlertCircle className="h-8 w-8 text-yellow-600" />
            )}
          </div>
          <h3 className="text-xl font-bold mb-2">Upload Complete</h3>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <span className="text-green-700 dark:text-green-300">
              Successful
            </span>
            <span className="font-bold text-green-700 dark:text-green-300">
              {results.successCount}
            </span>
          </div>
          {results.duplicateCount > 0 && (
            <div className="flex justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <span className="text-yellow-700 dark:text-yellow-300">
                Duplicates
              </span>
              <span className="font-bold text-yellow-700 dark:text-yellow-300">
                {results.duplicateCount}
              </span>
            </div>
          )}
          {results.failedCount > 0 && (
            <div className="flex justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <span className="text-red-700 dark:text-red-300">Failed</span>
              <span className="font-bold text-red-700 dark:text-red-300">
                {results.failedCount}
              </span>
            </div>
          )}
        </div>

        <Button onClick={onClose} className="w-full">
          Close
        </Button>
      </div>
    </div>
  );
}

export default memo(UploadResultsModal);
