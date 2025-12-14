"use client";

import { X, Save, User, Phone, UserCheck } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";

export interface InternalDNCFormValues {
  id?: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address?: string;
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
  address: "",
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
  
  // Refs for auto-focus
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const phone1Ref = useRef<HTMLInputElement>(null);
  const phone2Ref = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const remarksRef = useRef<HTMLTextAreaElement>(null);
  const agentRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    setFormValues(values);
    setErrors({}); // Reset errors when form values change
  }, [values, open]);
console.log(formValues,"formValues")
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
    let firstErrorField: keyof typeof refsObject | null = null;

    // Define refs object
    const refsObject = {
      firstNameRef,
      lastNameRef,
      phone1Ref,
      phone2Ref,
      addressRef,
      remarksRef,
      agentRef
    };

    // First Name validation
    if (!formValues.consumer_first_name?.trim()) {
      newErrors.consumer_first_name = "First name is required";
      if (!firstErrorField) firstErrorField = 'firstNameRef';
    } else if (!/^[a-zA-Z\s]+$/.test(formValues.consumer_first_name?.trim())) {
      newErrors.consumer_first_name = "First name can only contain letters and spaces";
      if (!firstErrorField) firstErrorField = 'firstNameRef';
    } else if (formValues.consumer_first_name?.trim().length < 2) {
      newErrors.consumer_first_name = "First name must be at least 2 characters";
      if (!firstErrorField) firstErrorField = 'firstNameRef';
    }

    // Last Name validation
    if (!formValues.consumer_last_name?.trim()) {
      newErrors.consumer_last_name = "Last name is required";
      if (!firstErrorField) firstErrorField = 'lastNameRef';
    } else if (!/^[a-zA-Z\s]+$/.test(formValues.consumer_last_name?.trim())) {
      newErrors.consumer_last_name = "Last name can only contain letters and spaces";
      if (!firstErrorField) firstErrorField = 'lastNameRef';
    } else if (formValues.consumer_last_name?.trim().length < 2) {
      newErrors.consumer_last_name = "Last name must be at least 2 characters";
      if (!firstErrorField) firstErrorField = 'lastNameRef';
    }

    // Phone 1 validation
    const phone1Digits = formValues.phone_1?.replace(/\D/g, '');
    if (!phone1Digits) {
      newErrors.phone_1 = "Phone number 1 is required";
      if (!firstErrorField) firstErrorField = 'phone1Ref';
    } else if (!/^\d{3}-\d{3}-\d{4}$/.test(formValues.phone_1)) {
      newErrors.phone_1 = "Phone number must be in xxx-xxx-xxxx format";
      if (!firstErrorField) firstErrorField = 'phone1Ref';
    } else if (phone1Digits.length !== 10) {
      newErrors.phone_1 = "Phone number must be exactly 10 digits";
      if (!firstErrorField) firstErrorField = 'phone1Ref';
    }

    // Phone 2 validation (optional but if provided, must be in xxx-xxx-xxxx format)
    if (formValues.phone_2) {
      const phone2Digits = formValues.phone_2?.replace(/\D/g, '');
      if (!/^\d{3}-\d{3}-\d{4}$/.test(formValues.phone_2)) {
        newErrors.phone_2 = "Phone number must be in xxx-xxx-xxxx format";
        if (!firstErrorField) firstErrorField = 'phone2Ref';
      } else if (phone2Digits.length !== 10) {
        newErrors.phone_2 = "Phone number must be exactly 10 digits";
        if (!firstErrorField) firstErrorField = 'phone2Ref';
      }
    }

    // Remarks validation
    if (!formValues.remarks?.trim()) {
      newErrors.remarks = "Remarks are required";
      if (!firstErrorField) firstErrorField = 'remarksRef';
    }

    // Agent validation
    if (!formValues.created_by_name?.trim()) {
      newErrors.created_by_name = "Agent selection is required";
      if (!firstErrorField) firstErrorField = 'agentRef';
    }

    setErrors(newErrors);

    // Auto-focus on first error field
    if (firstErrorField) {
      refsObject[firstErrorField]?.current?.focus();
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      return; // Don't save if validation fails
    }
    onSave(formValues);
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
              onChange={(e) => {
                // Only allow letters and spaces
                const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                setFormValues({
                  ...formValues,
                  consumer_first_name: value,
                });
              }}
              placeholder="Enter consumer name"
              disabled={isReadOnly}
              className={errors.consumer_first_name ? "border-red-500" : ""}
              ref={firstNameRef}
            />
            {errors.consumer_first_name && (
              <p className="text-sm text-red-500 mt-1">
                {errors.consumer_first_name}
              </p>
            )}
          </div>

          {/* Consumer Last Name */}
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
              onChange={(e) => {
                // Only allow letters and spaces
                const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                setFormValues({
                  ...formValues,
                  consumer_last_name: value,
                });
              }}
              placeholder="Enter consumer last name"
              disabled={isReadOnly}
              className={errors.consumer_last_name ? "border-red-500" : ""}
              ref={lastNameRef}
            />
            {errors.consumer_last_name && (
              <p className="text-sm text-red-500 mt-1">
                {errors.consumer_last_name}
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
              onChange={(e) => {
                // Format phone number as xxx-xxx-xxxx
                let value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
                if (value.length >= 6) {
                  value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6, 10);
                } else if (value.length >= 3) {
                  value = value.slice(0, 3) + '-' + value.slice(3, 6);
                }
                setFormValues({ ...formValues, phone_1: value });
              }}
              placeholder="xxx-xxx-xxxx"
              disabled={isReadOnly}
              className={errors.phone_1 ? "border-red-500" : ""}
              ref={phone1Ref}
            />
            {errors.phone_1 && (
              <p className="text-sm text-red-500 mt-1">{errors.phone_1}</p>
            )}
          </div>
          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>Phone Number-2</span>
              </div>
            </label>
            <Input
              type="tel"
              value={formValues.phone_2}
              onChange={(e) => {
                // Format phone number as xxx-xxx-xxxx
                let value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
                if (value.length >= 6) {
                  value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6, 10);
                } else if (value.length >= 3) {
                  value = value.slice(0, 3) + '-' + value.slice(3, 6);
                }
                setFormValues({ ...formValues, phone_2: value });
              }}
              placeholder="xxx-xxx-xxxx"
              disabled={isReadOnly}
              className={errors.phone_2 ? "border-red-500" : ""}
              ref={phone2Ref}
            />
            {errors.phone_2 && (
              <p className="text-sm text-red-500 mt-1">{errors.phone_2}</p>
            )}
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>Address</span>
              </div>
            </label>
            <Input
              type="text"
              value={formValues.address || ""}
              onChange={(e) =>
                setFormValues({ ...formValues, address: e.target.value })
              }
              placeholder="Enter address"
              disabled={isReadOnly}
              className=""
              ref={addressRef}
            />
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>Remarks *</span>
              </div>
            </label>
            <textarea
              value={formValues.remarks || ""}
              onChange={(e) =>
                setFormValues({ ...formValues, remarks: e.target.value })
              }
              placeholder="Enter remarks"
              disabled={isReadOnly}
              rows={3}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background resize-none ${errors.remarks ? "border-red-500" : ""}`}
              ref={remarksRef}
            />
            {errors.remarks && (
              <p className="text-sm text-red-500 mt-1">{errors.remarks}</p>
            )}
          </div>

          {/* Added By */}
        {mode !== "edit" &&  <div>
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
              ref={agentRef}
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
          </div>}

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={formValues.status === "removed" ? "Deactive" : formValues.status}
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  //@ts-ignore
                  status: e.target.value === "Deactive" ? "removed" : e.target.value,
                })
              }
              disabled={isReadOnly}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option value="active">Active</option>
              <option value="Deactive">Deactive</option>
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
