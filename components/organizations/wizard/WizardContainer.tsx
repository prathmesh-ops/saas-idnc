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
      const adminData = currentOrganization.admins?.[0];
      const adminName = adminData 
        ? `${adminData.first_name} ${adminData.last_name}`.trim()
        : "Admin User";
      const adminEmail = adminData?.email || `admin@${currentOrganization.custom_domain}`;
      const adminPhone = adminData?.phone || currentOrganization.contact_number || "";

      const populatedData: WizardFormData = {
        step1: {
          name: currentOrganization.organization_name || "",
          slug: currentOrganization.subdomain || "",
          description: currentOrganization.description || currentOrganization.tagline || "",
        },
        step2: {
          adminName: adminName,
          adminEmail: adminEmail,
          adminPhone: adminPhone,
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
  

  // Auto-save draft every 30 seconds

  const updateStepData = (step: number, data: any) => {
    setFormData((prev) => ({
      ...prev,
      [`step${step}`]: { ...prev[`step${step}` as keyof WizardFormData], ...data },
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    switch (step) {
      case 1:
        if (!formData.step1.name || formData.step1.name.length < 3) {
          newErrors.name = "Organization name must be at least 3 characters";
        }
        if (!formData.step1.slug ) {
          newErrors.slug = "Slug is required";
        }
        if(formData.step1.slug.length < 3){
          newErrors.slug = "Slug must be at least 3 characters";
        }
        break;

      case 2:
        if (!formData.step2.adminName || formData.step2.adminName.length < 2) {
          newErrors.adminName = "Admin name must be at least 2 characters";
        }
        if (!formData.step2.adminEmail) {
          newErrors.adminEmail = "Admin email is required";
        }
        if(!emailRegex.test(formData.step2.adminEmail)){
          newErrors.adminEmail = "Invalid email format";
        };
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
    setIsLoadingOrg(true);

    try {
      // Map form data to API format
      console.log(formData,formData.step3.logo?.url,"formData")
      const organizationData = {
        organizationName: formData.step1.name,
        subdomain: formData.step1.slug,
        customDomain: formData.step1.slug ? `${formData.step1.slug}.onpointsoft.com` : undefined,
        contactNumber: formData.step2.adminPhone || undefined,
        address: currentOrganization?.address || undefined,
        country: currentOrganization?.country || "USA",
        timezone: currentOrganization?.timezone || "America/New_York",
        // Use actual uploaded S3 URLs or existing URLs
        logoUrl: typeof formData.step3.logo === 'string' 
          ? formData.step3.logo 
          : formData.step3.logo?.url || currentOrganization?.logo_url || undefined,
        primaryColor: formData.step3.primaryColor,
        secondaryColor: formData.step3.secondaryColor,
        // Use actual uploaded S3 URLs or existing URLs
        faviconUrl: typeof formData.step3.favicon === 'string'
          ? formData.step3.favicon
          : formData.step3.favicon?.url || currentOrganization?.favicon_url || undefined,
        tagline: formData.step3.metaTitle || currentOrganization?.tagline || undefined,
        description: formData.step1.description || currentOrganization?.description || undefined,
        subscriptionPlanId: currentOrganization?.subscription_plan_id || 2, // Default to Starter plan
        adminName: formData.step2.adminName,
        adminEmail: formData.step2.adminEmail,
      };

      // Remove undefined values to avoid overwriting with null
      debugger;
      Object.keys(organizationData).forEach(key => {
        if (organizationData[key] === undefined) {
          delete organizationData[key];
        }
      });
      console.log(organizationData,"organizationData")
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
    } finally {
      setIsLoadingOrg(false);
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
    <div className="min-h-screen bg-background py-8 px-6">
      <div className="mx-auto max-w-5xl">
        {/* Draft Recovered Toast */}
        {showDraftRecovered && (
          <div className="mb-6 rounded-xl border-2 border-emerald-500/50 bg-gradient-to-r from-emerald-500/10 to-emerald-600/5 dark:from-emerald-500/20 dark:to-emerald-600/10 p-4 shadow-lg">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Draft recovered from previous session
            </p>
          </div>
        )}

        {/* Header */}
        <div className="mb-8 space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 leading-relaxed">
            {isEditMode ? "Edit Organization" : "Create New Organization"}
          </h1>
          <p className="text-lg text-muted-foreground">
            {isEditMode 
              ? "Update organization details and settings" 
              : "Complete all steps to set up a new organization in your platform"}
          </p>
        </div>

        {/* Progress Indicator */}
        <ProgressIndicator currentStep={currentStep} totalSteps={5} />

        {/* Step Content */}
        <div className="mt-8 rounded-2xl border-2 border-border bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80 p-8 shadow-xl">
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
              isEditMode={isEditMode}
            />
          )}
          {currentStep === 3 && (
            <Step3BrandingTheme
              data={formData.step3}
              onChange={(data) => updateStepData(3, data)}
              errors={errors}
              organizationId={editId || formData.step1.name}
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
          canProceed={currentStep === 5 ? formData.step5.confirmed : Object.keys(errors).length === 0}
          isEditMode={isEditMode}
        />
      </div>
    </div>
  );
}
