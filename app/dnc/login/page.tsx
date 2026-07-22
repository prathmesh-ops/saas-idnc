"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Shield,
  Search,
  Users,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Refs for auto-focus on validation errors
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Redirect authenticated users away from login page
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

  // Defer prefetching to not block initial render
  useEffect(() => {
    const prefetchTimeout = setTimeout(() => {
      // Prefetch only the most likely routes after initial render
      router.prefetch("/dnc/forgot-password");
      router.prefetch("/dnc/signup");
    }, 3000); // Defer by 3 seconds to allow initial paint

    return () => clearTimeout(prefetchTimeout);
  }, [router]);

  // WestUSA Brand Colors
  const primaryColor = "#1F56A3"; // Light Blue
  const secondaryColor = "#192B42"; // Dark Blue
  const accentColor = "#FFC20E"; // Gold

  const handleSubmit = async (e: React.FormEvent) => {
    debugger;
    e.preventDefault();
    setLoading(true);
    setError("");

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError("Please fill in all fields.");
      toast.error("Please fill in all fields.");

      // Auto-focus on first empty field
      if (!trimmedEmail && emailRef.current) {
        emailRef.current.focus();
      } else if (!trimmedPassword && passwordRef.current) {
        passwordRef.current.focus();
      }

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

      // Check compliance status from response
      const { user_accepted_all_terms, pending_terms_count, user } = response;

      // Mandatory password change before any other post-login flow
      if (user?.reset_password_required) {
        toast.info("Please change your temporary password to continue.");
        localStorage.setItem("compliance_popup_suppressed", "true");
        window.location.href = "/dnc/change-password";
        return;
      }

      // Store compliance status in localStorage
      localStorage.setItem('user_accepted_all_terms', user_accepted_all_terms?.toString() || 'true');
      localStorage.setItem('pending_terms_count', pending_terms_count?.toString() || '0');

      // Check if user has pending compliances
      if (user_accepted_all_terms === false && pending_terms_count > 0) {
        // Suppress compliance popup since we're redirecting to compliance page
        localStorage.setItem('compliance_popup_suppressed', 'true');

        // Redirect to compliance acceptance page
        toast.info(`You have ${pending_terms_count} pending compliance term${pending_terms_count > 1 ? 's' : ''} to accept.`);
        router.push('/dnc/agent/terms-acceptance');
        return;
      }

      // Determine redirect target based on user role
      const userRole = response.user.role_code || response.user.role_name;
      const redirectTarget =
        userRole === "organization_admin" ||
        userRole === "organization_subadmin" ||
        userRole === "admin" ||
        userRole === "Admin"
          ? "/dnc/admin/dashboard"
          : userRole === "agent" || userRole === "Agent"
          ? "/dnc/agent/dashboard"
          : "/dnc/admin/dashboard";

      // Redirect immediately without triggering AuthProvider check
      // The AuthProvider will check auth on the new page
      router.push(redirectTarget);
    } catch (err: any) {
      let errorMessage = "Login failed. Please check your credentials.";

      if (err.message) {
        if (
          err.message.toLowerCase().includes("email must be an email") ||
          err.message.toLowerCase().includes("email") ||
          err.message.toLowerCase().includes("user")
        ) {
          errorMessage = "Please enter a valid email address.";
        } else if (
          err.message.toLowerCase().includes("password") ||
          err.message.toLowerCase().includes("incorrect") ||
          err.message.toLowerCase().includes("invalid credentials")
        ) {
          errorMessage = "Invalid email or password.";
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

  const steps = [
    {
      icon: Users,
      title: "Create Account",
      description: "Sign up with your organization email and complete TCPA acknowledgment",
      color: "from-[#1F56A3] to-[#192B42]",
      borderColor: "border-[#1F56A3]/20",
    },
    {
      icon: Shield,
      title: "Manage IDNC Lists",
      description: "Add phone numbers to your Internal IDNC registry individually or in bulk",
      color: "from-[#FFC20E] to-[#1F56A3]",
      borderColor: "border-[#FFC20E]/20",
    },
    {
      icon: Search,
      title: "Verify & Monitor",
      description: "Search and verify phone numbers against IDNC and National DNC databases",
      color: "from-[#BA2C2C] to-[#1F56A3]",
      borderColor: "border-[#BA2C2C]/20",
    },
  ];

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
                alt="IDNC Logo"
                width={170}
                height={90}
                className="h-28 w-auto"
              />
            </div>
            {/* <nav className="flex items-center space-x-4">
              <button
                onClick={() => router.push("/dnc/signup")}
                className="px-4 py-2 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 text-white text-sm font-medium rounded-lg transition-all duration-200"
              >
                Sign Up
              </button>
            </nav> */}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Login Form */}
          <div className="max-w-md mx-auto w-full">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6 sm:p-8">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  Sign In
                </h1>
                <p className="text-sm text-slate-600">
                  Access your IDNC compliance dashboard
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      ref={emailRef}
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent transition-all duration-200 hover:border-slate-400"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      ref={passwordRef}
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-10 pr-10 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent transition-all duration-200 hover:border-slate-400"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                      ) : (
                        <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                      )}
                    </button>
                  </div>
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

                {/* Forgot Password */}
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => router.push("/dnc/forgot-password")}
                    className="text-sm text-[#1F56A3] hover:text-[#1F56A3]/80 font-medium transition-colors"
                  >
                    Forgot your password?
                  </button>
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/90 hover:to-[#192B42]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1F56A3] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>

                {/* Sign Up Link */}
                <div className="text-center pt-4 border-t border-slate-200">
                  <span className="text-sm text-slate-600">
                    Don't have an account?{" "}
                  </span>
                  <Link
                    href="/dnc/signup"
                    className="text-sm font-medium text-[#1F56A3] hover:text-[#1F56A3]/80 transition-colors"
                  >
                    Create an account
                  </Link>
                </div>
              </form>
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
