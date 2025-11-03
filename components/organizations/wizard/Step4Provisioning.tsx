"use client";

import { WizardFormData } from "@/lib/types/organization";

interface Step4ProvisioningProps {
  data: WizardFormData["step4"];
  onChange: (data: Partial<WizardFormData["step4"]>) => void;
  errors: Record<string, string>;
}

const resourceOptions = [
  { id: "compliance_templates", label: "Default compliance templates" },
  { id: "audit_workflows", label: "Sample audit workflows" },
  { id: "rbac_roles", label: "Standard RBAC roles" },
  { id: "documentation", label: "Welcome documentation" },
];

export function Step4Provisioning({ data, onChange, errors }: Step4ProvisioningProps) {
  const toggleResource = (resourceId: string) => {
    const newResources = data.resources.includes(resourceId)
      ? data.resources.filter((r) => r !== resourceId)
      : [...data.resources, resourceId];
    onChange({ resources: newResources });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Provisioning Settings</h2>
        <p className="text-muted-foreground">
          Configure initial resources and settings for the organization
        </p>
      </div>

      {/* Subdomain Type */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground">Subdomain Type</label>
        <div className="space-y-2">
          <label className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent/20 cursor-pointer">
            <input
              type="radio"
              name="subdomainType"
              value="auto"
              checked={data.subdomainType === "auto"}
              onChange={(e) => onChange({ subdomainType: e.target.value as "auto" })}
              className="h-4 w-4 border-border text-primary focus:ring-2 focus:ring-primary"
            />
            <div>
              <span className="text-sm font-medium text-foreground">Auto-generated</span>
              <p className="text-xs text-muted-foreground">
                Use the organization slug as subdomain
              </p>
            </div>
          </label>
          <label className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent/20 cursor-pointer">
            <input
              type="radio"
              name="subdomainType"
              value="custom"
              checked={data.subdomainType === "custom"}
              onChange={(e) => onChange({ subdomainType: e.target.value as "custom" })}
              className="h-4 w-4 border-border text-primary focus:ring-2 focus:ring-primary"
            />
            <div>
              <span className="text-sm font-medium text-foreground">Custom domain</span>
              <p className="text-xs text-muted-foreground">
                Configure a custom domain later in settings
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Initial Resources */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground">Initial Resources</label>
        <p className="text-xs text-muted-foreground">
          Select which resources to provision for this organization
        </p>
        <div className="space-y-2">
          {resourceOptions.map((resource) => (
            <label
              key={resource.id}
              className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent/20 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={data.resources.includes(resource.id)}
                onChange={() => toggleResource(resource.id)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
              />
              <span className="text-sm text-foreground">{resource.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Agent Provisioning */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground">Agent Provisioning</label>
        <div className="space-y-2">
          <label className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent/20 cursor-pointer">
            <input
              type="radio"
              name="agentProvisioning"
              value="manual"
              checked={data.agentProvisioning === "manual"}
              onChange={(e) => onChange({ agentProvisioning: e.target.value as "manual" })}
              className="h-4 w-4 border-border text-primary focus:ring-2 focus:ring-primary"
            />
            <div>
              <span className="text-sm font-medium text-foreground">Manual invitation</span>
              <p className="text-xs text-muted-foreground">
                Invite agents one by one via email
              </p>
            </div>
          </label>
          <label className="flex items-center gap-3 rounded-lg border border-border p-4 hover:bg-accent/20 cursor-pointer">
            <input
              type="radio"
              name="agentProvisioning"
              value="bulk"
              checked={data.agentProvisioning === "bulk"}
              onChange={(e) => onChange({ agentProvisioning: e.target.value as "bulk" })}
              className="h-4 w-4 border-border text-primary focus:ring-2 focus:ring-primary"
            />
            <div>
              <span className="text-sm font-medium text-foreground">Bulk CSV upload</span>
              <p className="text-xs text-muted-foreground">
                Upload a CSV file with multiple agent details
              </p>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
