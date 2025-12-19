"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import {
  CheckCircle2,
  Loader2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Calendar,
  LogOut,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import { RootState, AppDispatch } from "@/store";
import {
  fetchUserComplianceStatus,
  acceptComplianceTerms,
} from "@/store/thunks/userComplianceThunks";
import authService from "@/services/authService";

export default function TermsAcceptancePage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  // Redux state
  const {
    terms,
    pendingTermsCount,
    userAcceptedAllTerms,
    loading,
    accepting,
    error,
    successMessage,
  } = useSelector((state: RootState) => state.userCompliance);

  // Wizard state
  const [currentStep, setCurrentStep] = useState(0);
  const [acceptedTermIds, setAcceptedTermIds] = useState<Set<string>>(
    new Set()
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "",
    role: "User",
  });

  // Get pending terms
  const pendingTerms = terms.filter((term) => term.needs_reacceptance);
  const totalSteps = pendingTerms.length;
  const currentTerm = pendingTerms[currentStep];
  const isCurrentStepAccepted = currentTerm
    ? acceptedTermIds.has(currentTerm.id)
    : false;
  const isLastStep = currentStep === totalSteps - 1;

  // Get user info on mount (client-side only)
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserInfo({
          name: user.first_name
            ? `${user.first_name} ${user.last_name || ""}`.trim()
            : user.email?.split("@")[0] || "User",
          email: user.email || "",
          role: user.role_name || user.role_code || "User",
        });
      } catch {
        // Keep default values
      }
    }
  }, []);

  // Handle logout
  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      // Continue with redirect even if API call fails
      authService.clearAuthData();
    }
    localStorage.clear();
    sessionStorage.clear();
    toast.success("Logged out successfully.")
    router.push("/dnc/login");
  };

  // Fetch compliance status on mount
  useEffect(() => {
    dispatch(fetchUserComplianceStatus() as any);
  }, [dispatch]);

  // Note: Redirect when user_accepted_all_terms is true is handled by AuthProvider
  // This page only handles the case when user needs to accept terms

  // Handle success message
  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
    }
  }, [successMessage]);

  // Handle error message
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Toggle current step acceptance
  const toggleCurrentStepAcceptance = () => {
    if (!currentTerm) return;
    const newAccepted = new Set(acceptedTermIds);
    if (newAccepted.has(currentTerm.id)) {
      newAccepted.delete(currentTerm.id);
    } else {
      newAccepted.add(currentTerm.id);
    }
    setAcceptedTermIds(newAccepted);
  };

  // Navigate to next step or submit
  const handleNext = () => {
    if (!isCurrentStepAccepted) {
      toast.error("Please accept this term to continue.");
      return;
    }
    if (isLastStep) {
      handleSubmit();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  // Navigate to previous step
  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle final submit
  const handleSubmit = async () => {
    if (acceptedTermIds.size !== totalSteps) {
      toast.error("Please accept all terms and conditions to continue.");
      return;
    }

    try {
      const termIds = Array.from(acceptedTermIds).map((id) => parseInt(id, 10));
      await dispatch(acceptComplianceTerms(termIds) as any);

      // Update localStorage to reflect terms acceptance
      localStorage.setItem("user_accepted_all_terms", "true");
      localStorage.setItem("pending_terms_count", "0");

      // Clear session redirect flag since terms are now accepted
      sessionStorage.removeItem("terms_redirected");

      // Redirect based on user role
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        const userRole = user.role_code || user.role_name;
        if (
          userRole === "organization_admin" ||
          userRole === "admin" ||
          userRole === "Admin"
        ) {
          router.replace("/dnc/admin/dashboard");
        } else if (userRole === "agent" || userRole === "Agent") {
          router.replace("/dnc/agent/dashboard");
        } else {
          router.replace("/dnc/admin/dashboard");
        }
      }
    } catch (err) {
      console.error("Failed to accept terms:", err);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Parse key points from string
  const parseKeyPoints = (keyPoints: string): string[] => {
    if (!keyPoints) return [];
    return keyPoints
      .split("\n")
      .map((point) => point.replace(/^[-•*]\s*/, "").trim())
      .filter((point) => point.length > 0);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading compliance terms...</p>
        </div>
      </div>
    );
  }

  // No pending terms (should redirect, but show message just in case)
  if (pendingTerms.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <CheckCircle2 className="w-16 h-16 text-[#1F56A3] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">All Set!</h2>
          <p className="text-gray-600">You have accepted all required terms.</p>
          <p className="text-gray-500 mt-2">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm z-20 flex-shrink-0">
        <div className="px-4 sm:px-6 py-3 sm:py-2 flex items-center justify-between">
          {/* Left Section - Logo & Title */}
          <div className="flex items-center gap-3 sm:gap-4">
            <WestUSALogo size="lg" variant="color" />
            <div className="hidden sm:block border-l border-gray-300 pl-4">
              <h1 className="text-base sm:text-lg font-semibold text-gray-900">
                Terms & Conditions
              </h1>
              <p className="text-xs text-gray-500">
                Review & Accept Compliance Terms
              </p>
            </div>
          </div>

          {/* Right Section - User Info */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mobile: Show only user avatar */}
            <div className="md:hidden">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-white">
                    {userInfo.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop: Show full user info */}
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {userInfo.name}
                </p>
                <p className="text-xs text-gray-500">{userInfo.role}</p>
              </div>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-white">
                      {userInfo.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsDropdownOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">
                          {userInfo.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {userInfo.email}
                        </p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#BA2C2C] hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-[#BA2C2C]" />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isDropdownOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40 md:hidden"
              onClick={() => setIsDropdownOpen(false)}
            />

            {/* Mobile Dropdown */}
            <div className="absolute right-4 top-16 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 md:hidden">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">
                  {userInfo.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {userInfo.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4 text-red-500" />
                Sign Out
              </button>
            </div>
          </>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Progress Section */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-8 mb-8">
          {/* Header Row */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Terms Acceptance
              </h2>
              <p className="text-base text-gray-600 mt-2">
                Please review and accept each term to continue
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-blue-600">
                {currentStep + 1}/{totalSteps}
              </div>
              <div className="text-sm text-blue-600 font-medium">
                Current step
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-600 mb-3">
              <span className="font-medium">Progress</span>
              <span className="font-semibold text-blue-600">
                {Math.round((acceptedTermIds.size / totalSteps) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500 shadow-sm"
                style={{
                  width: `${(acceptedTermIds.size / totalSteps) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Step Indicators */}
          <div className="flex items-center justify-center gap-1">
            {pendingTerms.map((term, index) => {
              const isAccepted = acceptedTermIds.has(term.id);
              const isCurrent = index === currentStep;
              const canNavigate =
                index <= currentStep ||
                (index === currentStep + 1 && isCurrentStepAccepted);

              return (
                <div key={term.id} className="flex items-center">
                  {/* Step Circle */}
                  <button
                    onClick={() => {
                      if (canNavigate) {
                        setCurrentStep(index);
                      }
                    }}
                    disabled={!canNavigate}
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 relative ${
                      isAccepted
                        ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg ring-2 ring-green-100"
                        : isCurrent
                        ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg ring-2 ring-blue-200 scale-110"
                        : "bg-gray-100 text-gray-400 border border-gray-200"
                    } ${
                      canNavigate
                        ? "cursor-pointer hover:scale-105"
                        : "cursor-not-allowed"
                    }`}
                  >
                    {isAccepted ? <Check className="w-5 h-5" /> : index + 1}

                    {/* Pulse animation for current step */}
                    {isCurrent && (
                      <div className="absolute inset-0 rounded-full bg-blue-400 opacity-30 animate-ping" />
                    )}
                  </button>

                  {/* Connector Line */}
                  {index < pendingTerms.length - 1 && (
                    <div
                      className={`w-8 h-0.5 transition-all duration-500 ${
                        isAccepted
                          ? "bg-gradient-to-r from-green-500 to-green-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Term Card */}
        {currentTerm && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden flex-1 flex flex-col">
            {/* Term Header */}
            <div className="border-b border-gray-100 p-8 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-3 mb-4">
                <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full text-sm font-semibold shadow-md">
                  {currentTerm.compliance_type}
                </span>
                <span className="px-3 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium border border-gray-200">
                  Version {currentTerm.version}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {currentTerm.title}
              </h3>
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-medium">
                  Effective Date: {formatDate(currentTerm.effective_date)}
                </span>
              </div>
            </div>

            {/* Term Content */}
            <div className="p-8 flex-1 overflow-y-auto bg-white">
              {/* Description */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Overview
                </h4>
                <div
                  className="prose prose-lg max-w-none text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: currentTerm.description }}
                />
              </div>

              {/* Key Points */}
              {currentTerm.key_points?.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    Key Points
                  </h4>
                  <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                    <ul className="space-y-3">
                      {currentTerm.key_points?.map(
                        (point: string, index: number) => (
                          <li key={index} className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold text-white">
                                {index + 1}
                              </span>
                            </div>
                            <span className="text-gray-700 font-medium">
                              {point}
                            </span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {/* Reference URL */}
              {currentTerm.reference_url && (
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <a
                    href={currentTerm.reference_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 text-blue-600 hover:text-blue-700 font-semibold text-lg hover:underline"
                  >
                    <ExternalLink className="w-5 h-5" />
                    View Full Documentation
                  </a>
                </div>
              )}
            </div>

            {/* Acceptance Section */}
            <div className="border-t border-gray-100 p-8 bg-gradient-to-r from-gray-50 to-white">
              <div className="bg-blue-50 rounded-xl p-6 mb-6 border border-blue-200">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-lg font-semibold text-blue-900">
                      Action Required
                    </h4>
                    <p className="text-blue-700 mt-1">
                      Please review and accept this term to continue
                    </p>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-4 cursor-pointer hover:bg-gray-50 p-4 rounded-xl transition-colors">
                <input
                  type="checkbox"
                  checked={isCurrentStepAccepted}
                  onChange={toggleCurrentStepAcceptance}
                  className="w-6 h-6 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mt-0.5"
                />
                <div className="flex-1">
                  <span className="text-lg font-semibold text-gray-900">
                    I have read, understood, and agree to the{" "}
                    {currentTerm.title}
                  </span>
                  <p className="text-gray-600 mt-2">
                    By checking this box, you acknowledge that you have read,
                    understood, and agree to be bound by the terms outlined
                    above.
                  </p>
                </div>
              </label>
            </div>

            {/* Navigation Buttons */}
            <div className="border-t border-gray-100 p-8 bg-white flex items-center justify-between">
              <button
                onClick={handleBack}
                disabled={currentStep === 0}
                className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold text-lg transition-all ${
                  currentStep === 0
                    ? "text-gray-400 cursor-not-allowed bg-gray-100"
                    : "text-gray-700 hover:bg-gray-100 hover:shadow-md"
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
                Previous
              </button>

              <button
                onClick={handleNext}
                disabled={!isCurrentStepAccepted || accepting}
                className={`flex items-center gap-3 px-8 py-3 rounded-xl font-semibold text-lg transition-all ${
                  isCurrentStepAccepted && !accepting
                    ? isLastStep
                      ? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl"
                      : "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                {accepting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : isLastStep ? (
                  <>
                    Complete
                    <CheckCircle2 className="w-5 h-5" />
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
