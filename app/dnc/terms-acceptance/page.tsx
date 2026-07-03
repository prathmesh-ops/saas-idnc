"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import {
  Shield,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Calendar,
  ScrollText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";
import Image from "next/image";
import { RootState, AppDispatch } from "@/store";
import {
  fetchUserComplianceStatus,
  acceptComplianceTerms,
} from "@/store/thunks/userComplianceThunks";
import { UserComplianceTerm } from "@/services/userComplianceService";
import { UserAvatar } from "@/components/common/UserAvatar";

export default function TermsAcceptancePage() {
  // Get user profile picture from localStorage
  const getUserProfilePicture = () => {
    if (typeof window !== "undefined" && localStorage.getItem("user")) {
      const user = JSON.parse(localStorage.getItem("user")!);
      return user.profile_picture || null;
    }
    return null;
  };

  const profilePicture = getUserProfilePicture();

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
  const [acceptedTermIds, setAcceptedTermIds] = useState<Set<string>>(new Set());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({ name: "User", email: "", role: "User" });

  // Get pending terms
  const pendingTerms = terms.filter((term) => term.needs_reacceptance);
  const totalSteps = pendingTerms.length;
  const currentTerm = pendingTerms[currentStep];
  const isCurrentStepAccepted = currentTerm ? acceptedTermIds.has(currentTerm.id) : false;
  const isLastStep = currentStep === totalSteps - 1;
  const allTermsAccepted = acceptedTermIds.size === totalSteps;

  // Load user info on mount (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          setUserInfo({
            name: user.first_name ? `${user.first_name} ${user.last_name || ""}`.trim() : user.email?.split("@")[0] || "User",
            email: user.email || "",
            role: user.role_name || user.role_code || "User",
          });
        } catch {
          setUserInfo({ name: "User", email: "", role: "User" });
        }
      }
    }
  }, []);

  // Handle logout
  const handleLogout = () => {
    // Clear compliance popup flag first to prevent any popups during logout
    localStorage.removeItem('compliance_popup_showing');
    
    localStorage.clear();
    sessionStorage.clear();
    router.push("/dnc/login");
  };

  // Fetch compliance status on mount
  useEffect(() => {
    dispatch(fetchUserComplianceStatus() as any);
  }, [dispatch]);

  // Redirect if all terms are already accepted
  useEffect(() => {
    if (!loading && userAcceptedAllTerms && pendingTermsCount === 0) {
      // Update localStorage
      localStorage.setItem("user_accepted_all_terms", "true");
      localStorage.setItem("pending_terms_count", "0");
      
      // Get user role and redirect accordingly
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        const userRole = user.role_code || user.role_name;
        if (
          userRole === "organization_admin" ||
          userRole === "organization_subadmin" ||
          userRole === "admin" ||
          userRole === "Admin"
        ) {
          router.replace("/dnc/admin/dashboard");
        } else if (userRole === "agent" || userRole === "Agent") {
          router.replace("/dnc/agent/dashboard");
        } else {
          router.replace("/dnc/admin/dashboard");
        }
      } else {
        router.replace("/dnc/login");
      }
    }
  }, [loading, userAcceptedAllTerms, pendingTermsCount, router]);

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

  // Navigate to next step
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
    if (!allTermsAccepted) {
      toast.error("Please accept all terms and conditions to continue.");
      return;
    }

    try {
      const termIds = Array.from(acceptedTermIds).map((id) => parseInt(id, 10));
      await dispatch(acceptComplianceTerms(termIds) as any);

      localStorage.setItem("user_accepted_all_terms", "true");
      localStorage.setItem("pending_terms_count", "0");

      toast.success("Terms accepted successfully!");

      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        const userRole = user.role_code || user.role_name;
        if (
          userRole === "organization_admin" ||
          userRole === "organization_subadmin" ||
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

  // No pending terms
  if (pendingTerms.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">All Set!</h2>
          <p className="text-gray-600">You have accepted all required terms.</p>
          <p className="text-gray-500 mt-2">Redirecting...</p>
        </div>
      </div>
    );
  }

  const keyPoints = currentTerm ? parseKeyPoints(currentTerm.key_points) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex flex-col relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-lg z-20 flex-shrink-0 relative">
        <div className="px-6 sm:px-8 py-4 flex items-center justify-between bg-white/95 backdrop-blur-sm">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative">
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
            </div>
            <div className="hidden sm:block border-l border-gray-200 pl-6">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">Terms & Conditions</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-gray-600">Compliance Wizard</span>
                <span className="text-gray-400">•</span>
                <span className="text-sm font-medium text-blue-600">Step {currentStep + 1} of {totalSteps}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="md:hidden">
              <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <UserAvatar
                  firstName={userInfo.name.split(" ")[0]}
                  lastName={userInfo.name.split(" ")[1] || ""}
                  profilePicture={profilePicture}
                  size="md"
                />
              </button>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{userInfo.name}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">{userInfo.role}</p>
              </div>
              <div className="relative">
                <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-all duration-200 border border-gray-200 hover:border-gray-300">
                  <UserAvatar
                    firstName={userInfo.name.split(" ")[0]}
                    lastName={userInfo.name.split(" ")[1] || ""}
                    profilePicture={profilePicture}
                    size="lg"
                  />
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                {isDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                    <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 overflow-hidden">
                      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                        <p className="text-sm font-semibold text-gray-900">{userInfo.name}</p>
                        <p className="text-xs text-gray-600 truncate">{userInfo.email}</p>
                        <p className="text-xs text-blue-600 font-medium mt-1">{userInfo.role}</p>
                      </div>
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 group">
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

        {isDropdownOpen && (
          <>
            <div className="fixed inset-0 z-40 md:hidden" onClick={() => setIsDropdownOpen(false)} />
            <div className="absolute right-4 top-20 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 md:hidden overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-900">{userInfo.name}</p>
                <p className="text-xs text-gray-600 truncate">{userInfo.email}</p>
                <p className="text-xs text-blue-600 font-medium mt-1">{userInfo.role}</p>
              </div>
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 group">
                <LogOut className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Sign Out</span>
              </button>
            </div>
          </>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-6 sm:px-8 py-8 relative z-10">
        {/* Progress Section */}
        <div className="mb-8 bg-white/90 backdrop-blur-sm rounded-3xl border border-gray-200/50 shadow-xl p-8 relative overflow-hidden">
          {/* Background Accent */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-400/20 to-teal-500/20 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-indigo-500/20 rounded-full blur-xl" />
          <div className="flex items-center justify-between mb-6 relative z-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FileCheck className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Your Progress</h2>
              </div>
              <p className="text-sm text-gray-600">Complete all steps to finish compliance setup</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-3 mb-2">
                <div className="relative">
                  <span className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">{Math.round((acceptedTermIds.size / totalSteps) * 100)}%</span>
                  <div className="absolute -inset-1 bg-emerald-500/20 rounded-lg blur-sm animate-pulse" />
                </div>
                <span className="text-sm font-medium text-gray-600">Complete</span>
              </div>
              <p className="text-xs text-gray-500">{acceptedTermIds.size} of {totalSteps} terms accepted</p>
            </div>
          </div>
          
          {/* Enhanced Progress Bar */}
          <div className="relative h-4 bg-gray-100/50 rounded-full overflow-hidden mb-8 shadow-inner relative z-10">
            <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 rounded-full transition-all duration-1000 ease-out shadow-lg relative" style={{ width: `${(acceptedTermIds.size / totalSteps) * 100}%` }}>
              <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent animate-pulse" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg" />
            </div>
          </div>
          {/* Enhanced Step Indicators */}
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-200 -translate-y-1/2 z-0" />
            <div className="absolute left-0 top-1/2 h-0.5 bg-gradient-to-r from-emerald-500 to-emerald-600 -translate-y-1/2 z-0 transition-all duration-500" style={{ width: `${(acceptedTermIds.size / totalSteps) * 100}%` }} />
            
            {pendingTerms.map((term, index) => {
              const isAccepted = acceptedTermIds.has(term.id);
              const isCurrent = index === currentStep;
              return (
                <div key={term.id} className="relative z-10">
                  <button
                    onClick={() => { if (index <= currentStep || (index === currentStep + 1 && isCurrentStepAccepted)) setCurrentStep(index); }}
                    disabled={index > currentStep + 1 || (index === currentStep + 1 && !isCurrentStepAccepted)}
                    className={`flex flex-col items-center group transition-all duration-300 ${index <= currentStep || (index === currentStep + 1 && isCurrentStepAccepted) ? "cursor-pointer" : "cursor-not-allowed"}`}
                  >
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border-3 transition-all duration-300 relative ${isAccepted ? "bg-gradient-to-br from-emerald-500 to-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-200/50" : isCurrent ? "bg-gradient-to-br from-blue-600 to-indigo-600 border-blue-600 text-white shadow-xl shadow-blue-200/50 scale-110 ring-4 ring-blue-100" : "bg-white border-gray-300 text-gray-400"}`}>
                      {isAccepted ? <Check className="w-6 h-6" /> : <span className="text-lg font-bold">{index + 1}</span>}
                      {isCurrent && <div className="absolute -inset-1 bg-blue-400/20 rounded-2xl animate-ping" />}
                    </div>
                    <div className="mt-3 text-center">
                      <span className={`text-xs font-semibold block ${isCurrent ? "text-blue-600" : isAccepted ? "text-emerald-600" : "text-gray-400"}`}>{term.compliance_type}</span>
                      {isAccepted && <span className="text-xs text-emerald-600 font-medium mt-1">Completed</span>}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Term Card */}
        {currentTerm && (
          <div className="flex-1 flex flex-col bg-white rounded-3xl border border-gray-200 shadow-2xl overflow-hidden">
            <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 text-white">
              <div className="absolute inset-0 bg-black/10" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl text-sm font-bold">Step {currentStep + 1} of {totalSteps}</span>
                  <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl text-sm font-bold">Version {currentTerm.version}</span>
                  <span className="px-4 py-2 bg-emerald-500/30 backdrop-blur-sm rounded-xl text-sm font-bold text-emerald-100">{currentTerm.compliance_type}</span>
                </div>
                <h2 className="text-3xl font-bold mb-3 leading-tight">{currentTerm.title}</h2>
                <div className="flex items-center gap-3 text-white/90">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-lg">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm font-medium">Effective: {formatDate(currentTerm.effective_date)}</span>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
              <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mb-12" />
            </div>

            <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-b from-gray-50 to-white">
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileCheck className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Overview</h3>
                </div>
                <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
                  <div dangerouslySetInnerHTML={{ __html: currentTerm.description }} />
                </div>
              </div>
              {keyPoints.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Key Requirements</h3>
                  </div>
                  <div className="space-y-4">
                    {keyPoints.map((point, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all duration-200">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                          <span className="text-sm font-bold text-white">{index + 1}</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-700 font-medium leading-relaxed">{point}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {currentTerm.reference_url && (
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <ExternalLink className="w-4 h-4 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Additional Resources</h3>
                  </div>
                  <a href={currentTerm.reference_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl group">
                    <ExternalLink className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                    <span>View Full Documentation</span>
                  </a>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 p-8 bg-gradient-to-b from-gray-50 to-white">
              <div className="max-w-2xl mx-auto">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Action Required</h3>
                </div>
                
                <label className={`block p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${isCurrentStepAccepted ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-400 shadow-lg shadow-emerald-100/50" : "bg-white border-gray-300 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-100/50"}`}>
                  <div className="flex items-start gap-4">
                    <div className="relative">
                      <input type="checkbox" checked={isCurrentStepAccepted} onChange={toggleCurrentStepAcceptance} className="w-7 h-7 text-emerald-600 border-gray-300 rounded-xl focus:ring-emerald-500 cursor-pointer mt-0.5" />
                      {isCurrentStepAccepted && <div className="absolute inset-0 bg-emerald-500/20 rounded-xl animate-ping" />}
                    </div>
                    <div className="flex-1">
                      <span className={`text-lg font-bold block mb-2 ${isCurrentStepAccepted ? "text-emerald-700" : "text-gray-900"}`}>I have read, understood, and agree to the {currentTerm.title}</span>
                      <p className={`text-sm leading-relaxed ${isCurrentStepAccepted ? "text-emerald-600" : "text-gray-600"}`}>By checking this box, you acknowledge that you accept the terms outlined above and understand your obligations under this compliance requirement.</p>
                      {isCurrentStepAccepted && (
                        <div className="flex items-center gap-2 mt-3 text-emerald-600 font-medium">
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Thank you for your acceptance</span>
                        </div>
                      )}
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className="border-t border-gray-200 p-6 bg-gradient-to-b from-white to-gray-50">
              <div className="flex items-center justify-between">
                <button onClick={handleBack} disabled={currentStep === 0} className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${currentStep === 0 ? "text-gray-400 cursor-not-allowed" : "text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow-md"}`}>
                  <ChevronLeft className="w-5 h-5" />
                  <span>Previous</span>
                </button>
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                  {pendingTerms.map((_, index) => (<div key={index} className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentStep ? "w-8 bg-gradient-to-r from-blue-600 to-indigo-600" : acceptedTermIds.has(pendingTerms[index].id) ? "bg-gradient-to-r from-emerald-500 to-teal-600" : "bg-gray-300"}`} />))}
                </div>
                <button onClick={handleNext} disabled={!isCurrentStepAccepted || accepting} className={`flex items-center gap-3 px-8 py-3 rounded-xl font-bold transition-all duration-200 ${isCurrentStepAccepted && !accepting ? isLastStep ? "bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-600 text-white hover:from-emerald-700 hover:via-emerald-800 hover:to-teal-700 shadow-xl hover:shadow-2xl hover:-translate-y-0.5" : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl hover:-translate-y-0.5" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
                  {accepting ? (<><Loader2 className="w-5 h-5 animate-spin" /><span>Processing...</span></>) : isLastStep ? (<>Complete Setup<CheckCircle2 className="w-5 h-5" /></>) : (<>Continue<ChevronRight className="w-5 h-5" /></>)}
                </button>
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">If you have questions about these terms, please contact your administrator or our support team.</p>
      </main>
    </div>
  );
}
