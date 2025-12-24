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

export default function DNCLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeCard, setActiveCard] = useState(0);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  // Shuffle animation for cards
  useEffect(() => {
    setActiveCard((prev) => (prev + 1) % 2);
  }, []);

  // WestUSA Brand Colors
  const primaryColor = "#1F56A3"; // Light Blue
  const secondaryColor = "#192B42"; // Dark Blue
  const brandRed = "#BA2C2C";
  const brandGold = "#FFC20E";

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
      if (typeof window !== 'undefined' && (window as any).triggerAuthCheck) {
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
            {/* Login Form Section - Front Face */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8">
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-white mb-2">Access Compliance Resources</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Input */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-white/90 mb-2">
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
                        onChange={(e) => setEmail(e.target.value)}
                        className="block h-12 w-full appearance-none rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm pl-10 pr-3 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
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
                        className="block h-12 w-full appearance-none rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm pl-10 pr-12 text-white placeholder-white/50 transition-all duration-200 focus:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 hover:bg-white/20"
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
                      <div onClick={()=>router.push("/dnc/forgot-password")} className="font-medium text-white/90 hover:text-white cursor-pointer">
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
                      className="relative flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-white to-white/90 px-4 font-semibold text-slate-600 shadow-lg transition-all duration-200 hover:from-white/95 hover:to-white/85 focus:outline-none focus:ring-2 focus:ring-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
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
                      Don't have an account?{' '}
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
