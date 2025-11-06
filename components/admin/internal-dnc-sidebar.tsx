"use client";

import { X, Save, User, Phone, UserCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";

export interface InternalDNCFormValues {
  id?: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  created_by_name: string;
  created_by_email: string;
  remarks: string;
  created_at: string;
  status?: "active" | "removed";
  date_added?: string;
  removed_at?: string;
}

export const emptyInternalDNCValues: InternalDNCFormValues = {
  consumer_first_name: "",
  consumer_last_name: "",
  phone_1: "",
  phone_2: "",
  created_by_name: "",
  created_by_email: "",
  remarks: "",
  created_at: "",
  status: "active",
  date_added: "",
  removed_at: "",
};

interface InternalDNCSidebarProps {
  open: boolean;
  onClose: () => void;
  mode: "add" | "edit" | "view";
  values?: InternalDNCFormValues;
  onSave: (values: InternalDNCFormValues) => void;
  availableAgents: Array<{ id: string; name: string }>;
}

export function InternalDNCSidebar({
  open,
  onClose,
  mode,
  values = emptyInternalDNCValues,
  onSave,
  availableAgents,
}: InternalDNCSidebarProps) {
  const [formValues, setFormValues] = useState<InternalDNCFormValues>(values);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setFormValues(values);
  }, [values, open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    debugger;
    if (!formValues.consumer_first_name.trim()) {
      newErrors.consumer_first_name = "Consumer first name is required";
    }
    if (!formValues.consumer_last_name.trim()) {
      newErrors.consumer_last_name = "Consumer last name is required";
    }
    if (!formValues.phone_1.trim()) {
      newErrors.phone_1 = "Phone number is required";
    } else if (!/^\+?[\d\s\-()]+$/.test(formValues.phone_1)) {
      newErrors.phone_1 = "Invalid phone format";
    }

    if (!formValues.created_by_name.trim()) {
      newErrors.created_by_name = "Agent is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    console.log(formValues, validate(), "formValues");
    if (validate()) {
      onSave(formValues);
      onClose();
    }
  };

  const isReadOnly = mode === "view";

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-background z-50 shadow-2xl transform transition-transform duration-300 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 shadow-lg z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">
                {mode === "add" && "Add DNC Entry"}
                {mode === "edit" && "Edit DNC Entry"}
                {mode === "view" && "DNC Entry Details"}
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                {mode === "add" && "Register a new phone number"}
                {mode === "edit" && "Update DNC entry information"}
                {mode === "view" && "View DNC entry information"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Consumer Name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>Consumer First Name *</span>
              </div>
            </label>
            <Input
              type="text"
              value={formValues.consumer_first_name}
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  consumer_first_name: e.target.value,
                })
              }
              placeholder="Enter consumer name"
              disabled={isReadOnly}
              className={errors.consumer_name ? "border-red-500" : ""}
            />
            {errors.consumer_name && (
              <p className="text-sm text-red-500 mt-1">
                {errors.consumer_name}
              </p>
            )}
          </div>

          {/* Consumer Name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>Consumer Last Name *</span>
              </div>
            </label>
            <Input
              type="text"
              value={formValues.consumer_last_name}
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  consumer_last_name: e.target.value,
                })
              }
              placeholder="Enter consumer name"
              disabled={isReadOnly}
              className={errors.consumer_name ? "border-red-500" : ""}
            />
            {errors.consumer_name && (
              <p className="text-sm text-red-500 mt-1">
                {errors.consumer_name}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>Phone Number-1 *</span>
              </div>
            </label>
            <Input
              type="tel"
              value={formValues.phone_1}
              onChange={(e) =>
                setFormValues({ ...formValues, phone_1: e.target.value })
              }
              placeholder="+1 (555) 123-4567"
              disabled={isReadOnly}
              className={errors.phone_number ? "border-red-500" : ""}
            />
            {errors.phone_number && (
              <p className="text-sm text-red-500 mt-1">{errors.phone_number}</p>
            )}
          </div>
          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>Phone Number-2 *</span>
              </div>
            </label>
            <Input
              type="tel"
              value={formValues.phone_2}
              onChange={(e) =>
                setFormValues({ ...formValues, phone_2: e.target.value })
              }
              placeholder="+1 (555) 123-4567"
              disabled={isReadOnly}
              className={errors.phone_number ? "border-red-500" : ""}
            />
            {errors.phone_number && (
              <p className="text-sm text-red-500 mt-1">{errors.phone_number}</p>
            )}
          </div>
          {/* Added By */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-muted-foreground" />
                <span>Added By *</span>
              </div>
            </label>
            <select
              value={formValues.created_by_name}
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  created_by_name: e.target.value,
                })
              }
              disabled={isReadOnly}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background ${
                errors.created_by_name ? "border-red-500" : ""
              }`}
            >
              <option value="">Select agent</option>
              {availableAgents.map((agent) => (
                <option key={agent.id} value={agent.name}>
                  {agent.name}
                </option>
              ))}
            </select>
            {errors.created_by_name && (
              <p className="text-sm text-red-500 mt-1">
                {errors.created_by_name}
              </p>
            )}
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={formValues.status}
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  status: e.target.value as "active" | "removed",
                })
              }
              disabled={isReadOnly}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option value="active">Active</option>
              <option value="removed">Removed</option>
            </select>
          </div>

          {/* View Mode Info */}
          {isReadOnly && formValues.date_added && (
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Added:</strong>{" "}
                {new Date(formValues.date_added).toLocaleDateString()}
              </p>
              {formValues.removed_at && (
                <p className="text-sm text-muted-foreground mt-2">
                  <strong>Removed:</strong>{" "}
                  {new Date(formValues.removed_at).toLocaleDateString()}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          {!isReadOnly && (
            <div className="flex gap-3 pt-4 border-t">
              <button
                onClick={handleSave}
                className="flex-1 bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {mode === "add" ? "Add Entry" : "Save Changes"}
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 border rounded-lg font-semibold hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
