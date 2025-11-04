//@ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { WizardFormData, WizardDraft } from "@/lib/types/organization";
import { ProgressIndicator } from "./ProgressIndicator";
import { Step1BasicInfo } from "./Step1BasicInfo";
import { Step2AdminSetup } from "./Step2AdminSetup";
import { Step3BrandingTheme } from "./Step3BrandingTheme";
import { Step4Provisioning } from "./Step4Provisioning";
import { Step5Review } from "./Step5Review";
import { WizardNavigation } from "./WizardNavigation";
import { useDispatch, useSelector } from "react-redux";
import { createOrganization, fetchOrganization, updateOrganization } from "@/store/actions/organizationActions";
import { RootState, AppDispatch } from "@/store";
import { useTenant } from "@/app/tenant/TenantContext";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";

const DRAFT_KEY = "org_wizard_draft";
const DRAFT_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

const initialFormData: WizardFormData = {
  step1: {
    name: "",
    slug: "",
    description: "",
  },
  step2: {
    adminName: "",
    adminEmail: "",
    adminPhone: "",
    sendInvite: true,
    inviteExpiry: "24hours",
  },
  step3: {
    logo: null,
    favicon: null,
    primaryColor: "#3B82F6",
    secondaryColor: "#10B981",
    metaTitle: "",
    metaDescription: "",
    metaKeywords: [],
    ogImage: null,
  },
  step4: {
    subdomainType: "auto",
    resources: [
      "compliance_templates",
      "audit_workflows",
      "rbac_roles",
      "documentation",
    ],
    agentProvisioning: "manual",
  },
  step5: {
    confirmed: false,
  },
};

