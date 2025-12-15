"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  FileText, 
  Shield, 
  Phone,
  Lock,
  UserCheck,
  Loader2,
  Sparkles,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import Image from "next/image";

interface TermsStep {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: React.ReactNode;
  content: string[];
  requiresAcceptance: boolean;
}

// Dynamic terms and conditions data with icons
const termsSteps: TermsStep[] = [
  {
    id: "tcpa",
    title: "TCPA Compliance",
    shortTitle: "TCPA",
    description: "Telephone Consumer Protection Act Guidelines",
    icon: <Phone className="w-6 h-6" />,
    content: [
      "I understand that I must obtain prior express written consent before making any marketing calls or sending text messages to consumers.",
      "I will not call numbers on the National Do Not Call Registry unless I have an established business relationship or written consent.",
      "I will honor all consumer requests to be added to our internal Do Not Call list immediately.",
      "I understand that violations of TCPA can result in penalties up to $1,500 per violation.",
      "I will maintain accurate records of all consent and opt-out requests.",
    ],
    requiresAcceptance: true,
  },
  {
    id: "national-dnc",
    title: "National DNC Registry",
    shortTitle: "National",
    description: "National Do Not Call Registry Compliance",
    icon: <Shield className="w-6 h-6" />,
    content: [
      "I will not contact any phone numbers listed on the National Do Not Call Registry unless exempted.",
      "I understand that the National DNC Registry is maintained by the Federal Trade Commission (FTC).",
      "I will verify phone numbers against the National DNC Registry before making outbound calls.",
      "I acknowledge that calling numbers on the National DNC list can result in fines up to $43,792 per violation.",
      "I will respect consumer privacy and their right to opt-out of telemarketing calls.",
    ],
    requiresAcceptance: true,
  },
  {
    id: "internal-dnc",
    title: "Internal DNC Policy",
    shortTitle: "Internal",
    description: "Company-Specific Do Not Call Requirements",
    icon: <FileText className="w-6 h-6" />,
    content: [
      "I will maintain and respect our company's internal Do Not Call list.",
      "I will immediately add any consumer who requests not to be contacted to our internal DNC list.",
      "I understand that our internal DNC list is separate from and in addition to the National DNC Registry.",
      "I will not attempt to contact consumers on our internal DNC list under any circumstances.",
      "I will report any violations of our internal DNC policy to my supervisor immediately.",
    ],
    requiresAcceptance: true,
  },
  {
    id: "data-privacy",
    title: "Data Privacy & Security",
    shortTitle: "Privacy",
    description: "Consumer Information Protection",
    icon: <Lock className="w-6 h-6" />,
    content: [
      "I will protect all consumer personal information and maintain strict confidentiality.",
      "I will not share, sell, or disclose consumer information to unauthorized parties.",
      "I will use consumer data only for legitimate business purposes as authorized.",
      "I will follow all company security protocols when handling consumer information.",
      "I understand that data breaches can result in legal liability and termination of employment.",
    ],
    requiresAcceptance: true,
  },
  {
    id: "code-of-conduct",
    title: "Agent Code of Conduct",
    shortTitle: "Conduct",
    description: "Professional Standards and Ethics",
    icon: <UserCheck className="w-6 h-6" />,
    content: [
      "I will conduct all interactions with consumers in a professional and respectful manner.",
      "I will provide accurate information and will not engage in deceptive practices.",
      "I will identify myself and the company I represent at the beginning of each call.",
      "I will respect consumer time and will not engage in harassing behavior.",
      "I understand that violations of this code of conduct may result in disciplinary action or termination.",
    ],
    requiresAcceptance: true,
  },
];

