"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, FileText, Phone, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";

export default function TermsPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [termsChecked, setTermsChecked] = useState({
    terms1: false,
    terms2: false,
    terms3: false,
    terms4: false,
  });

  const totalSteps = 4;
  const allTermsChecked = Object.values(termsChecked).every(Boolean);

  const sections = [
    {
      icon: Shield,
      title: "1. Telephone Consumer Protection Act (TCPA) Compliance",
      description:
        "The TCPA restricts telemarketing calls, auto-dialed calls, pre-recorded calls, text messages, and unsolicited fax advertisements. Violators can face penalties of $500 to $1,500 per violation. As an agent, you must:",
      items: [
        "Obtain prior express written consent before making marketing calls",
        "Honor do-not-call requests immediately",
        "Maintain internal do-not-call lists",
        "Only call between 8 AM and 9 PM local time",
      ],
      gradient: "from-blue-500/10 to-cyan-500/10",
      iconColor: "text-blue-600",
    },
    {
      icon: Phone,
      title: "2. National Do Not Call Registry",
      description:
        "The National DNC Registry is a federal list of phone numbers from consumers who have indicated they do not want to receive telemarketing calls. You must:",
      items: [
        "Verify numbers against the National DNC Registry before calling",
        "Not call numbers on the National DNC list unless you have an established business relationship",
        "Update your calling lists regularly",
      ],
      gradient: "from-purple-500/10 to-pink-500/10",
      iconColor: "text-purple-600",
    },
    {
      icon: FileText,
      title: "3. Internal Do Not Call Registry (IDNC)",
      description:
        `${tenant?.name || "This organization"} maintains an Internal DNC registry for agent protection. This registry contains phone numbers that agents have specifically requested not to be contacted on. You acknowledge that:`,
      items: [
        "Numbers added to IDNC are for internal company use only",
        "IDNC entries help prevent unwanted contact",
        "You are responsible for keeping your IDNC entries current",
      ],
      gradient: "from-green-500/10 to-emerald-500/10",
      iconColor: "text-green-600",
    },
    {
      icon: AlertTriangle,
      title: "4. Liability and Responsibility",
      description: "By using this system, you acknowledge that you are solely responsible for:",
      items: [
        "Verifying all numbers before making calls",
        "Maintaining compliance with all federal and state telemarketing laws",
        "Any violations or penalties resulting from non-compliance",
        "Keeping accurate records of consent and do-not-call requests",
      ],
      gradient: "from-orange-500/10 to-red-500/10",
      iconColor: "text-orange-600",
    },
  ];

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    const termsKeys = Object.keys(termsChecked) as Array<keyof typeof termsChecked>;
    const termsIndex = currentStep - 1;
    return termsChecked[termsKeys[termsIndex]];
  };

  const getCurrentTermsContent = () => {
    return sections[currentStep - 1];
  };

  const handleSubmit = async () => {
    if (!allTermsChecked) {
      alert("Please complete all terms before continuing");
      return;
    }

    setLoading(true);
    try {
      // Store acknowledgment
      const response = await fetch("/api/terms/acknowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acknowledged: true }),
      });

      if (response.ok) {
        router.push("/dnc/dashboard");
      }
    } catch (error) {
      console.error("Failed to acknowledge terms:", error);
    } finally {
      setLoading(false);
    }
  };

  const currentContent = getCurrentTermsContent();
  const Icon = currentContent.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-4 sm:py-8 lg:py-12 px-2 sm:px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-4 sm:mb-6 lg:mb-8 space-y-2 sm:space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 mb-2 sm:mb-4 shadow-lg">
            <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent px-2">
            Terms & Conditions
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto px-2">
            Please review and acknowledge the TCPA/DNC compliance rules before accessing the system
          </p>
        </div>

        <div className="bg-card shadow-2xl border-0 overflow-hidden rounded-2xl mx-1 sm:mx-0">
          {/* Progress Bar */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-3 sm:p-4 lg:p-6 text-white">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <span className="text-xs sm:text-sm font-medium opacity-90 truncate">
                Step {currentStep} of {totalSteps} - Review Terms
              </span>
              <span className="text-xs sm:text-sm font-semibold ml-2">
                {currentStep}/{totalSteps}
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
              <div
                className="bg-white h-full rounded-full transition-all duration-500 ease-out shadow-lg"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-3 sm:p-4 lg:p-8">
            <div className="min-h-[300px] sm:min-h-[400px] flex flex-col">
              <div className="flex-1">
                {/* Terms Widget */}
                <div className={`bg-gradient-to-br ${currentContent.gradient} rounded-2xl p-6 sm:p-8 border border-border`}>
                  <div className="flex items-start gap-4 mb-6">
                    <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${currentContent.iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2">
                        {currentContent.title}
                      </h3>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {currentContent.description}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {currentContent.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className={`w-5 h-5 ${currentContent.iconColor} flex-shrink-0 mt-0.5`} />
                        <span className="text-sm sm:text-base text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Checkbox */}
                  <label className="flex items-start gap-3 p-4 bg-white rounded-xl border-2 border-border hover:border-primary transition-colors cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsChecked[(Object.keys(termsChecked) as Array<keyof typeof termsChecked>)[currentStep - 1]]}
                      onChange={(e) => {
                        const termsKey = (Object.keys(termsChecked) as Array<keyof typeof termsChecked>)[currentStep - 1];
                        setTermsChecked({ ...termsChecked, [termsKey]: e.target.checked });
                      }}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary mt-0.5"
                    />
                    <span className="text-sm font-medium text-foreground">
                      I have read and understand this section
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex flex-col sm:flex-row items-center justify-between pt-4 sm:pt-6 border-t-2 border-slate-200 mt-4 sm:mt-8 gap-3 sm:gap-0">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2 px-6 py-2 border rounded-lg hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto order-2 sm:order-1"
              >
                ← Previous
              </button>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 order-1 sm:order-2">
                <span>Step {currentStep} of {totalSteps}</span>
              </div>

              {currentStep < totalSteps ? (
                <button
                  onClick={nextStep}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto order-3"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!allTermsChecked || loading}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto order-3"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Complete
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 sm:mt-6 text-center px-2">
          <p className="text-xs sm:text-sm text-slate-600">
            Questions about these terms?{" "}
            <a href="#" className="text-blue-600 hover:text-blue-700 font-medium underline">
              Contact Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
