"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useBranding } from "../BrandingContext";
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
} from "lucide-react";
const features = [
  { icon: Shield, text: "Enterprise-Grade Security" },
  { icon: TrendingUp, text: "Real-Time Analytics Dashboard" },
  { icon: Users, text: "Multi-Agent Management" },
  { icon: Zap, text: "Lightning Fast Performance" },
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
  const { branding, loading: brandingLoading } = useBranding();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  // Shuffle animation for cards
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCard((prev) => (prev + 1) % 2);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  if (brandingLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-900 text-xl">Loading...</div>
      </div>
    );
  }

  const primaryColor = branding?.primaryColor || "#065f46";
  const secondaryColor = branding?.secondaryColor || "#047857";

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

      // Store remember me preference
      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      }

      toast.success("Login successful!");

      // Small delay to ensure token is stored
      await new Promise(resolve => setTimeout(resolve, 200));

      // Redirect based on role using replace to avoid back button issues
      const userRole = response.user.role_code;
      if (userRole === "organization_admin" || userRole === "admin") {
        router.replace("/dnc/admin/dashboard");
      } else if (userRole === "agent") {
        router.replace("/dnc/verify");
      } else {
        router.replace("/dnc/admin/dashboard");
      }
    } catch (err: any) {
      let errorMessage = "Login failed. Please check your credentials.";
      
      // Handle specific error messages
      if (err.message) {
        // Check for email validation errors from backend
        if (err.message.toLowerCase().includes("email must be an email") || 
            err.message.toLowerCase().includes("email") || 
            err.message.toLowerCase().includes("user")) {
          errorMessage = "Please enter a valid email address.";
          emailInputRef.current?.focus();
        } else if (err.message.toLowerCase().includes("password") || 
                   err.message.toLowerCase().includes("incorrect") || 
                   err.message.toLowerCase().includes("invalid credentials")) {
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
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center py-8 px-4 sm:px-6 lg:px-8 min-h-screen lg:min-h-0">
        <div className="mb-8 sm:mb-12 text-center">
          <div onClick={()=>router.push("/dnc")} className="flex items-center gap-3 mb-2 justify-center ">
            {branding?.logoUrl && typeof branding.logoUrl === "string" ? (
              <Image
                src={branding.logoUrl}
                alt={branding.organizationName || "Logo"}
                width={40}
                height={40}
                className="rounded-lg w-fit h-auto cursor-pointer"
                unoptimized
              />
            ) : (
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: primaryColor }}
              >
                <span className="text-white font-bold text-xl">
                  {branding?.organizationName?.charAt(0) || "S"}
                </span>
              </div>
            )}
            {/* <span className="text-2xl font-bold text-gray-900">
              {branding?.organizationName || "Solara"}
            </span> */}
          </div>
        </div>

        <div className="absolute top-8 right-8 hidden lg:block ">
          <Link
            href="#"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>Support</span>
          </Link>
        </div>

        <div className="w-full max-w-lg md:max-w-md mx-auto px-4 sm:px-0">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 sm:mb-10">Sign in</h1>
          {/* <p className="text-gray-600 mb-8">
            Don't have an account?{" "}
            <Link
              href="/dnc/register"
              className="font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              Sign up
            </Link>
          </p> */}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                ref={emailInputRef}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50"
                onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  ref={passwordInputRef}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 pr-12 bg-gray-50"
                  onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Link
                href="/dnc/forgot-password"
                className="text-sm hover:underline"
                style={{ color: primaryColor }}
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white font-semibold py-3.5 rounded-lg transition-all disabled:opacity-50 hover:opacity-90"
              style={{ backgroundColor: primaryColor }}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>

      {/* Right Side - Simplified with Image and Caption */}
       <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 lg:block">
              {/* Subtle Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{
                  backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)',
                  backgroundSize: '50px 50px'
                }} />
              </div>
      
              {/* Content */}
              <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
                {/* Logo */}
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
                    <Shield className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-semibold tracking-tight">DNC Shield</span>
                </div>
      
                {/* Welcome Message */}
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight transition-all duration-500 text-white">
                      Secure Access Portal
                    </h1>
                    <div className="h-0.5 w-16 bg-white/30" />
                  </div>
      
                  {/* Features */}
                  <div className="space-y-3">
                    {features.map((feature, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 opacity-0 animate-fade-in"
                        style={{ animationDelay: `${idx * 150}ms`, animationFillMode: "forwards" }}
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 backdrop-blur-sm">
                          <feature.icon className="h-5 w-5" />
                        </div>
                        <span className="text-sm font-medium text-white/90">{feature.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
      
                {/* Footer Info */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-white/70">Trusted by organizations worldwide</p>
                  <div className="flex gap-3">
                    <div className="rounded-md bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                      <p className="text-xs font-medium">99.9% Uptime</p>
                    </div>
                    <div className="rounded-md bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                      <p className="text-xs font-medium">ISO 27001 Certified</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
    </div>
  );
}
