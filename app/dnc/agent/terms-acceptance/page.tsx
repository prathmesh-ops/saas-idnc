"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  Info,
} from "lucide-react";
import { toast } from "react-toastify";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import { RootState, AppDispatch } from "@/store";
import {
  fetchUserComplianceStatus,
  acceptComplianceTerms,
} from "@/store/thunks/userComplianceThunks";
import authService from "@/services/authService";
import { permissionService } from "@/services/permissionService";
import Image from "next/image";
import { getDefaultRouteForUser } from "@/utils/agentRoutePermissions";

// Add custom styles for animations
const customStyles = `
  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
  
  .animate-shimmer {
    animation: shimmer 2s infinite;
  }
  
  @keyframes float {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-10px);
    }
  }
  
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
`;

if (typeof window !== "undefined") {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = customStyles;
  document.head.appendChild(styleSheet);
}

export default function TermsAcceptancePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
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
  console.log(terms, "terms");
  // Wizard state
  const [currentStep, setCurrentStep] = useState(0);
  const [acceptedTermIds, setAcceptedTermIds] = useState<Set<string>>(
    new Set()
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [acceptingTermId, setAcceptingTermId] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Initialize acceptedTermIds from terms that are already accepted
  useEffect(() => {
    const alreadyAccepted = new Set<string>();
    terms.forEach((term) => {
      if (!term.needs_reacceptance) {
        alreadyAccepted.add(term.id);
      }
    });
    setAcceptedTermIds(alreadyAccepted);
    setCurrentStep(0);
  }, [terms]);
  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "",
    role: "User",
  });

  // Get pending terms
  const pendingTerms = terms.filter((term) => term.needs_reacceptance);
  const totalSteps = pendingTerms.length;

  // Ensure currentStep is always valid
  useEffect(() => {
    if (currentStep >= totalSteps && totalSteps > 0) {
      setCurrentStep(0);
    }
  }, [currentStep, totalSteps]);

  const currentTerm = pendingTerms[currentStep];
  const isCurrentStepAccepted = currentTerm
    ? acceptedTermIds.has(currentTerm.id)
    : false;
  const isLastStep = currentStep === totalSteps - 1;

  // Get user info on mount (client-side only)
  useEffect(() => {
    // Check if user is authenticated by checking for access token
    const token = localStorage.getItem("access_token");
    if (!token) {
      // No token means not logged in, redirect to login
      router.replace("/dnc/login");
      return;
    }

    // Try to get user info from localStorage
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

        // Only agent should access this page
        const role = (user.role_code || user.role_name || "").toLowerCase();
        if (role !== "agent") {
          router.replace("/dnc/admin/dashboard");
        }
      } catch {
        // Keep default values if parsing fails
      }
    }
    // If user data isn't available yet but token exists, just keep default values
    // The user data will be loaded eventually
  }, [router]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      // Continue with redirect even if API call fails
      authService.clearAuthData();
    }

    // Trigger AuthProvider to re-check authentication state
    if (typeof window !== "undefined" && (window as any).triggerAuthCheck) {
      (window as any).triggerAuthCheck();
    }

    router.replace("/dnc/login");
  };

  // Fetch compliance status on mount
  useEffect(() => {
    dispatch(fetchUserComplianceStatus() as any);

    // Check if redirected from FCM notification
    const fromNotification = searchParams.get("from") === "notification";
    if (fromNotification) {
      toast.info(
        "Terms have been updated. Please review and accept to continue.",
        {
          position: "top-right",
          autoClose: 5000,
        }
      );
    }
  }, [dispatch, searchParams]);

  // Note: Redirect when user_accepted_all_terms is true is handled by AuthProvider
  // This page only handles the case when user needs to accept terms

  // Handle error message
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Handle redirect when no pending terms

  // Toggle current step acceptance (local state only)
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

  // Navigate to next step with API call
  const handleNext = async () => {
    if (!isCurrentStepAccepted) {
      toast.error("Please accept this term to continue.");
      return;
    }

    // Call API to accept the current term
    try {
      setAcceptingTermId(currentTerm.id);
      const termId = parseInt(currentTerm.id, 10);

      // Add to accepted state immediately to prevent state loss
      const newAccepted = new Set(acceptedTermIds);
      newAccepted.add(currentTerm.id);
      setAcceptedTermIds(newAccepted);

      await dispatch(acceptComplianceTerms([termId]) as any);

      toast.success(`"${currentTerm.title}" accepted successfully!`);

      if (isLastStep) {
        handleSubmit();
      } else {
        setCurrentStep(0);

        // Auto scroll to top after moving to next step
        setTimeout(() => {
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          });
        }, 100);
      }
    } catch (error: any) {
      console.error("Failed to accept term:", error);
      toast.error(error.message || "Failed to accept term. Please try again.");
      // Remove from accepted state if API call failed
      const newAccepted = new Set(acceptedTermIds);
      newAccepted.delete(currentTerm.id);
      setAcceptedTermIds(newAccepted);
    } finally {
      setAcceptingTermId(null);
    }
  };

  // Navigate to previous step
  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle final submit - just redirect since terms are already accepted individually
  const handleSubmit = async () => {
    setIsRedirecting(true);

    // Update localStorage to reflect terms acceptance
    localStorage.setItem("user_accepted_all_terms", "true");
    localStorage.setItem("pending_terms_count", "0");

    // Clear session redirect flag since terms are now accepted
    sessionStorage.removeItem("terms_redirected");
    localStorage.removeItem("compliance_popup_suppressed");

    // Fetch fresh permissions after terms acceptance
    try {
      const permissionsResponse = await permissionService.getCurrentUserPermissions();
      localStorage.setItem('user_permissions', JSON.stringify(permissionsResponse.permissions));

      // Trigger permission context update in other components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'user_permissions',
          newValue: JSON.stringify(permissionsResponse.permissions)
        }));
      }

      console.log("Permissions fetched and stored after terms acceptance:", permissionsResponse.permissions);
    } catch (permissionError) {
      console.warn('Failed to fetch permissions after terms acceptance:', permissionError);
      // Continue with redirect even if permissions fetch fails
    }

    // Redirect based on user permissions and role
    const userStr = localStorage.getItem("user");
    const cachedPermissions = localStorage.getItem('user_permissions');

    if (userStr && cachedPermissions) {
      try {
        const user = JSON.parse(userStr);
        const userRole = user.role_code || user.role_name;
        const permissions = JSON.parse(cachedPermissions);

        // Use permission-based routing for agents
        if (userRole === "agent" || userRole === "Agent") {
          const defaultRoute = getDefaultRouteForUser(permissions, userRole);
          console.log("Redirecting agent to:", defaultRoute);
          router.replace(defaultRoute);
          // Reload once after redirect to dashboard
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }, 100);
        } else if (
          userRole === "organization_admin" ||
          userRole === "organization_subadmin" ||
          userRole === "admin" ||
          userRole === "Admin"
        ) {
          console.log("Redirecting admin to dashboard");
          router.replace("/dnc/admin/dashboard");
        } else {
          // Fallback for other roles
          const defaultRoute = getDefaultRouteForUser(permissions, userRole);
          console.log("Redirecting user to:", defaultRoute);
          router.replace(defaultRoute);
        }
      } catch (error) {
        console.error("Error parsing user data or permissions:", error);
        // Fallback to role-based routing
        const user = JSON.parse(userStr);
        const userRole = user.role_code || user.role_name;
        if (userRole === "agent" || userRole === "Agent") {
          console.log("Fallback: Redirecting agent to dashboard");
          router.replace("/dnc/agent/dashboard");
          // Reload once after redirect to dashboard
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }, 100);
        } else {
          console.log("Fallback: Redirecting admin to dashboard");
          router.replace("/dnc/admin/dashboard");
          // Reload once after redirect to dashboard
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }, 100);
        }
      }
    } else {
      // No permissions data available, fallback to role-based routing
      if (userStr) {
        const user = JSON.parse(userStr);
        const userRole = user.role_code || user.role_name;
        if (userRole === "agent" || userRole === "Agent") {
          console.log("No permissions: Redirecting agent to dashboard");
          router.replace("/dnc/agent/dashboard");
          // Reload once after redirect to dashboard
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }, 100);
        } else {
          console.log("No permissions: Redirecting admin to dashboard");
          router.replace("/dnc/admin/dashboard");
          // Reload once after redirect to dashboard
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }, 100);
        }
      } else {
        // No user data, redirect to login
        console.log("No user data: Redirecting to login");
        router.replace("/dnc/login");
      }
    }

    // Fallback timeout to ensure redirect happens
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const userStr = localStorage.getItem("user");
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            const userRole = user.role_code || user.role_name;
            if (userRole === "agent" || userRole === "Agent") {
              console.log("Fallback timeout: Redirecting to agent dashboard");
              window.location.href = "/dnc/agent/dashboard";
            } else {
              console.log("Fallback timeout: Redirecting to admin dashboard");
              window.location.href = "/dnc/admin/dashboard";
            }
          } catch {
            console.log("Fallback timeout: Redirecting to login");
            window.location.href = "/dnc/login";
          }
        }
      }
    }, 2000);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Parse key points from string with HTML support
  const parseKeyPoints = (keyPoints: string): string[] => {
    if (!keyPoints) return [];
    return keyPoints
      .split("\n")
      .map((point) => point.replace(/^[-•*]\s*/, "").trim())
      .filter((point) => point.length > 0);
  };

  // Function to safely render HTML content
  const createMarkup = (htmlContent: string) => {
    return { __html: htmlContent };
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center flex flex-col justify-center items-center">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl flex items-center justify-center shadow-lg">
              <Loader2 className="w-8 h-8 animate-spin text-white" />
            </div>
            <div className="absolute inset-0 w-16 h-16 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl animate-ping opacity-20"></div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mt-6 mb-2">
            Loading Compliance
          </h2>
          <p className="text-gray-600 max-w-sm mx-auto">
            Please wait while we prepare your terms and conditions...
          </p>
        </div>
      </div>
    );
  }
