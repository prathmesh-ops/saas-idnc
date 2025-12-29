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
  FileCheck,
  BarChart3,
  Zap,
  FileText,
  Search,
  Globe,
  Check,
  ArrowRight,
  Mail,
  AlertCircle,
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

export default function DNCLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeCard, setActiveCard] = useState(0);
  const [headerState, setHeaderState] = useState<'initial' | 'scrolling'>('initial');
  const [domainValidationLoading, setDomainValidationLoading] = useState(false);
  const [domainValidationError, setDomainValidationError] = useState("");
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Shuffle animation for cards
  useEffect(() => {
    setActiveCard((prev) => (prev + 1) % 2);
  }, []);

  // Header detection with two states
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let isScrolling = false;
    let scrollTimeout: NodeJS.Timeout;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Clear existing timeout
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      
      if (!isScrolling && currentScrollY !== lastScrollY) {
        // User started scrolling
        isScrolling = true;
        if (currentScrollY > 0) {
          setHeaderState('scrolling');
        }
      }
      
      // Set timeout to detect when scrolling stops
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
        if (currentScrollY === 0) {
          setHeaderState('initial');
        } else {
          setHeaderState('scrolling');
        }
      }, 150);
      
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial state
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
    };
  }, []);

  // WestUSA Brand Colors
  const primaryColor = "#1F56A3"; // Light Blue
  const secondaryColor = "#192B42"; // Dark Blue
  const brandRed = "#BA2C2C";
  const brandGold = "#FFC20E";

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
          result.error || "Email domain is not allowed for login"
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
      console.error("Domain validation error:", error);
      // Don't block login if validation service fails
      return true;
    } finally {
      setDomainValidationLoading(false);
    }
  };

  // Email change handler with domain validation
  const handleEmailChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setEmail(value);
    setError(""); // Clear general error
    setDomainValidationError(""); // Clear domain validation error

    // Validate domain when email includes @
    if (value.includes("@")) {
      await validateEmailDomain(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Trim whitespace from inputs
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // Client-side validation with auto-focus
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      toast.error("Please enter your email address.");
      emailInputRef.current?.focus();
      setLoading(false);
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      toast.error("Please enter a valid email address.");
      emailInputRef.current?.focus();
      setLoading(false);
      return;
    }

    // Domain validation
    if (emailRegex.test(trimmedEmail)) {
      const isDomainValid = await validateEmailDomain(trimmedEmail);
      if (!isDomainValid) {
        setError(
          domainValidationError || "Email domain is not allowed for login"
        );
        toast.error(
          domainValidationError || "Email domain is not allowed for login"
        );
        emailInputRef.current?.focus();
        setLoading(false);
        return;
      }
    }

    // Password validation - must not be empty or only spaces
    if (!trimmedPassword || trimmedPassword.length === 0) {
      setError("Please enter your password.");
      toast.error("Please enter your password.");
      passwordInputRef.current?.focus();
      setLoading(false);
      return;
    }

    // Password must have actual characters (not just spaces)
    if (password !== trimmedPassword) {
      setError("Password cannot contain leading or trailing spaces.");
      toast.error("Password cannot contain leading or trailing spaces.");
      passwordInputRef.current?.focus();
      setLoading(false);
      return;
    }

    try {
      // Import auth service dynamically to avoid SSR issues
      const { default: dncAuthService } = await import(
        "@/services/dncAuthService"
      );

      const response = await dncAuthService.login({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      toast.success("Login successful!");

      // Trigger AuthProvider to re-check authentication state
      if (typeof window !== "undefined" && (window as any).triggerAuthCheck) {
        (window as any).triggerAuthCheck();
      }

      // Small delay to let AuthProvider update state, then redirect
      const userRole = response.user.role_code || response.user.role_name;
      if (
        userRole === "organization_admin" ||
        userRole === "admin" ||
        userRole === "Admin"
      ) {
        router.push("/dnc/admin/dashboard");
      } else if (userRole === "agent" || userRole === "Agent") {
        router.push("/dnc/agent/dashboard");
      } else {
        router.push("/dnc/admin/dashboard");
      }
    } catch (err: any) {
      let errorMessage = "Login failed. Please check your credentials.";

      // Handle specific error messages
      if (err.message) {
        // Check for email validation errors from backend
        if (
          err.message.toLowerCase().includes("email must be an email") ||
          err.message.toLowerCase().includes("email") ||
          err.message.toLowerCase().includes("user")
        ) {
          errorMessage = "Please enter a valid email address.";
          emailInputRef.current?.focus();
        } else if (
          err.message.toLowerCase().includes("password") ||
          err.message.toLowerCase().includes("incorrect") ||
          err.message.toLowerCase().includes("invalid credentials")
        ) {
          errorMessage = "Invalid email or password.";
          passwordInputRef.current?.focus();
        } else {
          errorMessage = err.message;
        }
      }

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1F56A3] via-[#192B42] to-[#0F172A] relative">
      {/* Sticky Logo Header */}
      <div 
        ref={headerRef}
        className={`sticky top-0 z-50 justify-center flex items-center pt-4 relative backdrop-blur-sm transition-all duration-300 ${
          headerState === 'initial' 
            ? 'bg-gradient-to-b from-white/30 to-transparent'
            : 'bg-gradient-to-b from-white/50 to-white/30'
        }`}
      >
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

      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#1F56A3]/90 via-[#192B42]/80 to-[#0F172A]/70"></div>
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-[#FFC20E]/20 to-[#1F56A3]/30 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-r from-[#BA2C2C]/20 to-[#1F56A3]/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDuration: "8s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-r from-[#1F56A3]/20 to-[#FFC20E]/20 rounded-full blur-2xl animate-spin"
          style={{ animationDuration: "20s" }}
        ></div>
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 opacity-30">
          <div className="h-full w-full">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
                backgroundSize: "50px 50px",
              }}
            />
          </div>
        </div>
      </div>
      
      {/* Main Content - Well-Structured Layout */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8 pt-10 overflow-y-auto">
          <div className="w-full max-w-6xl">
            {/* Header Section */}

            <div className="flex justify-center items-center mb-6">
              <h1 className="text-5xl font-bold leading-tight tracking-tight text-white text-center">
                DNC Registry
                <span className="block text-xl font-light text-white/80 mt-2">
                  Protect Your Business & Respect Consumer Privacy
                </span>
              </h1>
            </div>

            {/* Main Content Grid - Well Balanced */}
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Login Form Section - Front Face */}
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 hover:bg-white/15 transition-all duration-500 hover:shadow-[0_20px_50px_-10px_rgba(31,86,163,0.3)]">
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                      Access Compliance Resources
                    </h2>
                    <div className="h-1 w-20 bg-gradient-to-r from-[#FFC20E] to-[#1F56A3] rounded-full mx-auto"></div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email Input */}
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-white/90 mb-2"
                      >
                        Email address
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <Mail className="h-5 w-5 text-white/60" />
                        </div>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={handleEmailChange}
                          className={`block h-12 w-full appearance-none rounded-xl border pl-10 pr-9 text-white placeholder-white/60 transition-all duration-300 focus:border-[#FFC20E]/50 focus:outline-none focus:ring-2 focus:ring-[#FFC20E]/20 hover:bg-white/20 hover:border-white/40 bg-white/15 backdrop-blur-sm text-sm ${
                            error || domainValidationError
                              ? "border-red-400/50 bg-red-500/10"
                              : "border-white/30"
                          }`}
                          placeholder="Enter your email"
                        />
                        {domainValidationLoading && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-transparent"></div>
                          </div>
                        )}
                      </div>
                      {domainValidationError && (
                        <p className="text-red-300 text-xs mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {domainValidationError}
                        </p>
                      )}
                    </div>

                    {/* Password Input */}
                    <div>
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium text-white/90 mb-2"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                          <Lock className="h-5 w-5 text-white/60" />
                        </div>
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="block h-12 w-full appearance-none rounded-xl border border-white/30 bg-white/15 backdrop-blur-sm pl-10 pr-12 text-white placeholder-white/60 transition-all duration-300 focus:border-[#FFC20E]/50 focus:outline-none focus:ring-2 focus:ring-[#FFC20E]/20 hover:bg-white/20 hover:border-white/40"
                          placeholder="Enter your password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-white/60 hover:text-white/80"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-end">
                      <div className="text-sm">
                        <div
                          onClick={() => router.push("/dnc/forgot-password")}
                          className="font-medium text-white/90 hover:text-white cursor-pointer"
                        >
                          Forgot password?
                        </div>
                      </div>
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

                    {/* Sign In Button */}
                    <div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="relative flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#FFC20E] to-[#1F56A3] px-4 font-semibold text-white shadow-lg transition-all duration-300 hover:from-[#FFC20E]/90 hover:to-[#1F56A3]/90 hover:shadow-[0_10px_25px_-5px_rgba(31,86,163,0.4)] focus:outline-none focus:ring-2 focus:ring-[#FFC20E]/50 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                      >
                        {loading ? (
                          <div className="flex items-center">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-transparent"></div>
                            <span className="ml-2">Signing in...</span>
                          </div>
                        ) : (
                          <span>Sign In</span>
                        )}
                      </button>
                    </div>

                    {/* Sign Up Link */}
                    <div className="text-center">
                      <span className="text-sm text-white/70">
                        Don't have an account?{" "}
                      </span>
                      <Link
                        href="/dnc/signup"
                        className="text-sm font-medium text-white hover:text-white/80"
                      >
                        Sign up
                      </Link>
                    </div>
                  </form>
                </div>
              </div>

              {/* Content Section - Well Structured */}
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-3xl font-bold text-white mb-4 bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                    Key Compliance
                  </h3>
                  <div className="h-1 w-20 bg-gradient-to-r from-[#BA2C2C] to-[#FFC20E] rounded-full mx-auto"></div>
                </div>
                <div className="grid gap-4">
                  {[
                    {
                      icon: Shield,
                      title: "TCPA Regulations",
                      description:
                        "Understanding Telephone Consumer Protection Act requirements and penalties for non-compliance",
                      color: "from-[#1F56A3] to-[#192B42]",
                    },
                    {
                      icon: FileCheck,
                      title: "National DNC Registry",
                      description:
                        "How to properly maintain and scrub against the federal Do Not Call list",
                      color: "from-[#FFC20E] to-[#1F56A3]",
                    },
                    {
                      icon: Users,
                      title: "State-Specific Rules",
                      description:
                        "Navigating varying state regulations and their impact on calling practices",
                      color: "from-[#BA2C2C] to-[#1F56A3]",
                    },
                  ].map((topic, idx) => (
                    <div
                      key={idx}
                      className="flex gap-4 p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/15 transition-all duration-300 hover:shadow-[0_10px_25px_-5px_rgba(31,86,163,0.2)] hover:scale-[1.02] hover:border-white/30"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${topic.color} shadow-lg flex-shrink-0`}
                      >
                        <topic.icon
                          className="h-6 w-6 text-white"
                          strokeWidth={2}
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white mb-1">
                          {topic.title}
                        </h4>
                        <p className="text-sm text-white/80">
                          {topic.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <section
              id="how-it-works"
              className="py-14 mt-6 md:py-20 px-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20"
            >
              <div className="max-w-6xl mx-auto">
                <div className="text-center mb-10 md:mb-16">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-900/50 to-white/30 rounded-full mb-6">
                    <div className="w-2 h-2 bg-[#1F56A3] rounded-full animate-pulse"></div>
                    <span className="text-sm font-semibold text-white">
                      GET STARTED
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 md:mb-4 text-white">
                    Simple Three-Step Process
                  </h2>
                  <p className="text-base md:text-lg text-white/60">
                    Get started in minutes with our streamlined workflow
                  </p>
                </div>

                <div className="relative">
                  {/* Curved dashed arrow connecting the three tiles */}
                  <div className="pointer-events-none absolute left-0 right-0 -top-20 h-28 md:h-32 lg:h-36 hidden sm:block overflow-visible z-0">
                    <svg
                      viewBox="0 0 1200 180"
                      className="w-full h-full"
                      preserveAspectRatio="xMidYMid meet"
                    >
                      <defs>
                        <marker
                          id="arrowHead1"
                          markerWidth="8"
                          markerHeight="8"
                          refX="6"
                          refY="4"
                          orient="auto"
                        >
                          <polygon points="0 0, 8 4, 0 8" fill="#1F56A3" />
                        </marker>
                        <marker
                          id="arrowHead2"
                          markerWidth="8"
                          markerHeight="8"
                          refX="6"
                          refY="4"
                          orient="auto"
                        >
                          <polygon points="0 0, 8 4, 0 8" fill="#1F56A3" />
                        </marker>
                      </defs>
                      {/* First arrow: Step 1 to Step 2 - curves upward then down */}
                      <path
                        d="M 230 140 Q 360 50, 490 120"
                        stroke="#1F56A3"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                        fill="none"
                        strokeLinecap="round"
                        markerEnd="url(#arrowHead1)"
                      />
                      {/* Second arrow: Step 2 to Step 3 - curves upward then down */}
                      <path
                        d="M 710 120 Q 840 50, 970 140"
                        stroke="#1F56A3"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                        fill="none"
                        strokeLinecap="round"
                        markerEnd="url(#arrowHead2)"
                      />
                    </svg>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 md:gap-12 lg:gap-16 items-start relative z-10">
                    {/* Step 1 */}
                    <div className="group flex flex-col items-center text-center transition-all duration-300">
                      <div className="mb-5 flex items-center justify-center">
                        <div className="relative rounded-3xl bg-white shadow-sm border border-[#1F56A3]/20 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-[#1F56A3]/40 group-hover:-translate-y-1">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#1F56A3] to-[#192B42] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                            <FileCheck
                              className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                        </div>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold text-shadow-lg/30 mb-2.5 text-[#1F56A3] transition-colors duration-300 group-hover:text-white">
                        Register Your Account
                      </h3>
                      <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-white/40 max-w-xs transition-colors duration-300 group-hover:text-white/70">
                        Create your secure account using your organization email
                        address and complete the required TCPA acknowledgment to
                        ensure compliance.
                      </p>
                    </div>

                    {/* Step 2 */}
                    <div className="group flex flex-col items-center text-center transition-all duration-300">
                      <div className="mb-5 flex items-center justify-center">
                        <div className="relative rounded-3xl bg-white shadow-sm border border-[#FFC20E]/20 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-[#FFC20E]/40 group-hover:-translate-y-1">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                            <Globe
                              className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                        </div>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-[#FFC20E] transition-colors duration-300 group-hover:text-white">
                        Add Numbers to IDNC
                      </h3>
                      <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-white/40 max-w-xs transition-colors duration-300 group-hover:text-white/60">
                        Register phone numbers individually or in bulk to your
                        Internal DNC list, ensuring compliance and preventing
                        unwanted communications.
                      </p>
                    </div>

                    {/* Step 3 */}
                    <div className="group flex flex-col items-center text-center transition-all duration-300">
                      <div className="mb-5 flex items-center justify-center">
                        <div className="relative rounded-3xl bg-white shadow-sm border border-[#BA2C2C]/20 px-6 py-6 flex items-center justify-center transition-all duration-300 group-hover:shadow-lg group-hover:border-[#BA2C2C]/40 group-hover:-translate-y-1">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                            <Shield
                              className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                              strokeWidth={2.5}
                            />
                          </div>
                        </div>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold mb-2.5 text-[#BA2C2C] transition-colors duration-300 group-hover:text-white">
                        Verify & Monitor
                      </h3>
                      <p className="text-[11px] sm:text-xs md:text-sm leading-relaxed text-white/40 max-w-xs transition-colors duration-300 group-hover:text-white/50">
                        Search any phone number instantly to verify registration
                        status across both IDNC and National DNC databases with
                        detailed reporting.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      {/* Footer */}
      <div className="text-center mt-12 pb-2">
        <p className="text-xs text-white/60">
          © 2024 WestUSA IDNC. All rights reserved.
        </p>
      </div>
    </div>
  );
}
