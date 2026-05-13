"use client";

import { X, Save, User, Mail, Phone } from "lucide-react";
import { useState, useEffect, useRef, memo } from "react";
import { Input } from "@/components/ui/input";

export interface AgentFormValues {
  id?: string;
  agent_name: string;
  email: string;
  phone?: string;
  status?: "active" | "inactive";
}

export const emptyAgentValues: AgentFormValues = {
  agent_name: "",
  email: "",
  phone: "",
  status: "active",
};

interface AgentSidebarProps {
  open: boolean;
  onClose: () => void;
  mode: "add" | "edit" | "view";
  values?: AgentFormValues;
  onSave: (values: AgentFormValues) => void;
  preserveValues?: AgentFormValues;
  loadingModal?: boolean;
}

export const AgentSidebar = memo(function AgentSidebar({
  open,
  onClose,
  mode,
  values = emptyAgentValues,
  onSave,
  preserveValues,
  loadingModal
}: AgentSidebarProps) {
  const [formValues, setFormValues] = useState<AgentFormValues>(values);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Refs for auto-focus
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Use preserved values if available (for error scenarios), otherwise use initial values
    const initialValues = preserveValues || values;
    setFormValues(initialValues);
    // Only clear errors if there are no preserved values (i.e., not an error scenario)
    if (!preserveValues) {
      setErrors({});
    }
  }, [values, open, preserveValues]);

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

  // Listen for field errors from parent component
  useEffect(() => {
    const handleFieldError = (event: CustomEvent) => {
      setErrors(event.detail);
    };

    window.addEventListener('agentFormError', handleFieldError as EventListener);

    return () => {
      window.removeEventListener('agentFormError', handleFieldError as EventListener);
    };
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    // Agent name validation with trim
    const trimmedName = formValues.agent_name.trim();
    if (!trimmedName) {
      newErrors.agent_name = "Agent name is required";
    } else if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
      newErrors.agent_name = "Agent name should contain only letters and spaces";
    }

    // Email validation
    const trimmedEmail = formValues.email.trim();
    if (!trimmedEmail) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = "Enter a valid email address.";
    }

    // Phone validation - must be 10 digits
    const trimmedPhone = (formValues.phone || '').trim();
    if (!trimmedPhone) {
      newErrors.phone = "Phone number is required";
    } else {
      const digitsOnly = trimmedPhone.replace(/\D/g, '');
      if (digitsOnly.length !== 10) {
        newErrors.phone = "Enter a valid 10-digit mobile number.";
      }
    }

    setErrors(newErrors);

    // Auto-focus on first error field
    if (newErrors.agent_name && nameRef.current) {
      nameRef.current.focus();
    } else if (newErrors.email && emailRef.current) {
      emailRef.current.focus();
    } else if (newErrors.phone && phoneRef.current) {
      phoneRef.current.focus();
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      // Trim and capitalize agent name
      const processedValues = {
        ...formValues,
        agent_name: formValues.agent_name
          .trim()
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' '),
        email: formValues.email.trim().toLowerCase(),
        phone: formValues.phone ? formValues.phone.replace(/\s/g, '') : undefined,
      };
      onSave(processedValues);
      // Only close if there are no errors (let parent handle closing based on success/error)
    }
  };

  const isReadOnly = mode === "view";

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={() => { onClose(); setFormValues(emptyAgentValues); }}
      />

      {/* Sidebar */}
      <div className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-background z-50 shadow-2xl transform transition-transform duration-300 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-800 to-slate-900 text-white p-6 shadow-lg z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-blue-100 font-bold">
                {mode === "add" && "Add Agent"}
                {mode === "edit" && "Edit Agent"}
                {mode === "view" && "Agent Details"}
              </h2>
              <p className="text-sm text-blue-100 mt-1">
                {mode === "add" && "Create a new agent profile"}
                {mode === "edit" && "Update agent information"}
                {mode === "view" && "View agent information"}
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
          {/* Agent Name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>Agent Name *</span>
              </div>
            </label>
            <Input
              ref={nameRef}
              type="text"
              value={formValues.agent_name}
              onChange={(e) => {
                // Only allow letters and spaces
                const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                setFormValues({ ...formValues, agent_name: value });
                // Clear name error when user starts typing
                if (errors.agent_name) {
                  setErrors({ ...errors, agent_name: '' });
                }
              }}
              placeholder="Enter agent name"
              disabled={isReadOnly || loadingModal}
              className={errors.agent_name ? "border-red-500 focus:border-red-500" : ""}
            />
            {errors.agent_name && (
              <p className="text-sm text-red-500 mt-1">{errors.agent_name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>Email *</span>
              </div>
            </label>
            <Input
              ref={emailRef}
              type="email"
              value={formValues.email}
              onChange={(e) => {
                setFormValues({ ...formValues, email: e.target.value });
                // Clear email error when user starts typing
                if (errors.email) {
                  setErrors({ ...errors, email: '' });
                }
              }}
              placeholder="agent@example.com"
              disabled={isReadOnly || mode === "edit" || loadingModal}
              className={errors.email ? "border-red-500 focus:border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-sm text-red-500 mt-1">{errors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>Phone *</span>
              </div>
            </label>
            <Input
              ref={phoneRef}
              type="tel"
              value={formValues.phone || ""}
              onChange={(e) => {
                // Format phone number as XXX-XXX-XXXX
                const digitsOnly = e.target.value.replace(/\D/g, '');
                const limitedDigits = digitsOnly.slice(0, 10);
                let formattedValue = limitedDigits;
                if (limitedDigits.length > 6) {
                  formattedValue = `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
                } else if (limitedDigits.length > 3) {
                  formattedValue = `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3)}`;
                }
                setFormValues({ ...formValues, phone: formattedValue });
                // Clear phone error when user starts typing
                if (errors.phone) {
                  setErrors({ ...errors, phone: '' });
                }
              }}
              placeholder="123-456-7890"
              disabled={isReadOnly || loadingModal}
              maxLength={12}
              className={errors.phone ? "border-red-500 focus:border-red-500" : ""}
            />
            {errors.phone && (
              <p className="text-sm text-red-500 mt-1">{errors.phone}</p>
            )}
          </div>

          {/* Status */}
          {mode !== "add" && <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={formValues.status}
              onChange={(e) =>
                setFormValues({
                  ...formValues,
                  status: e.target.value as "active" | "inactive",
                })
              }
              disabled={isReadOnly || loadingModal}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option value="active">Activate</option>
              <option value="inactive">Deactivate</option>
            </select>
          </div>}

          {/* Actions */}
          {!isReadOnly && (
            <div className="flex gap-3 pt-4 border-t">
              <button
                disabled={loadingModal}
                onClick={handleSave}
                className="flex-1 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingModal ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {mode === "add" ? "Creating..." : "Saving..."}
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    {mode === "add" ? "Create Agent" : "Save Changes"}
                  </>
                )}
              </button>
              <button
                disabled={loadingModal}
                onClick={() => { onClose(); setFormValues(emptyAgentValues); }}
                className="px-6 py-3 border rounded-lg font-semibold hover:bg-muted transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
});