console.log(userAcceptedAllTerms,"userAcceptedAllTerms")
  // No pending terms (should redirect, but show message just in case)
  if (pendingTerms.length === 0 && userAcceptedAllTerms) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center flex flex-col justify-center items-center">
          <div className="relative mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <div className="absolute inset-0 w-20 h-20 bg-green-500 rounded-2xl animate-ping opacity-20"></div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">All Set!</h2>
          <p className="text-lg text-gray-600 mb-4">
            You have successfully accepted all required terms.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#1F56A3]" />
            <span className="text-gray-500">
              Redirecting to your dashboard...
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Show loading overlay when redirecting after terms acceptance
  if (isRedirecting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center flex flex-col justify-center items-center">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <div className="absolute inset-0 w-16 h-16 bg-green-500 rounded-2xl animate-ping opacity-20"></div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mt-6 mb-2">
            Finalizing Setup
          </h2>
          <p className="text-gray-600 max-w-sm mx-auto">
            Fetching your permissions and redirecting to dashboard...
          </p>
          <div className="mt-4">
            <Loader2 className="w-6 h-6 animate-spin text-[#1F56A3]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200/50 shadow-sm z-20 flex-shrink-0 sticky top-0">
        <div className="px-4 sm:px-6 py-4 sm:py-3 flex items-center justify-between">
          {/* Left Section - Logo & Title */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative">
              <div className="flex items-center gap-3">
                <Image
                  src="/logo.png"
                  alt="DNC Logo"
                  width={170}
                  height={50}
                  className=" w-auto"
                />
              </div>
            </div>
            <div className="hidden sm:block border-l border-gray-200 pl-4">
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Terms & Conditions
              </h1>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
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
                className="flex items-center gap-2 p-2.5 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:shadow-md"
              >
                <div className="w-9 h-9 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl flex items-center justify-center shadow-md">
                  <span className="text-sm font-bold text-white">
                    {userInfo.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop: Show full user info */}
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">
                  {userInfo.name}
                </p>
                <p className="text-xs text-gray-500 font-medium">
                  {userInfo.role}
                </p>
              </div>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 p-2.5 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:shadow-md"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl flex items-center justify-center shadow-md">
                    <span className="text-sm font-bold text-white">
                      {userInfo.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-all duration-200 ${isDropdownOpen ? "rotate-180 text-[#1F56A3]" : ""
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
                    <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <p className="text-sm font-bold text-gray-900">
                          {userInfo.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {userInfo.email}
                        </p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 group"
                      >
                        <LogOut className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                        <span className="font-medium">Sign Out</span>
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
            <div className="absolute right-4 top-20 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 md:hidden overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <p className="text-sm font-bold text-gray-900">
                  {userInfo.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {userInfo.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 group"
              >
                <LogOut className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Sign Out</span>
              </button>
            </div>
          </>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-2 sm:px-4 py-4 sm:py-6 lg:py-8">
        {/* Header Section */}
        <div className="text-center mb-2 sm:mb-6 lg:mb-8 space-y-2 sm:space-y-4">
          <div className="flex gap-4 justify-center items-center">

            <div className="inline-flex items-center justify-center w-8 h-8 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#1F56A3] to-blue-600 shadow-lg">
              <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#1F56A3] to-blue-600 bg-clip-text text-transparent px-2">
              Terms & Conditions
            </h1>
          </div>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto px-2">
            Please review and acknowledge the compliance terms before accessing
            the system
          </p>
        </div>
        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl border-0 overflow-hidden mx-1 sm:mx-0">
          {/* Progress Indicator */}
          <div className="bg-gradient-to-r from-[#1F56A3] to-blue-600 p-3 sm:p-4 lg:p-6 text-white">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <span className="text-xs sm:text-sm font-medium opacity-90 truncate">
                Step {currentStep + 1} of {totalSteps} - Review Terms
              </span>
              <span className="text-xs sm:text-sm font-semibold ml-2">
                {currentStep + 1}/{totalSteps}
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
              <div
                className="bg-white h-full rounded-full transition-all duration-500 ease-out shadow-lg"
                style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Card Content */}
          <div className="p-3 sm:p-4 lg:p-8">
            {/* Current Step Content */}
            <div className="min-h-[300px] sm:min-h-[400px] flex flex-col">
              <div className="flex-1">
                {currentTerm && (
                  <div className="space-y-6">
                    {/* Term Header */}
                    <div className="text-center items-center flex gap-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 mb-4">
                        <CheckCircle2 className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {currentTerm.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-gray-600">
                      <div>
                        <div className="flex gap-2 items-center justify-center gap-3">
                          <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-bold shadow-lg">
                            {currentTerm.compliance_type}
                          </span>
                          <span className="px-3 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold border border-gray-200">
                            Version {currentTerm.version}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Term Description */}
                    {/* <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-100">
                      <h4 className="text-lg font-bold text-gray-900 mb-4">
                        Overview
                      </h4>
                      <div
                        className="prose prose-lg max-w-none text-gray-700 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: currentTerm.description,
                        }}
                      />
                    </div> */}
                    <div className=" flex-1 overflow-y-auto bg-white relative">
                      {/* Description */}
                      <div className="mb-8">
                        <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                              📋
                            </span>
                          </div>
                          Overview
                        </h4>
                        <div
                          className="prose prose-lg max-w-none text-gray-700 leading-relaxed bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl border border-gray-100"
                          dangerouslySetInnerHTML={{
                            __html: currentTerm.description,
                          }}
                        />
                      </div>

                      {/* Key Points */}
                      {currentTerm.key_points?.length > 0 && (
                        <div className="mb-8">
                          <h4 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                              <span className="text-white font-bold text-sm">
                                ✓
                              </span>
                            </div>
                            Key Points
                          </h4>
                          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 shadow-sm">
                            <ul className="space-y-4">
                              {currentTerm.key_points?.map(
                                (point: string, index: number) => (
                                  <li
                                    key={index}
                                    className="flex items-start gap-4 group"
                                  >
                                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-md group-hover:scale-110 transition-transform">
                                      <span className="text-sm font-bold text-white">
                                        {index + 1}
                                      </span>
                                    </div>
                                    <div className="flex-1">
                                      <span
                                        className="text-gray-700 font-semibold leading-relaxed group-hover:text-gray-900 transition-colors"
                                        dangerouslySetInnerHTML={createMarkup(
                                          point
                                        )}
                                      />
                                    </div>
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        </div>
                      )}

                      {/* Reference URL */}
                      {currentTerm.reference_url && (
                        <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-6 border border-gray-200 shadow-sm">
                          <a
                            href={currentTerm.reference_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-3 text-blue-600 hover:text-blue-700 font-bold text-lg hover:underline group transition-all duration-200"
                          >
                            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                              <ExternalLink className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
                            </div>
                            <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                              View Full Documentation
                            </span>
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Acceptance Section */}
                    <div className="">
                      {/* Background decoration */}

                      <label className="flex items-start gap-4 rounded-2xl transition-all duration-200 group">
                        <input
                          type="checkbox"
                          checked={isCurrentStepAccepted}
                          onChange={toggleCurrentStepAcceptance}
                          className="w-4 h-4 text-blue-600 cursor-pointer border-gray-300 rounded-xl focus:ring-blue-500 focus:ring-2 mt-1 focus:ring-offset-2"
                        />
                        <div className="flex-1">
                          <span className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                            I have read, understood, and agree to{" "}
                            <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                              {currentTerm.title}
                            </span>
                          </span>
                          <p className="text-gray-600 mt-3 text-sm leading-relaxed flex gap-2">
                            <Info className="w-6 h-6 text-yellow-600 group-hover:scale-110 transition-transform" />
                            <span>
                              {" "}
                              By checking this box, you acknowledge that you
                              have read, understood, and agree to be bound by
                              the terms outlined above. This is a legally
                              binding agreement.
                            </span>
                          </p>
                        </div>
                      </label>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="border-t border-gray-100/50 p-8 bg-white flex items-center justify-end">
                      {/* <button
                        onClick={handleBack}
                        disabled={currentStep === 0}
                        className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-200 ${
                          currentStep === 0
                            ? "text-gray-400 cursor-not-allowed bg-gray-100"
                            : "text-gray-700 hover:bg-gray-100 hover:shadow-lg hover:scale-105"
                        }`}
                      >
                        <ChevronLeft className="w-5 h-5" />
                        Previous
                      </button> */}

                      <button
                        onClick={handleNext}
                        disabled={
                          !isCurrentStepAccepted ||
                          acceptingTermId === currentTerm.id
                        }
                        className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-200 ${isCurrentStepAccepted &&
                          acceptingTermId !== currentTerm.id
                          ? isLastStep
                            ? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-xl hover:shadow-2xl hover:scale-105"
                            : "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-xl hover:shadow-2xl hover:scale-105"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                          }`}
                      >
                        {acceptingTermId === currentTerm.id ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Accepting...</span>
                          </>
                        ) : isLastStep ? (
                          <>
                            <span>Complete</span>
                            <CheckCircle2 className="w-5 h-5" />
                          </>
                        ) : (
                          <>
                            <span>Next</span>
                            <ChevronRight className="w-5 h-5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
