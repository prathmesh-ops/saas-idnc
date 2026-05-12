import { memo } from "react";
import { Button } from "@/components/ui/button";

interface DeleteConfirmationDialogProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function DeleteConfirmationDialog({
  isOpen,
  onCancel,
  onConfirm,
}: DeleteConfirmationDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <h2 className="text-xl font-bold mb-2">Delete Entry</h2>
        <p className="text-muted-foreground mb-6">
          Are you sure you want to delete this entry? This action cannot be
          undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

export default memo(DeleteConfirmationDialog);
