"use client";

import { Input } from "@/components/ui/input";
import { WizardFormData } from "@/lib/types/organization";

interface Step2AdminSetupProps {
  data: WizardFormData["step2"];
  onChange: (data: Partial<WizardFormData["step2"]>) => void;
  errors: Record<string, string>;
  isEditMode?: boolean;
}

export function Step2AdminSetup({
  data,
  onChange,
  errors,
  isEditMode = false,
}: Step2AdminSetupProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Admin Setup</h2>
        <p className="text-muted-foreground">
          Configure the primary administrator for this organization
        </p>
      </div>

      {/* Admin Full Name */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Admin Full Name <span className="text-destructive">*</span>
        </label>
        <Input
          placeholder="Enter admin full name"
          value={data.adminName}
          onChange={(e) => {
            const value = e.target.value.replace(/[^a-zA-Z\s]/g, "");
            onChange({ adminName: value });
          }}
          className={errors.adminName ? "border-destructive" : ""}
        />
        {errors.adminName && (
          <p className="text-sm text-destructive">{errors.adminName}</p>
        )}
        <p className="text-xs text-muted-foreground">2-100 characters</p>
      </div>

      {/* Admin Email */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Admin Email <span className="text-destructive">*</span>
        </label>
        <Input
          type="email"
          placeholder="admin@example.com"
          value={data.adminEmail}
          onChange={(e) => {
            const value = e.target.value.replace(/[^a-zA-Z0-9@._-]/g, "");
            onChange({ adminEmail: value });
          }}
          className={errors.adminEmail ? "border-destructive" : ""}
        />
        {errors.adminEmail && (
          <p className="text-sm text-destructive">{errors.adminEmail}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Must be a valid, unique email address
        </p>
      </div>

      {/* Admin Phone */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Admin Phone (Optional)
        </label>
        <Input
          type="tel"
          placeholder="+15550000"
          value={data.adminPhone}
          onChange={(e) => {
            // Allow only one + at the start, then digits only
            const value = e.target.value.replace(/(?!^\+)\D/g, "");
            onChange({ adminPhone: value });
          }}
        />

        <p className="text-xs text-muted-foreground">International format</p>
      </div>

      {/* Send Invitation Toggle */}
      {/* <div className="space-y-4 rounded-lg border border-border p-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={data.sendInvite}
            onChange={(e) => onChange({ sendInvite: e.target.checked })}
            className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
          />
          <div>
            <span className="text-sm font-medium text-foreground">
              Send Invitation
            </span>
            <p className="text-xs text-muted-foreground">
              Send an email invitation to the admin
            </p>
          </div>
        </label>

        {data.sendInvite && (
          <div className="space-y-2 pl-7">
            <label className="text-sm font-medium text-foreground">
              Invitation Expiry
            </label>
            <div className="space-y-2">
              {[
                { value: "30min", label: "30 minutes" },
                { value: "1hour", label: "1 hour" },
                { value: "24hours", label: "24 hours" },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="inviteExpiry"
                    value={option.value}
                    checked={data.inviteExpiry === option.value}
                    onChange={(e) =>
                      onChange({ inviteExpiry: e.target.value as any })
                    }
                    className="h-4 w-4 border-border text-primary focus:ring-2 focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div> */}
    </div>
  );
}
