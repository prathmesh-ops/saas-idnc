"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { WizardFormData } from "@/lib/types/organization";
import { generateSlug, checkSlugAvailability } from "@/lib/utils/slugGenerator";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { useSearchParams } from "next/navigation";

interface Step1BasicInfoProps {
  data: WizardFormData["step1"];
  onChange: (data: Partial<WizardFormData["step1"]>) => void;
  errors: Record<string, string>;
}

export function Step1BasicInfo({ data, onChange, errors }: Step1BasicInfoProps) {
  const { organizations } = useSelector((state: RootState) => state.organizations);
  
  // Convert organizations data to match the expected type for slug checking
  const organizationsForSlugCheck = organizations?.map((org: any) => ({
    id: org.id,
    name: org.organization_name,
    slug: org.subdomain,
    description: org.address,
    status: org.status,
    admin: {
      name: '',
      email: '',
      phone: '',
      status: 'active' as const,
    },
    tenant: {
      subdomain: org.subdomain,
      customDomain: org.custom_domain,
      sslStatus: 'pending' as const,
    },
    branding: {
      primaryColor: org.primary_color,
      secondaryColor: org.secondary_color,
      metaTitle: '',
      metaDescription: '',
      metaKeywords: [],
    },
    stats: {
      totalAgents: 0,
      activeAgents: 0,
      pendingInvites: 0,
      storageUsed: 0,
      storageQuota: 0,
    },
    provisioning: {
      status: 'complete' as const,
      steps: {
        infrastructure: true,
        database: true,
        ssl: false,
        templates: true,
      },
    },
    createdAt: '',
    updatedAt: '',
    tenant_id: '',
  })) || [];
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugSuggestions, setSlugSuggestions] = useState<string[]>([]);
  const searchParams = useSearchParams();

 const editId = searchParams.get("edit");
  const isEditMode = !!editId;
  // Auto-generate slug from name
  useEffect(() => {
  // Only auto-generate if slug is explicitly undefined (not empty string)
  if (data.name && data.slug === undefined) {
    const generated = generateSlug(data.name);
    onChange({ slug: generated });
  }
}, [data.name, data.slug, onChange]);


  // Check slug availability (debounced)
  useEffect(() => {
    if (!data.slug) {
      setSlugAvailable(null);
      return;
    }

    setSlugChecking(true);
    const timer = setTimeout(() => {
      const result = checkSlugAvailability(data.slug, organizationsForSlugCheck);
      setSlugAvailable(result.available);
      setSlugSuggestions(result.suggestions);
      setSlugChecking(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [data.slug, organizationsForSlugCheck]);

  const charCount = data.description?.length || 0;
  const maxChars = 500;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Basic Information</h2>
        <p className="text-muted-foreground">
          Enter the basic details for your organization
        </p>
      </div>

      {/* Organization Name */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Organization Name <span className="text-destructive">*</span>
        </label>
        <Input
          placeholder="Enter organization name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className={errors.name ? "border-destructive" : ""}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name}</p>
        )}
        <p className="text-xs text-muted-foreground">
          3-100 characters, must be unique
        </p>
      </div>

      {/* Organization Slug */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Organization Slug <span className="text-destructive">*</span>
        </label>
        <div className="relative">
          <Input
            placeholder="organization-slug"
            value={data.slug}
            disabled={isEditMode}
            onChange={(e) => {
              const value = e.target.value.toLowerCase().replace(/[^a-z]/g, "");
              onChange({ slug: value });
            }}
            className={errors.slug || (slugAvailable === false) ? "border-destructive" : ""}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {slugChecking && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
            {!slugChecking && slugAvailable === true && (
              <CheckCircle className="h-5 w-5 text-success" />
            )}
            {!slugChecking && slugAvailable === false && (
              <XCircle className="h-5 w-5 text-destructive" />
            )}
          </div>
        </div>
        {errors.slug && (
          <p className="text-sm text-destructive">{errors.slug}</p>
        )}
        {slugAvailable === false && slugSuggestions.length > 0 && (
          <div className="rounded-lg border border-warning bg-warning/10 p-3">
            <p className="text-sm font-medium text-warning">Slug already taken. Try these:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {slugSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => onChange({ slug: suggestion })}
                  className="rounded-md bg-background px-3 py-1 text-sm text-foreground hover:bg-accent/20"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {data.slug && (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-sm text-muted-foreground">Preview URL:</p>
            <p className="font-mono text-sm text-primary">
              https://{data.slug}.onpointsoft.com
            </p>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          3-50 characters, lowercase, alphanumeric and hyphens only
        </p>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Description (Optional)
        </label>
        <textarea
          placeholder="Enter a brief description of your organization"
          value={data.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          maxLength={maxChars}
        />
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Optional, max 500 characters</span>
          <span className={charCount > maxChars ? "text-destructive" : "text-muted-foreground"}>
            {charCount}/{maxChars}
          </span>
        </div>
      </div>
    </div>
  );
}