export default function TermsAcceptancePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [acceptedSteps, setAcceptedSteps] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentTerm = termsSteps[currentStep];
  const isLastStep = currentStep === termsSteps.length - 1;
  const isStepAccepted = acceptedSteps.has(currentTerm.id);
  const canProceed = !currentTerm.requiresAcceptance || isStepAccepted;
  const progressPercent = ((acceptedSteps.size) / termsSteps.length) * 100;

  const handleAcceptStep = () => {
    if (currentTerm.requiresAcceptance) {
      const newAccepted = new Set(acceptedSteps);
      if (isStepAccepted) {
        newAccepted.delete(currentTerm.id);
      } else {
        newAccepted.add(currentTerm.id);
      }
      setAcceptedSteps(newAccepted);
    }
  };

  const handleNext = () => {
    if (!canProceed) {
      toast.error("Please accept the terms to continue");
      return;
    }

    if (isLastStep) {
      handleSubmit();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (index: number) => {
    // Allow clicking on completed or current steps only
    if (index <= currentStep || acceptedSteps.has(termsSteps[index - 1]?.id)) {
      setCurrentStep(index);
    }
  };

  const handleSubmit = async () => {
    const allAccepted = termsSteps
      .filter((step) => step.requiresAcceptance)
      .every((step) => acceptedSteps.has(step.id));

    if (!allAccepted) {
      toast.error("Please accept all required terms and conditions");
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      sessionStorage.setItem("terms_accepted", "true");
      sessionStorage.setItem("terms_accepted_timestamp", new Date().toISOString());

      toast.success("Terms and conditions accepted successfully!");
      
      setTimeout(() => {
        router.push("/dnc/agent/dashboard");
      }, 500);
    } catch (error) {
      console.error("Error submitting terms acceptance:", error);
      toast.error("Failed to submit acceptance. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepStatus = (stepIndex: number) => {
    const step = termsSteps[stepIndex];
    if (acceptedSteps.has(step.id)) return "completed";
    if (stepIndex === currentStep) return "current";
    return "pending";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5MTkxOTEiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>
      
      <div className="relative min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-5xl">
          
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-lg mb-6">
              <Image src="/dnc-logo.png" width={160} height={54} alt="DNC Logo" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Terms & Conditions Acceptance
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Please review and accept all compliance terms before accessing the agent portal
            </p>
          </div>

          {/* Progress Bar */}
          <div className="bg-card rounded-2xl border shadow-sm p-4 md:p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-foreground">Progress</span>
              <span className="text-sm text-muted-foreground">
                {acceptedSteps.size} of {termsSteps.length} completed
              </span>
            </div>
            <div className="relative h-2 bg-muted rounded-full overflow-hidden mb-6">
              <div 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-emerald-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            
            {/* Step Indicators */}
            <div className="flex items-center justify-between">
              {termsSteps.map((step, index) => {
                const status = getStepStatus(index);
                const isClickable = index <= currentStep || acceptedSteps.has(termsSteps[index - 1]?.id);
                
                return (
                  <div key={step.id} className="flex items-center flex-1">
                    <button
                      onClick={() => isClickable && handleStepClick(index)}
                      disabled={!isClickable}
                      className={`flex flex-col items-center group ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                    >
                      <div
                        className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-300 ${
                          status === "completed"
                            ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/25"
                            : status === "current"
                            ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/25 scale-110"
                            : "bg-background border-border text-muted-foreground hover:border-primary/50"
                        }`}
                      >
                        {status === "completed" ? (
                          <Check className="w-6 h-6" />
                        ) : (
                          <span className="text-lg font-bold">{index + 1}</span>
                        )}
                      </div>
                      <span
                        className={`text-xs mt-2 font-medium transition-colors ${
                          status === "current" 
                            ? "text-primary" 
                            : status === "completed"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {step.shortTitle}
                      </span>
                    </button>
                    {index < termsSteps.length - 1 && (
                      <div className="flex-1 mx-2 md:mx-4">
                        <div
                          className={`h-1 rounded-full transition-all duration-500 ${
                            status === "completed" ? "bg-emerald-500" : "bg-border"
                          }`}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Main Content Card */}
          <div className="bg-card rounded-2xl border shadow-xl overflow-hidden">
            {/* Card Header */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-blue-600"></div>
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMCAwaDIwdjIwSDB6TTIwIDIwaDIwdjIwSDIweiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
              
              <div className="relative p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-14 text-white h-14 md:w-16 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    {currentTerm.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold text-white">
                        Step {currentStep + 1} of {termsSteps.length}
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">
                      {currentTerm.title}
                    </h2>
                    <p className="text-white/80 text-sm md:text-base">
                      {currentTerm.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-6 md:p-8">
              {/* Terms List */}
              <div className="space-y-3 mb-8">
                {currentTerm.content.map((item, index) => (
                  <div 
                    key={index} 
                    className="flex gap-4 p-4 bg-gradient-to-r from-muted/50 to-muted/30 rounded-xl border border-border/50 hover:border-primary/30 transition-all duration-200 group"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <span className="text-sm font-bold text-primary">{index + 1}</span>
                    </div>
                    <p className="text-sm md:text-base text-foreground leading-relaxed pt-1">
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              {/* Acceptance Section */}
              {currentTerm.requiresAcceptance && (
                <div 
                  className={`relative rounded-xl p-5 mb-8 border-2 transition-all duration-300 cursor-pointer ${
                    isStepAccepted 
                      ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700" 
                      : "bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700"
                  }`}
                  onClick={handleAcceptStep}
                >
                  <div className="flex items-start gap-4">
                    <div 
                      className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                        isStepAccepted 
                          ? "bg-emerald-500 border-emerald-500" 
                          : "bg-white dark:bg-slate-800 border-amber-400 dark:border-amber-600"
                      }`}
                    >
                      {isStepAccepted && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium text-sm md:text-base ${
                        isStepAccepted ? "text-emerald-700 dark:text-emerald-300" : "text-foreground"
                      }`}>
                        I have read, understood, and agree to comply with the <strong>{currentTerm.title}</strong> terms and conditions outlined above.
                      </p>
                      {isStepAccepted && (
                        <p className="text-emerald-600 dark:text-emerald-400 text-sm mt-2 flex items-center gap-1">
                          <Sparkles className="w-4 h-4" />
                          Terms accepted
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between gap-4 pt-4 border-t">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleBack}
                  disabled={currentStep === 0 || isSubmitting}
                  className="flex items-center gap-2 px-6"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>

                <div className="flex items-center gap-2">
                  {termsSteps.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentStep 
                          ? "w-6 bg-primary" 
                          : acceptedSteps.has(termsSteps[index].id)
                          ? "bg-emerald-500"
                          : "bg-border"
                      }`}
                    />
                  ))}
                </div>

                <Button
                  size="lg"
                  onClick={handleNext}
                  disabled={!canProceed || isSubmitting}
                  className={`flex items-center gap-2 px-6 min-w-[140px] ${
                    isLastStep 
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700" 
                      : ""
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : isLastStep ? (
                    <>
                      <span>Complete</span>
                      <CheckCircle2 className="w-5 h-5" />
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Continue</span>
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 space-y-2">
            <p className="text-sm text-muted-foreground">
              By accepting these terms, you acknowledge that you have read and understood all compliance policies.
            </p>
            <p className="text-xs text-muted-foreground/70">
              For questions, please contact your supervisor or the compliance team.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
