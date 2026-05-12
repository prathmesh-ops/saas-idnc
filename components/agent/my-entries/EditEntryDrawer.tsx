import { memo, useRef } from "react";
import { X, Edit, User, Phone, FileSpreadsheet, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DNCEntry } from "@/types/dnc";

interface EditFormData {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
}

interface EditEntryDrawerProps {
  entry: DNCEntry | null;
  formData: EditFormData;
  fieldErrors: Record<string, string>;
  firstNameRef: React.RefObject<HTMLInputElement>;
  lastNameRef: React.RefObject<HTMLInputElement>;
  phone1Ref: React.RefObject<HTMLInputElement>;
  phone2Ref: React.RefObject<HTMLInputElement>;
  addressRef: React.RefObject<HTMLInputElement>;
  remarksRef: React.RefObject<HTMLTextAreaElement>;
  onFieldChange: (name: string, value: string) => void;
  onPhoneChange: (field: "phone_1" | "phone_2", value: string) => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

function EditEntryDrawer({
  entry,
  formData,
  fieldErrors,
  firstNameRef,
  lastNameRef,
  phone1Ref,
  phone2Ref,
  addressRef,
  remarksRef,
  onFieldChange,
  onPhoneChange,
  onCancel,
  onSubmit,
}: EditEntryDrawerProps) {
  if (!entry) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onCancel}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-background shadow-2xl z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-xl">
                <Edit className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Edit IDNC Entry
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Update entry information
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Edit Form */}
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Entry ID Display */}
            <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Entry ID
                </p>
              </div>
              <p className="font-mono text-sm text-foreground">
                {entry.id}
              </p>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="group/input">
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <User className="h-4 w-4 text-emerald-600" />
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={firstNameRef}
                  type="text"
                  value={formData.consumer_first_name}
                  onChange={(e) =>
                    onFieldChange("consumer_first_name", e.target.value)
                  }
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                    fieldErrors.consumer_first_name
                      ? "border-red-400 bg-red-50/50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                />
                {fieldErrors.consumer_first_name && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" />
                    {fieldErrors.consumer_first_name}
                  </p>
                )}
              </div>
              <div className="group/input">
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <User className="h-4 w-4 text-emerald-600" />
                  Last Name
                </label>
                <input
                  ref={lastNameRef}
                  type="text"
                  value={formData.consumer_last_name}
                  onChange={(e) =>
                    onFieldChange("consumer_last_name", e.target.value)
                  }
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                    fieldErrors.consumer_last_name
                      ? "border-red-400 bg-red-50/50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                />
                {fieldErrors.consumer_last_name && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" />
                    {fieldErrors.consumer_last_name}
                  </p>
                )}
              </div>
            </div>

            {/* Phone Numbers */}
            <div className="grid grid-cols-2 gap-4">
              <div className="group/input">
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <Phone className="h-4 w-4 text-emerald-600" />
                  Phone Number 1 <span className="text-red-500">*</span>
                </label>
                <input
                  ref={phone1Ref}
                  type="tel"
                  value={formData.phone_1}
                  onChange={(e) =>
                    onPhoneChange("phone_1", e.target.value)
                  }
                  placeholder="XXX-XXX-XXXX"
                  maxLength={12}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base font-mono transition-all duration-200 ${
                    fieldErrors.phone_1
                      ? "border-red-400 bg-red-50/50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                />
                {fieldErrors.phone_1 && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" />
                    {fieldErrors.phone_1}
                  </p>
                )}
              </div>
              <div className="group/input">
                <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  Phone Number 2
                </label>
                <input
                  ref={phone2Ref}
                  type="tel"
                  value={formData.phone_2}
                  onChange={(e) =>
                    onPhoneChange("phone_2", e.target.value)
                  }
                  placeholder="XXX-XXX-XXXX"
                  maxLength={12}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base font-mono transition-all duration-200 ${
                    fieldErrors.phone_2
                      ? "border-red-400 bg-red-50/50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                />
                {fieldErrors.phone_2 && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" />
                    {fieldErrors.phone_2}
                  </p>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="group/input">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Address
              </label>
              <input
                ref={addressRef}
                type="text"
                value={formData.address}
                onChange={(e) => onFieldChange("address", e.target.value)}
                placeholder="Enter complete address"
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                  fieldErrors.address
                    ? "border-red-400 bg-red-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              />
              {fieldErrors.address && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4" />
                  {fieldErrors.address}
                </p>
              )}
            </div>

            {/* Remarks */}
            <div className="group/input">
              <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Remarks
              </label>
              <textarea
                ref={remarksRef}
                value={formData.remarks}
                onChange={(e) => onFieldChange("remarks", e.target.value)}
                placeholder="Add any additional notes or remarks"
                rows={4}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none text-base transition-all duration-200 ${
                  fieldErrors.remarks
                    ? "border-red-400 bg-red-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              />
              {fieldErrors.remarks && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4" />
                  {fieldErrors.remarks}
                </p>
              )}
            </div>

            {/* Status Display */}
            <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Current Status
                  </p>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                      entry.status === "active"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        entry.status === "active" ? "bg-emerald-500" : "bg-gray-500"
                      }`}
                    ></div>
                    {entry.status}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Created By
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {entry.created_by_name}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                onClick={onCancel}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Update Entry
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default memo(EditEntryDrawer);
