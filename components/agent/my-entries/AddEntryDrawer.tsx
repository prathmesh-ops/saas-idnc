import { memo } from "react";
import { X, Plus, User, Phone, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NewEntry {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
}

interface AddEntryDrawerProps {
  isOpen: boolean;
  newEntry: NewEntry;
  errors: Record<string, string>;
  loading: boolean;
  onFieldChange: (field: keyof NewEntry, value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

function AddEntryDrawer({
  isOpen,
  newEntry,
  errors,
  loading,
  onFieldChange,
  onCancel,
  onSubmit,
}: AddEntryDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onCancel}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[500px] bg-card border-l shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    Add New IDNC Entry
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Create a new IDNC registry entry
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
          <div className="flex-1 overflow-y-auto p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSubmit();
              }}
              className="space-y-6"
            >
              {/* Consumer Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <User className="h-4 w-4 text-primary" />
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newEntry.consumer_first_name}
                    onChange={(e) =>
                      onFieldChange("consumer_first_name", e.target.value)
                    }
                    placeholder="John"
                    className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${
                      errors.consumer_first_name ? "border-red-500" : ""
                    }`}
                  />
                  {errors.consumer_first_name && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.consumer_first_name}
                    </p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <User className="h-4 w-4 text-primary" />
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={newEntry.consumer_last_name}
                    onChange={(e) =>
                      onFieldChange("consumer_last_name", e.target.value)
                    }
                    placeholder="Doe"
                    className={`w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${
                      errors.consumer_last_name ? "border-red-500" : ""
                    }`}
                  />
                </div>
              </div>

              {/* Phone Numbers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <Phone className="h-4 w-4 text-primary" />
                    Phone Number 1 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={newEntry.phone_1}
                    onChange={(e) => onFieldChange("phone_1", e.target.value)}
                    placeholder="555-123-4567"
                    maxLength={12}
                    className={`w-full px-4 py-3 font-mono border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${
                      errors.phone_1 ? "border-red-500" : ""
                    }`}
                  />
                  {errors.phone_1 && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.phone_1}
                    </p>
                  )}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    Phone Number 2
                  </label>
                  <input
                    type="tel"
                    value={newEntry.phone_2}
                    onChange={(e) => onFieldChange("phone_2", e.target.value)}
                    placeholder="555-987-6543"
                    maxLength={12}
                    className={`w-full px-4 py-3 font-mono border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 ${
                      errors.phone_2 ? "border-red-500" : ""
                    }`}
                  />
                  {errors.phone_2 && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.phone_2}
                    </p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <svg
                    className="w-4 h-4 text-muted-foreground"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Address
                </label>
                <input
                  type="text"
                  value={newEntry.address}
                  onChange={(e) => onFieldChange("address", e.target.value)}
                  placeholder="123 Main St, City, State"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200"
                />
              </div>

              {/* Remarks */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  Remarks
                </label>
                <textarea
                  value={newEntry.remarks}
                  onChange={(e) => onFieldChange("remarks", e.target.value)}
                  placeholder="Additional notes or comments..."
                  rows={4}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background hover:border-primary/50 transition-all duration-200 resize-none"
                />
              </div>
            </form>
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
                onClick={onSubmit}
                className="flex-1 bg-gradient-to-r from-primary to-primary/80"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Add Entry
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default memo(AddEntryDrawer);
