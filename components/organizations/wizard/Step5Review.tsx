"use client";

import { WizardFormData } from "@/lib/types/organization";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit } from "lucide-react";

interface Step5ReviewProps {
  formData: WizardFormData;
  onEdit: (step: number) => void;
  onChange: (data: Partial<WizardFormData["step5"]>) => void;
  errors: Record<string, string>;
}

export function Step5Review({ formData, onEdit, onChange, errors }: Step5ReviewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Review & Confirm</h2>
        <p className="text-muted-foreground">
          Review all information before creating the organization
        </p>
      </div>

      {/* Step 1: Basic Info */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Basic Information</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEdit(1)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Organization Name</p>
            <p className="font-medium text-foreground">{formData.step1.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Slug</p>
            <p className="font-medium text-foreground">{formData.step1.slug}</p>
          </div>
          {formData.step1.description && (
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground">Description</p>
              <p className="font-medium text-foreground">{formData.step1.description}</p>
            </div>
          )}
          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground">Tenant URL</p>
            <p className="font-mono text-sm text-primary">
              https://{formData.step1.slug}.idnc.app
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Admin Setup */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Admin Setup</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEdit(2)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Admin Name</p>
            <p className="font-medium text-foreground">{formData.step2.adminName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Admin Email</p>
            <p className="font-medium text-foreground">{formData.step2.adminEmail}</p>
          </div>
          {formData.step2.adminPhone && (
            <div>
              <p className="text-sm text-muted-foreground">Admin Phone</p>
              <p className="font-medium text-foreground">{formData.step2.adminPhone}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">Send Invitation</p>
            <p className="font-medium text-foreground">
              {formData.step2.sendInvite ? "Yes" : "No"}
            </p>
          </div>
          {formData.step2.sendInvite && (
            <div>
              <p className="text-sm text-muted-foreground">Invitation Expiry</p>
              <p className="font-medium text-foreground">
                {formData.step2.inviteExpiry === "30min"
                  ? "30 minutes"
                  : formData.step2.inviteExpiry === "1hour"
                  ? "1 hour"
                  : "24 hours"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Branding & Theme */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Branding & Theme</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEdit(3)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Logo</p>
              {formData.step3.logo && (
                <img
                  src={
                    //@ts-ignore
                    formData.step3.logo.preview}
                  alt="Logo"
                  className="h-16 rounded-md border border-border object-contain p-2"
                />
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Favicon</p>
              {formData.step3.favicon && (
                <img
                  src={
                    //@ts-ignore
                    formData.step3.favicon.preview}
                  alt="Favicon"
                  className="h-16 rounded-md border border-border object-contain p-2"
                />
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Primary Color</p>
              <div className="flex items-center gap-2">
                <div
                  className="h-8 w-8 rounded-md border border-border"
                  style={{ backgroundColor: formData.step3.primaryColor }}
                />
                <p className="font-mono text-sm text-foreground">
                  {formData.step3.primaryColor}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Secondary Color</p>
              <div className="flex items-center gap-2">
                <div
                  className="h-8 w-8 rounded-md border border-border"
                  style={{ backgroundColor: formData.step3.secondaryColor }}
                />
                <p className="font-mono text-sm text-foreground">
                  {formData.step3.secondaryColor}
                </p>
              </div>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground">Meta Title</p>
              <p className="font-medium text-foreground">{formData.step3.metaTitle}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground">Meta Description</p>
              <p className="font-medium text-foreground">{formData.step3.metaDescription}</p>
            </div>
            {formData.step3.metaKeywords.length > 0 && (
              <div className="md:col-span-2">
                <p className="text-sm text-muted-foreground mb-2">Meta Keywords</p>
                <div className="flex flex-wrap gap-2">
                  {formData.step3.metaKeywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Step 4: Provisioning */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Provisioning Settings</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEdit(4)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Subdomain Type</p>
            <p className="font-medium text-foreground">
              {formData.step4.subdomainType === "auto" ? "Auto-generated" : "Custom domain"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Agent Provisioning</p>
            <p className="font-medium text-foreground">
              {formData.step4.agentProvisioning === "manual"
                ? "Manual invitation"
                : "Bulk CSV upload"}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground mb-2">Initial Resources</p>
            <div className="flex flex-wrap gap-2">
              {formData.step4.resources.map((resource) => (
                <span
                  key={resource}
                  className="rounded-full bg-success/10 px-3 py-1 text-sm text-success"
                >
                  {resource.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation */}
      <div className="rounded-lg border border-border bg-card p-6">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={formData.step5.confirmed}
            onChange={(e) => onChange({ confirmed: e.target.checked })}
            className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
          />
          <div>
            <span className="text-sm font-medium text-foreground">
              I confirm all information is correct
            </span>
            <p className="text-xs text-muted-foreground">
              By checking this box, you confirm that all the information provided is accurate and
              you authorize the creation of this organization.
            </p>
          </div>
        </label>
        {errors.confirmed && (
          <p className="mt-2 text-sm text-destructive">{errors.confirmed}</p>
        )}
      </div>
    </div>
  );
}
