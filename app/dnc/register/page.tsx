"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useBranding } from "../BrandingContext";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Shield, CheckCircle, Users, Building2, TrendingUp, Lock, FileCheck, BarChart3 } from "lucide-react";

export default function DNCRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
  });
  const [activeCard, setActiveCard] = useState(0);
  const { branding, loading: brandingLoading } = useBranding();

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

  // WestUSA Brand Colors
  const primaryColor = branding?.primaryColor || '#1F56A3'; // Light Blue
  const secondaryColor = branding?.secondaryColor || '#192B42'; // Dark Blue
  const brandRed = '#BA2C2C';
  const brandGold = '#FFC20E';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      toast.error("Passwords do not match");
      return;
    }

    if (!acceptTerms) {
      setError("Please accept the terms and conditions");
      setLoading(false);
      toast.error("Please accept the terms and conditions");
      return;
    }

    try {
      // Import auth service dynamically to avoid SSR issues
      const { default: dncAuthService } = await import("@/services/dncAuthService");
      
      const response = await dncAuthService.register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        organizationName: formData.organizationName,
      });
      
      toast.success("Registration successful! Welcome to IDNC");
      
      // Redirect based on role
      const userRole = response.user.role_code;
      if (userRole === "organization_admin" || userRole === "admin") {
        router.push("/dnc/admin/dashboard");
      } else {
        router.push("/dnc/agent/dashboard");
      }
    } catch (err: any) {
      const errorMessage = err.message || "Registration failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Side - Register Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 md:px-16 lg:px-24 py-12">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            {branding?.logoUrl && typeof branding.logoUrl === 'string' ? (
              <Image 
                src={branding.logoUrl} 
                alt={branding.organizationName || "Logo"} 
                width={40} 
                height={40} 
                className="rounded-lg"
                unoptimized
              />
            ) : (
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                <span className="text-white font-bold text-xl">{branding?.organizationName?.charAt(0) || "I"}</span>
              </div>
            )}
            <span className="text-2xl font-bold text-gray-900">{branding?.organizationName || "IDNC"}</span>
          </div>
        </div>

        <div className="absolute top-8 right-8 hidden lg:block">
          <Link href="#" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Support</span>
          </Link>
        </div>

        <div className="max-w-md">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600 mb-8">
            Already have an account?{" "}
            <Link href="/dnc/login" className="font-semibold hover:underline" style={{ color: primaryColor }}>
              Sign in
            </Link>
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50"
                onFocus={(e) => e.target.style.borderColor = primaryColor}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name</label>
              <input
                type="text"
                name="organizationName"
                value={formData.organizationName}
                onChange={handleInputChange}
                placeholder="Your Company Name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50"
                onFocus={(e) => e.target.style.borderColor = primaryColor}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">E-mail</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="example@company.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50"
                onFocus={(e) => e.target.style.borderColor = primaryColor}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 pr-12 bg-gray-50"
                  onFocus={(e) => e.target.style.borderColor = primaryColor}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 pr-12 bg-gray-50"
                  onFocus={(e) => e.target.style.borderColor = primaryColor}
                  onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="w-4 h-4 mt-1 rounded border-gray-300"
                style={{ accentColor: primaryColor }}
              />
              <label className="text-sm text-gray-600">
                I agree to the{" "}
                <Link href="#" className="font-semibold hover:underline" style={{ color: primaryColor }}>
                  Terms of Service
                </Link>
                {" "}and{" "}
                <Link href="#" className="font-semibold hover:underline" style={{ color: primaryColor }}>
                  Privacy Policy
                </Link>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white font-semibold py-3.5 rounded-lg transition-all disabled:opacity-50 hover:opacity-90"
              style={{ backgroundColor: primaryColor }}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>

      {/* Right Side - Professional IDNC Platform Overview */}
      <div 
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-center p-16"
        style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}
      >
        <div className="absolute top-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 text-white space-y-8">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-semibold">IDNC Platform</span>
            </div>
            <h2 className="text-4xl font-bold mb-4 leading-tight">
              Scalable Compliance & Verification Platform
            </h2>
            <p className="text-white/90 text-lg">
              Ensure your agents follow Do Not Call regulations while protecting your organization from TCPA penalties.
            </p>
          </div>

          {/* Key Stakeholders */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Multi-Level Management
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Super Admin</div>
                  <div className="text-white/80 text-xs">Manage organizations, subscriptions & analytics</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Organization Admin</div>
                  <div className="text-white/80 text-xs">Control agents, DNC registry & compliance</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Agent</div>
                  <div className="text-white/80 text-xs">Verify numbers & ensure call compliance</div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Benefits */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-3">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="font-semibold mb-1">Prevent Penalties</div>
              <div className="text-white/80 text-xs">Avoid TCPA fines with automated compliance</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-3">
                <Lock className="w-5 h-5" />
              </div>
              <div className="font-semibold mb-1">Internal Registry</div>
              <div className="text-white/80 text-xs">Maintain organization-level DNC database</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="font-semibold mb-1">Real-Time Verification</div>
              <div className="text-white/80 text-xs">Instant number checks before calling</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mb-3">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="font-semibold mb-1">Activity Tracking</div>
              <div className="text-white/80 text-xs">Monitor agent performance & compliance</div>
            </div>
          </div>

          {/* Industries */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/20">
            <div className="flex items-center gap-2 mb-3">
              <FileCheck className="w-5 h-5" />
              <h3 className="font-bold">Trusted Across Industries</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Real Estate', 'Insurance', 'Finance', 'Telemarketing', 'Mortgage'].map((industry) => (
                <span key={industry} className="px-3 py-1 bg-white/20 rounded-full text-xs font-medium">
                  {industry}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
