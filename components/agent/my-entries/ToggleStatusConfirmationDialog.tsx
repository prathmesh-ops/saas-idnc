import { memo } from "react";
import { Button } from "@/components/ui/button";
import { DNCEntry } from "@/types/dnc";

interface ToggleStatusConfirmationDialogProps {
  isOpen: boolean;
  entryId: string | null;
  entries: DNCEntry[];
  isToggling: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function ToggleStatusConfirmationDialog({
  isOpen,
  entryId,
  entries,
  isToggling,
  onCancel,
  onConfirm,
}: ToggleStatusConfirmationDialogProps) {
  if (!isOpen || !entryId) return null;

  const entry = entries.find((e) => e.id === entryId);
  if (!entry) return null;

  const isDeactivation = entry.status === "active";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <h2 className="text-xl font-bold mb-2">
          {isDeactivation ? "Request Entry Deactivation" : "Activate Entry"}
        </h2>
        <p className="text-muted-foreground mb-6">
          {isDeactivation
            ? "This will submit a deactivation request for admin review. You'll need to provide supporting documents and notes explaining why this entry should be deactivated."
            : "Are you sure you want to activate this entry? It will be marked as active."}
        </p>
        <div className="flex gap-3 justify-end">
          <Button onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isToggling}
            className={
              isDeactivation
                ? "bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            }
          >
            {isToggling ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                Processing...
              </>
            ) : (
              <>{isDeactivation ? "Request Deactivation" : "Activate"}</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default memo(ToggleStatusConfirmationDialog);
