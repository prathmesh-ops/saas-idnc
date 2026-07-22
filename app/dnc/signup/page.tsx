"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useAppSelector } from "@/redux/hooks/useRedux";
import { getOrganizationId } from "@/utils/organizationHelper";
import { isValidTenDigitPhone } from "@/lib/utils/validation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Shield,
  CheckCircle,
  Users,
  Building2,
  TrendingUp,
  Lock,
  ArrowRight,
  ArrowLeft,
  User,
  Phone,
  Mail,
  Key,
  AlertCircle,
  FileCheck,
  BarChart3,
  Globe,
  Check,
  Search,
  FileText,
} from "lucide-react";
import Image from "next/image";

const features = [
  { icon: Shield, text: "DNC Compliance Management" },
  { icon: FileCheck, text: "Real-time Phone Number Verification" },
  { icon: BarChart3, text: "Advanced Analytics & Reporting" },
  { icon: Users, text: "Multi-Agent Collaboration" },
];

const steps = [
  {
    icon: FileCheck,
    title: "Register Your Account",
    description:
      "Create your secure account using your organization email address and complete the required TCPA acknowledgment.",
    color: "from-[#1F56A3] to-[#192B42]",
    borderColor: "border-[#1F56A3]/20",
  },
  {
    icon: Globe,
    title: "Add Numbers to IDNC",
    description:
      "Register phone numbers individually or in bulk to your Internal DNC list, ensuring compliance.",
    color: "from-[#FFC20E] to-[#1F56A3]",
    borderColor: "border-[#FFC20E]/20",
  },
  {
    icon: Shield,
    title: "Verify & Monitor",
    description:
      "Search any phone number instantly to verify registration status across both IDNC and National DNC databases.",
    color: "from-[#BA2C2C] to-[#1F56A3]",
    borderColor: "border-[#BA2C2C]/20",
  },
];

interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [domainValidationLoading, setDomainValidationLoading] = useState(false);
  const [domainValidationError, setDomainValidationError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);

  // Refs for auto-focus
  const emailInputRef = useRef<HTMLInputElement>(null);
  const firstNameInputRef = useRef<HTMLInputElement>(null);
  const lastNameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<SignupFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const primaryColor = "#1F56A3";
  const secondaryColor = "#047857";

  // Scroll detection for header behavior
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Redirect authenticated users away from signup page
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const user = localStorage.getItem("user");

    if (token && user) {
      try {
        const userData = JSON.parse(user);
        const role = userData.role_code || userData.role_name;

        // Redirect based on role
        const redirectTarget =
          role === "organization_admin" ||
          role === "organization_subadmin" ||
          role === "admin" ||
          role === "Admin"
            ? "/dnc/admin/dashboard"
            : role === "agent" || role === "Agent"
            ? "/dnc/agent/dashboard"
            : "/dnc/admin/dashboard";

        router.replace(redirectTarget);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, [router]);

  // Auto-focus email input on mount
  useEffect(() => {
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);

  // Domain validation function using cached service
  const validateEmailDomain = async (email: string): Promise<boolean> => {
    setDomainValidationLoading(true);
    setDomainValidationError("");

    try {
      const { default: domainValidationService } = await import(
        "@/services/domainValidationService"
      );
      const result = await domainValidationService.validateEmailDomain(email);

      if (!result.isValid) {
        setDomainValidationError(
          result.error || "Email domain is not allowed for registration"
        );
        // Focus email input when domain validation fails
        setTimeout(() => {
          if (emailInputRef.current) {
            emailInputRef.current.focus();
          }
        }, 100);
        return false;
      }

      return true;
    } catch (error: any) {
      // Don't block signup if validation service fails
      return true;
    } finally {
      setDomainValidationLoading(false);
    }
  };

  // Resend verification email handler
  const handleResendEmail = async () => {
    setResendLoading(true);
    setResendMessage("");
    setResendSuccess(false);

    try {
      const { default: domainValidationService } = await import(
        "@/services/domainValidationService"
      );
      const result = await domainValidationService.resendVerificationEmail(
        formData.email
      );

      if (result.success) {
        setResendSuccess(true);
        setResendMessage(
          "Another verification email has been sent. Please check your inbox."
        );
        toast.success("Verification email sent successfully!");
      } else {
        setResendSuccess(false);
        setResendMessage(result.message);
        toast.error(result.message);
      }
    } catch (error: any) {
      setResendSuccess(false);
      setResendMessage(
        "Failed to resend verification email. Please try again."
      );
      toast.error("Failed to resend verification email. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  // Validation functions

  const updateField = async (name: keyof SignupFormData, value: string) => {
    let filteredValue = value;

    // Apply input filtering
    switch (name) {
      case "firstName":
      case "lastName":
        filteredValue = value.replace(/[^a-zA-Z\s]/g, "");
        break;
      case "phone":
        filteredValue = value.replace(/\D/g, "").slice(0, 10);
        if (filteredValue.length > 6) {
          filteredValue = `${filteredValue.slice(0, 3)}-${filteredValue.slice(
            3,
            6
          )}-${filteredValue.slice(6, 10)}`;
        } else if (filteredValue.length > 3) {
          filteredValue = `${filteredValue.slice(0, 3)}-${filteredValue.slice(
            3
          )}`;
        }
        break;
      case "email":
        filteredValue = value.toLowerCase();
        break;
    }

    setFormData({ ...formData, [name]: filteredValue });

    // Clear error for this field
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Validate domain when email changes
    if (name === "email" && filteredValue.includes("@")) {
      await validateEmailDomain(filteredValue);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate all fields
    const errors: Record<string, string> = {};

    if (!formData.firstName.trim()) errors.firstName = "First name is required";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.phone.trim()) {
      errors.phone = "Phone is required";
    } else if (!isValidTenDigitPhone(formData.phone)) {
      errors.phone = "Enter a valid 10-digit phone number";
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Validate domain whitelist
    if (formData.email && emailRegex.test(formData.email)) {
      const isDomainValid = await validateEmailDomain(formData.email);
      if (!isDomainValid) {
        errors.email =
          domainValidationError ||
          "Email domain is not allowed for registration";
        // Focus email input when domain validation fails
        setTimeout(() => {
          if (emailInputRef.current) {
            emailInputRef.current.focus();
          }
        }, 100);
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);

      // Auto-focus on first error field
      const firstErrorField = Object.keys(errors)[0];

      // Focus on the appropriate field based on the error
      switch (firstErrorField) {
        case 'firstName':
          firstNameInputRef.current?.focus();
          break;
        case 'lastName':
          lastNameInputRef.current?.focus();
          break;
        case 'email':
          emailInputRef.current?.focus();
          break;
        case 'phone':
          phoneInputRef.current?.focus();
          break;
        default:
          // Fallback to email input
          emailInputRef.current?.focus();
      }

      return;
    }

    setLoading(true);
    setError("");
    setFieldErrors({});

    try {
      // Use auth service for signup like login
      const { default: dncAuthService } = await import(
        "@/services/dncAuthService"
      );
      const organizationId = getOrganizationId();
      // Create signup request
      const signupResponse = await dncAuthService.register({
        agentName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        organizationId: organizationId, // Will be updated from API response
      });

      toast.success(
        "Account created successfully! Please check your email for verification."
      );
      setSignupSuccess(true);

      // Store tokens for immediate session (optional)
      if (signupResponse.access_token) {
        // User can optionally be logged in immediately after signup
        // This depends on your business logic
      }
    } catch (err: any) {
      const errorMessage = err.message || "Signup failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1F56A3] via-[#192B42] to-[#0F172A] relative flex flex-col">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 bg-white/95 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-30">
            <div className="flex items-center">
              <Image
                src="/logo.png"
                alt="DNC Logo"
                width={170}
                height={90}
                className="h-28 w-auto"
              />
            </div>
            {/* <nav className="flex justify-end space-x-4">
              <button
                onClick={() => router.push("/dnc/login")}
                className="px-4 py-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white text-sm font-medium rounded-lg transition-all duration-200"
              >
                Sign In
              </button>
            </nav> */}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Signup Form */}
          <div className="max-w-lg mx-auto w-full">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6 sm:p-8">
              <div className="text-center mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                  Create Account
                </h1>
                <p className="text-sm text-slate-600">
                  Join DNC compliance platform
                </p>
              </div>

              {/* Success Message or Form */}
              {signupSuccess ? (
                <div className="text-center space-y-6">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-green-500/30 to-green-600/30 backdrop-blur-sm border border-green-400/30">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-slate-900">
                    Account Created Successfully!
                  </h3>
                  <p className="mb-6 text-lg text-slate-600 leading-relaxed">
                    We've sent a confirmation email to{" "}
                    <strong className="text-slate-900">{formData.email}</strong>.
                    Please check your inbox and click the verification link to
                    activate your account.
                  </p>
                  <div className="space-y-6">
                    <p className="text-base text-slate-600">
                      Didn't receive the email? Check your spam folder or
                      <button
                        onClick={handleResendEmail}
                        disabled={resendLoading}
                        className="text-blue-600 hover:text-blue-700 font-medium ml-1 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {resendLoading ? (
                          <>
                            <div className="inline-flex items-center">
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mr-2"></div>
                              sending...
                            </div>
                          </>
                        ) : (
                          "click here to resend"
                        )}
                      </button>
                    </p>

                    {/* Resend message */}
                    {resendMessage && (
                      <div
                        className={`text-sm p-3 rounded-lg text-center ${resendSuccess
                            ? "bg-green-50 border border-green-200 text-green-700"
                            : "bg-red-50 border border-red-200 text-red-700"
                          }`}
                      >
                        {resendMessage}
                      </div>
                    )}

                    <Link
                      href="/dnc/login"
                      className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-semibold rounded-xl text-white bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                    >
                      Go to Login
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSignup} className="space-y-4 sm:space-y-6">
                  {/* Name Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 mb-2">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                          ref={firstNameInputRef}
                          id="firstName"
                          name="firstName"
                          type="text"
                          value={formData.firstName}
                          onChange={(e) => updateField("firstName", e.target.value)}
                          className={`block w-full pl-10 pr-3 py-3 border rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent transition-all duration-200 hover:border-slate-400 ${fieldErrors.firstName
                              ? "border-red-300 bg-red-50"
                              : "border-slate-300"
                            }`}
                          placeholder="John"
                        />
                      </div>
                      {fieldErrors.firstName && (
                        <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {fieldErrors.firstName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 mb-2">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                          ref={lastNameInputRef}
                          id="lastName"
                          name="lastName"
                          type="text"
                          value={formData.lastName}
                          onChange={(e) => updateField("lastName", e.target.value)}
                          className={`block w-full pl-10 pr-3 py-3 border rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent transition-all duration-200 hover:border-slate-400 ${fieldErrors.lastName
                              ? "border-red-300 bg-red-50"
                              : "border-slate-300"
                            }`}
                          placeholder="Doe"
                        />
                      </div>
                      {fieldErrors.lastName && (
                        <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {fieldErrors.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        ref={emailInputRef}
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        className={`block w-full pl-10 pr-10 py-3 border rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent transition-all duration-200 hover:border-slate-400 ${fieldErrors.email || domainValidationError
                            ? "border-red-300 bg-red-50"
                            : "border-slate-300"
                          }`}
                        placeholder="john@example.com"
                      />
                      {domainValidationLoading && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent"></div>
                        </div>
                      )}
                    </div>
                    {fieldErrors.email && (
                      <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {fieldErrors.email}
                      </p>
                    )}
                    {domainValidationError && !fieldErrors.email && (
                      <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {domainValidationError}
                      </p>
                    )}
                  </div>

                  {/* Phone Field */}
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        ref={phoneInputRef}
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        className={`block w-full pl-10 pr-3 py-3 border rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent transition-all duration-200 hover:border-slate-400 ${fieldErrors.phone
                            ? "border-red-300 bg-red-50"
                            : "border-slate-300"
                          }`}
                        placeholder="123-456-7890"
                        maxLength={12}
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p className="text-red-600 text-xs mt-1.5 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                      <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 text-red-400" />
                        <p className="ml-3 text-sm text-red-700">{error}</p>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1F56A3] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
                  >
                    {loading ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </button>

                  {/* Sign In Link */}
                  <div className="text-center pt-4 border-t border-slate-200">
                    <span className="text-sm text-slate-600">
                      Already have an account?{" "}
                    </span>
                    <Link
                      href="/dnc/login"
                      className="text-sm font-medium text-[#1F56A3] hover:text-[#1F56A3]/80 transition-colors"
                    >
                      Sign in
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* 3-Step Process */}
          <div className="hidden lg:block lg:pl-12">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-6">
                <div className="w-2 h-2 bg-[#FFC20E] rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-white">
                  GET STARTED
                </span>
              </div>
              <h2 className="text-4xl font-bold text-white mb-4">
                Get Started in 3 Simple Steps
              </h2>
              <p className="text-lg text-white/80">
                Complete compliance management made easy
              </p>
            </div>

            <div className="space-y-6">
              {steps.map((step, index) => (
                <div key={index} className="flex items-start space-x-4 group">
                  <div className="flex-shrink-0">
                    <div className={`flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${step.color} text-white font-bold text-lg shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}>
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center mb-2">
                      <step.icon className="h-6 w-6 text-[#FFC20E] mr-3" />
                      <h3 className="text-xl font-semibold text-white">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-white/70 leading-relaxed">{step.description}</p>
                  </div>
                  {/* {index < steps.length - 1 && (
                    <div className="flex-shrink-0 hidden lg:block">
                      <ArrowRight className="h-6 w-6 text-white/40" />
                    </div>
                  )} */}
                </div>
              ))}
            </div>

            {/* Agent Operations */}
            <div className="mt-12 pt-8 border-t border-white/20">
              <div className="flex items-center justify-center space-x-8">
                <div className="flex items-center text-white/80">
                  <Users className="h-5 w-5 text-blue-400 mr-2" />
                  <span className="text-sm font-medium">Add to IDNC</span>
                </div>
                <div className="flex items-center text-white/80">
                  <Search className="h-5 w-5 text-green-400 mr-2" />
                  <span className="text-sm font-medium">Verify to Fed And IDNC</span>
                </div>
                <div className="flex items-center text-white/80">
                  <Shield className="h-5 w-5 text-purple-400 mr-2" />
                  <span className="text-sm font-medium">My Entries</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-white/10 backdrop-blur-sm border-t border-white/20 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-white/80">
            © {new Date().getFullYear()} WestUSA IDNC. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