export function WizardContainer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch<AppDispatch>();
  const { tenant } = useTenant();
  const { createLoading, createError, currentOrganization, loading } = useSelector(
    (state: RootState) => state.organizations
  );

  const editId = searchParams.get("edit");
  const isEditMode = !!editId;

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<WizardFormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDraftRecovered, setShowDraftRecovered] = useState(false);
  const [isLoadingOrg, setIsLoadingOrg] = useState(false);

  // Fetch organization data if in edit mode
  useEffect(() => {
    if (isEditMode && editId) {
      setIsLoadingOrg(true);
      dispatch(fetchOrganization(editId))
        .then(() => setIsLoadingOrg(false))
        .catch((error) => {
          console.error("Failed to fetch organization:", error);
          toast.error("Failed to load organization data");
          setIsLoadingOrg(false);
        });
    }
  }, [isEditMode, editId, dispatch]);

  // Populate form with organization data when loaded
  useEffect(() => {
    if (isEditMode && currentOrganization && !isLoadingOrg) {
      const populatedData: WizardFormData = {
        step1: {
          name: currentOrganization.organization_name || "",
          slug: currentOrganization.subdomain || "",
          description: currentOrganization.description || currentOrganization.tagline || "",
        },
        step2: {
          adminName: "Admin User", // Default - can be updated if admin data available
          adminEmail: `admin@${currentOrganization.custom_domain}` || "",
          adminPhone: currentOrganization.contact_number || "",
          sendInvite: false,
          inviteExpiry: "24hours",
        },
        step3: {
          logo: currentOrganization.logo_url || null,
          favicon: currentOrganization.favicon_url || null,
          primaryColor: currentOrganization.primary_color || "#3B82F6",
          secondaryColor: currentOrganization.secondary_color || "#10B981",
          metaTitle: currentOrganization.tagline || "",
          metaDescription: currentOrganization.description || "",
          metaKeywords: [],
          ogImage: null,
        },
        step4: {
          subdomainType: "auto",
          resources: [
            "compliance_templates",
            "audit_workflows",
            "rbac_roles",
            "documentation",
          ],
          agentProvisioning: "manual",
        },
        step5: {
          confirmed: false,
        },
      };
      setFormData(populatedData);
    }
  }, [isEditMode, currentOrganization, isLoadingOrg]);

  // Load draft on mount (only if not in edit mode)
  useEffect(() => {
    if (!isEditMode) {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        try {
          const parsed: WizardDraft = JSON.parse(draft);
          if (parsed.expiresAt > Date.now()) {
            setFormData(parsed.formData);
            setCurrentStep(parsed.currentStep);
            setShowDraftRecovered(true);
            setTimeout(() => setShowDraftRecovered(false), 5000);
          } else {
            localStorage.removeItem(DRAFT_KEY);
          }
        } catch (error) {
          console.error("Error loading draft:", error);
          localStorage.removeItem(DRAFT_KEY);
        }
      }
    }
  }, [isEditMode]);

  // Auto-save draft every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (formData.step1.name || formData.step2.adminEmail) {
        const draft: WizardDraft = {
          timestamp: Date.now(),
          currentStep,
          formData,
          expiresAt: Date.now() + DRAFT_EXPIRY,
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [formData, currentStep]);

  const updateStepData = (step: number, data: any) => {
    setFormData((prev) => ({
      ...prev,
      [`step${step}`]: { ...prev[`step${step}` as keyof WizardFormData], ...data },
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.step1.name || formData.step1.name.length < 3) {
          newErrors.name = "Organization name must be at least 3 characters";
        }
        if (!formData.step1.slug || formData.step1.slug.length < 3) {
          newErrors.slug = "Slug is required";
        }
        break;

      case 2:
        if (!formData.step2.adminName || formData.step2.adminName.length < 2) {
          newErrors.adminName = "Admin name must be at least 2 characters";
        }
        if (!formData.step2.adminEmail) {
          newErrors.adminEmail = "Admin email is required";
        }
        break;

      case 3:
        if (!formData.step3.logo) {
          newErrors.logo = "Logo is required";
        }
        if (!formData.step3.favicon) {
          newErrors.favicon = "Favicon is required";
        }
        if (!formData.step3.metaTitle || formData.step3.metaTitle.length < 10) {
          newErrors.metaTitle = "Meta title must be at least 10 characters";
        }
        if (!formData.step3.metaDescription || formData.step3.metaDescription.length < 50) {
          newErrors.metaDescription = "Meta description must be at least 50 characters";
        }
        break;

      case 5:
        if (!formData.step5.confirmed) {
          newErrors.confirmed = "Please confirm all information is correct";
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleCancel = () => {
    if (formData.step1.name || formData.step2.adminEmail) {
      if (confirm("Are you sure you want to cancel? All unsaved changes will be lost.")) {
        localStorage.removeItem(DRAFT_KEY);
        router.push("/admin/organizations");
      }
    } else {
      router.push("/admin/organizations");
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    try {
      // Map form data to API format
      const organizationData = {
        organizationName: formData.step1.name,
        subdomain: formData.step1.slug,
        customDomain: `${formData.step1.slug}.com`,
        contactNumber: formData.step2.adminPhone || "0000000000",
        address: "Address not provided",
        country: "USA",
        timezone: "America/New_York",
        logoUrl: formData.step3.logo || "https://example.com/logo.png",
        primaryColor: formData.step3.primaryColor,
        secondaryColor: formData.step3.secondaryColor,
        faviconUrl: formData.step3.favicon || "https://example.com/favicon.ico",
        tagline: formData.step3.metaTitle || "Your trusted partner in compliance",
        description: formData.step1.description || "Full description of the organization",
        subscriptionPlanId: 2, // Default to Starter plan
        adminName: formData.step2.adminName,
        adminEmail: formData.step2.adminEmail,
      };

      if (isEditMode && editId) {
        // Update existing organization
        await dispatch(updateOrganization(editId, organizationData));
        toast.success("Organization updated successfully!");
        router.push(`/admin/organizations/${editId}`);
      } else {
        // Create new organization
        const result = await dispatch(createOrganization(organizationData));
        
        // Clear draft
        localStorage.removeItem(DRAFT_KEY);

        toast.success(`Organization created successfully! Invitation sent to ${formData.step2.adminEmail}`);
        //@ts-ignore
        if (result?.data?.organization?.id) {
          router.push(`/admin/organizations/${result.data.organization.id}`);
        } else {
          router.push("/admin/organizations");
        }
      }
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} organization:`, error);
      toast.error(error instanceof Error ? error.message : `Failed to ${isEditMode ? 'update' : 'create'} organization`);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCancel();
      } else if (e.key === "Enter" && e.ctrlKey) {
        if (currentStep < 5) {
          handleNext();
        } else {
          handleSubmit();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentStep, formData, handleCancel, handleNext, handleSubmit]);

  // Show loading state while fetching organization data
  if (isLoadingOrg) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg font-medium text-foreground">Loading organization data...</p>
            <p className="text-sm text-muted-foreground">Please wait while we fetch the details</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-5xl px-4">
        {/* Draft Recovered Toast */}
        {showDraftRecovered && (
          <div className="mb-4 rounded-lg border border-success bg-success/10 p-4">
            <p className="text-sm font-medium text-success">
              Draft recovered from previous session
            </p>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            {isEditMode ? "Edit Organization" : "Create New Organization"}
          </h1>
          <p className="text-muted-foreground">
            {isEditMode 
              ? "Update organization details and settings" 
              : "Complete all steps to set up a new organization"}
          </p>
        </div>

        {/* Progress Indicator */}
        <ProgressIndicator currentStep={currentStep} totalSteps={5} />

        {/* Step Content */}
        <div className="mt-8 rounded-lg border border-border bg-card p-8">
          {currentStep === 1 && (
            <Step1BasicInfo
              data={formData.step1}
              onChange={(data) => updateStepData(1, data)}
              errors={errors}
            />
          )}
          {currentStep === 2 && (
            <Step2AdminSetup
              data={formData.step2}
              onChange={(data) => updateStepData(2, data)}
              errors={errors}
            />
          )}
          {currentStep === 3 && (
            <Step3BrandingTheme
              data={formData.step3}
              onChange={(data) => updateStepData(3, data)}
              errors={errors}
            />
          )}
          {currentStep === 4 && (
            <Step4Provisioning
              data={formData.step4}
              onChange={(data) => updateStepData(4, data)}
              errors={errors}
            />
          )}
          {currentStep === 5 && (
            <Step5Review
              formData={formData}
              onEdit={(step) => setCurrentStep(step)}
              onChange={(data) => updateStepData(5, data)}
              errors={errors}
            />
          )}
        </div>

        {/* Navigation */}
        <WizardNavigation
          currentStep={currentStep}
          totalSteps={5}
          onBack={handleBack}
          onNext={handleNext}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
          canProceed={Object.keys(errors).length === 0}
          isEditMode={isEditMode}
        />
      </div>
    </div>
  );
}
