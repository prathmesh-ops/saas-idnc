"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Image from "next/image";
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
    description: "Create your secure account using your organization email address and complete the required TCPA acknowledgment.",
    color: "from-[#1F56A3] to-[#192B42]",
    borderColor: "border-[#1F56A3]/20",
  },
  {
    icon: Globe,
    title: "Add Numbers to IDNC",
    description: "Register phone numbers individually or in bulk to your Internal DNC list, ensuring compliance.",
    color: "from-[#FFC20E] to-[#1F56A3]",
    borderColor: "border-[#FFC20E]/20",
  },
  {
    icon: Shield,
    title: "Verify & Monitor",
    description: "Search any phone number instantly to verify registration status across both IDNC and National DNC databases.",
    color: "from-[#BA2C2C] to-[#1F56A3]",
    borderColor: "border-[#BA2C2C]/20",
  },
];

interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export default function DNCSignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [domainValidationLoading, setDomainValidationLoading] = useState(false);
  const [domainValidationError, setDomainValidationError] = useState("");

  // Ref for email input auto-focus
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<SignupFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

 const primaryColor = "#1F56A3"; 
  const secondaryColor = "#047857";

  // Shuffle animation for cards
  useEffect(() => {
    const timer = setInterval(() => {
      // Animation logic if needed
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Auto-focus email input on mount
  useEffect(() => {
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);

  // Domain validation function
  const validateEmailDomain = async (email: string): Promise<boolean> => {
    if (!email || !email.includes("@")) return true; // Skip validation if email is incomplete
    
    const domain = email.split("@")[1].toLowerCase();
    if (!domain) return true;
    
    setDomainValidationLoading(true);
    setDomainValidationError("");
    
    try {
      const { default: whitelistDomainService } = await import("@/services/whitelistDomainService");
      // Use organization ID 41 as default (from existing signup code)
      const domains = await whitelistDomainService.getAll(41, "active");
      
      const isDomainWhitelisted = domains.some(whitelistDomain => 
        whitelistDomain.domain.toLowerCase() === domain
      );
      
      if (!isDomainWhitelisted) {
        setDomainValidationError(`Domain '${domain}' is not allowed for registration`);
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
      console.error("Domain validation error:", error);
      // Don't block signup if whitelist service fails, but log the error
      return true;
    } finally {
      setDomainValidationLoading(false);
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
        filteredValue = value.replace(/\D/g, "");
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

  const handleSignup = async () => {
    // Validate all fields
    const errors: Record<string, string> = {};

    if (!formData.firstName.trim()) errors.firstName = "First name is required";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.phone.trim()) errors.phone = "Phone is required";

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Validate domain whitelist
    if (formData.email && emailRegex.test(formData.email)) {
      const isDomainValid = await validateEmailDomain(formData.email);
      if (!isDomainValid) {
        errors.email = domainValidationError || "Email domain is not allowed for registration";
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

      // Create signup request
      const signupResponse = await dncAuthService.register({
        agentName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        organizationId: 41, // Will be updated from API response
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
    <div className="min-h-screen bg-gradient-to-br from-slate-600 via-indigo-800 to-emerald-800 relative overflow-hidden">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-600/90 via-indigo-950/80 to-emerald-900/70"></div>
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-white/10 to-green-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-r from-emerald-300/20 to-slate-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: "8s" }}></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-r from-blue-300/20 to-green-300/20 rounded-full blur-2xl animate-spin" style={{ animationDuration: "20s" }}></div>
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 opacity-30">
          <div className="h-full w-full">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
                backgroundSize: "50px 50px",
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content - Well-Structured Layout */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-6xl">
          {/* Header Section */}
          <div className="justify-center flex items-center bg-white rounded-full mb-12">
            <div className="inline-flex items-center justify-center py-3">
              <div className="relative">
                {/* <div className="absolute inset-0 animate-ping rounded-full bg-white/30 opacity-75"></div> */}
                <div className="relative flex h-16 w-auto items-center justify-start rounded-2xl p-3">
                  <Image
                    src="/logo.png"
                    alt="DNC Logo"
                    width={140}
                    height={45}
                    className="w-auto h-auto"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid - Well Balanced */}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Signup Form Section - Front Face */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8">
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-white mb-2">Create Your Account</h2>
                </div>

                {/* Success Message */}
                {signupSuccess ? (
                  <div className="rounded-2xl bg-green-500/20 backdrop-blur-sm p-8 text-center border border-green-400/30">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/30">
                      <CheckCircle className="h-6 w-6 text-green-300" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-white">
                      Account Created Successfully!
                    </h3>
                    <p className="mb-6 text-sm text-white/80">
                      We've sent a confirmation email to{" "}
                      <strong className="text-white">{formData.email}</strong>. Please check your inbox and
                      click the verification link to activate your account.
                    </p>
                    <div className="space-y-4">
                      <p className="text-sm text-white/70">
                        Didn't receive the email? Check your spam folder or
                        <button className="text-green-300 hover:text-green-200 font-medium ml-1">
                          click here to resend
                        </button>
                        .
                      </p>
                      <Link
                        href="/dnc/login"
                        className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-lg"
                      >
                        Go to Login
                      </Link>
                    </div>
                  </div>
                  ) : (
                  /* Signup Form */
                  <form onSubmit={handleSignup} className="space-y-5">
                    {/* Name Fields */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-white/90 mb-2">
                          First Name
                        </label>
                        <div className="relative">
                          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <User className="h-4 w-4 text-white/60" />
                          </div>
                          <input
                            id="firstName"
                            name="firstName"
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => updateField("firstName", e.target.value)}
                            className={`block h-12 w-full appearance-none rounded-xl border pl-9 pr-3 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20 bg-white/10 backdrop-blur-sm text-sm ${
                              fieldErrors.firstName
                                ? "border-red-400/50 bg-red-500/10"
                                : "border-white/30"
                            }`}
                            placeholder="John"
                          />
                        </div>
                        {fieldErrors.firstName && (
                          <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {fieldErrors.firstName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-white/90 mb-2">
                          Last Name
                        </label>
                        <div className="relative">
                          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <User className="h-4 w-4 text-white/60" />
                          </div>
                          <input
                            id="lastName"
                            name="lastName"
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => updateField("lastName", e.target.value)}
                            className={`block h-12 w-full appearance-none rounded-xl border pl-9 pr-3 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20 bg-white/10 backdrop-blur-sm text-sm ${
                              fieldErrors.lastName
                                ? "border-red-400/50 bg-red-500/10"
                                : "border-white/30"
                            }`}
                            placeholder="Doe"
                          />
                        </div>
                        {fieldErrors.lastName && (
                          <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {fieldErrors.lastName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Email Field */}
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-white/90 mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <Mail className="h-4 w-4 text-white/60" />
                        </div>
                        <input
                          ref={emailInputRef}
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          className={`block h-12 w-full appearance-none rounded-xl border pl-9 pr-9 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20 bg-white/10 backdrop-blur-sm text-sm ${
                            fieldErrors.email || domainValidationError
                              ? "border-red-400/50 bg-red-500/10"
                              : "border-white/30"
                          }`}
                          placeholder="john@example.com"
                        />
                        {domainValidationLoading && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-transparent"></div>
                          </div>
                        )}
                      </div>
                      {fieldErrors.email && (
                        <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {fieldErrors.email}
                        </p>
                      )}
                      {domainValidationError && !fieldErrors.email && (
                        <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {domainValidationError}
                        </p>
                      )}
                    </div>

                    {/* Phone Field */}
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-white/90 mb-2">
                        Phone Number
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <Phone className="h-4 w-4 text-white/60" />
                        </div>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => updateField("phone", e.target.value)}
                          className={`block h-12 w-full appearance-none rounded-xl border pl-9 pr-3 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20 bg-white/10 backdrop-blur-sm text-sm ${
                            fieldErrors.phone
                              ? "border-red-400/50 bg-red-500/10"
                              : "border-white/30"
                          }`}
                          placeholder="+1234567890"
                        />
                      </div>
                      {fieldErrors.phone && (
                        <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>

                    {/* Password Field */}
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <Lock className="h-4 w-4 text-white/60" />
                        </div>
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) => updateField("password", e.target.value)}
                          className={`block h-12 w-full appearance-none rounded-xl border pl-9 pr-9 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20 bg-white/10 backdrop-blur-sm text-sm ${
                            fieldErrors.password
                              ? "border-red-400/50 bg-red-500/10"
                              : "border-white/30"
                          }`}
                          placeholder="Create a strong password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-white/60 hover:text-white/80"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password Field */}
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/90 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <Lock className="h-4 w-4 text-white/60" />
                        </div>
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={formData.confirmPassword}
                          onChange={(e) => updateField("confirmPassword", e.target.value)}
                          className={`block h-12 w-full appearance-none rounded-xl border pl-9 pr-9 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20 bg-white/10 backdrop-blur-sm text-sm ${
                            fieldErrors.confirmPassword
                              ? "border-red-400/50 bg-red-500/10"
                              : "border-white/30"
                          }`}
                          placeholder="Confirm your password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-white/60 hover:text-white/80"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {fieldErrors.confirmPassword && (
                        <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="rounded-xl border border-red-400/30 bg-red-500/20 backdrop-blur-sm p-4">
                        <div className="flex items-center">
                          <AlertCircle className="h-5 w-5 text-red-300" />
                          <p className="ml-3 text-sm text-white">{error}</p>
                        </div>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="relative flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-white to-white/90 px-4 font-semibold text-slate-600 shadow-lg transition-all duration-200 hover:from-white/95 hover:to-white/85 focus:outline-none focus:ring-2 focus:ring-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? (
                          <div className="flex items-center">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent"></div>
                            <span className="ml-2">Creating Account...</span>
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <span>Create Account</span>
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </div>
                        )}
                      </button>
                    </div>

                    {/* Sign In Link */}
                    <div className="text-center">
                      <span className="text-sm text-white/70">
                        Already have an account?{' '}
                      </span>
                      <Link
                        href="/dnc/login"
                        className="text-sm font-medium text-white hover:text-white/80"
                      >
                        Sign in
                      </Link>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Content Section - Well Structured */}
            <div className="space-y-8">
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-white text-left">
                Understanding DNC Compliance
                <span className="block text-xl font-light text-white/80 mt-2">
                  Protect Your Business & Respect Consumer Privacy
                </span>
              </h1>
              {/* Key Compliance Topics */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white">Key Compliance Topics</h3>
                <div className="grid gap-4">
                  {[
                    {
                      icon: Shield,
                      title: "TCPA Regulations",
                      description: "Understanding Telephone Consumer Protection Act requirements and penalties for non-compliance",
                      color: "from-green-500 to-emerald-600"
                    },
                    {
                      icon: FileCheck,
                      title: "National DNC Registry",
                      description: "How to properly maintain and scrub against the federal Do Not Call list",
                      color: "from-blue-500 to-cyan-600"
                    },
                    {
                      icon: Users,
                      title: "State-Specific Rules",
                      description: "Navigating varying state regulations and their impact on calling practices",
                      color: "from-green-500 to-emerald-600"
                    },
                    {
                      icon: BarChart3,
                      title: "Compliance Metrics",
                      description: "Tracking and measuring compliance effectiveness and risk management",
                      color: "from-orange-500 to-red-600"
                    }
                  ].map((topic, idx) => (
                    <div
                      key={idx}
                      className="flex gap-4 p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-300"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${topic.color} shadow-lg flex-shrink-0`}>
                        <topic.icon className="h-6 w-6 text-white" strokeWidth={2} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white mb-1">{topic.title}</h4>
                        <p className="text-sm text-white/80">{topic.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-12">
            <p className="text-xs text-white/60">
              © 2024 WestUSA IDNC. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
