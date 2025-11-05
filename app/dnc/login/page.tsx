"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useBranding } from "../BrandingContext";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, CreditCard, TrendingUp, Zap } from "lucide-react";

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

  const primaryColor = branding?.primaryColor || '#065f46';
  const secondaryColor = branding?.secondaryColor || '#047857';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      let userRole = "agent";
      if (email.toLowerCase().includes("admin")) {
        userRole = "admin";
      }
      sessionStorage.setItem("auth_token", "mock_token_" + Date.now());
      sessionStorage.setItem("user_role", userRole);
      sessionStorage.setItem("user_email", email);
      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      }
      toast.success("Login successful");
      if (userRole === "admin") {
        router.push("/dnc/admin/dashboard");
      } else {
        router.push("/dnc/agent/dashboard");
      }
    } catch (err) {
      const errorMessage = "Login failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Side - Login Form */}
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
                <span className="text-white font-bold text-xl">{branding?.organizationName?.charAt(0) || "S"}</span>
              </div>
            )}
            <span className="text-2xl font-bold text-gray-900">{branding?.organizationName || "Solara"}</span>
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Sign in</h1>
          <p className="text-gray-600 mb-8">
            Don't have an account?{" "}
            <Link href="/dnc/register" className="font-semibold hover:underline" style={{ color: primaryColor }}>
              Create now
            </Link>
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900"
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 pr-12"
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

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                  style={{ accentColor: primaryColor }}
                />
                <span className="text-sm text-gray-600">Remember me</span>
              </label>
              <Link href="#" className="text-sm hover:underline" style={{ color: primaryColor }}>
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

      {/* Right Side - Animated Feature Cards */}
      <div 
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-start pt-8 justify-center p-12"
        style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}
      >
        <div className="absolute top-20 right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>

        <div className="relative w-full max-w-lg">
          <div 
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              activeCard === 0 ? 'translate-x-0 opacity-100 z-10' : '-translate-x-full opacity-0 z-0'
            }`}
          >
            <div className="bg-white rounded-2xl p-8 shadow-2xl">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Reach financial goals faster</h2>
              <p className="text-gray-600 mb-6">Use your Venus card around the world with no hidden fees. Hold, transfer and spend money.</p>
              <div className="relative mb-6">
                <div 
                  className="w-full h-48 rounded-xl p-6 text-white relative overflow-hidden transform rotate-3 hover:rotate-0 transition-transform"
                  style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}
                >
                  <div className="flex justify-between items-start mb-8">
                    <CreditCard className="w-10 h-10" />
                    <div className="text-right">
                      <div className="text-xs opacity-75 mb-1">Balance</div>
                      <div className="text-2xl font-bold">$350.40</div>
                    </div>
                  </div>
                  <div className="absolute bottom-6 left-6">
                    <div className="text-sm opacity-75 mb-1">Card Number</div>
                    <div className="text-lg font-mono">2132 **** **** ****</div>
                  </div>
                  <div className="absolute bottom-6 right-6">
                    <div className="text-xs opacity-75">Earnings</div>
                    <div className="text-lg font-semibold">$350.40</div>
                  </div>
                </div>
              </div>
              <button className="w-full py-3 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity" style={{ backgroundColor: primaryColor }}>
                Learn more
              </button>
            </div>
          </div>

          <div 
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              activeCard === 1 ? 'translate-x-0 opacity-100 z-10' : 'translate-x-full opacity-0 z-0'
            }`}
          >
            <div className="bg-white rounded-2xl p-8 shadow-2xl">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Introducing new features</h2>
              <p className="text-gray-600 mb-8">Analyzing previous trends ensures that businesses always make the right decision.</p>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-4 text-center">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2" style={{ color: primaryColor }} />
                  <div className="text-xs text-gray-600">Analytics</div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 text-center">
                  <Zap className="w-8 h-8 mx-auto mb-2" style={{ color: secondaryColor }} />
                  <div className="text-xs text-gray-600">Fast</div>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 text-center">
                  <CreditCard className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                  <div className="text-xs text-gray-600">Secure</div>
                </div>
              </div>
              <div className="flex justify-center gap-2">
                <button onClick={() => setActiveCard(0)} className={`w-2 h-2 rounded-full transition-all ${activeCard === 0 ? 'w-8' : 'bg-gray-300'}`} style={{ backgroundColor: activeCard === 0 ? primaryColor : undefined }} />
                <button onClick={() => setActiveCard(1)} className={`w-2 h-2 rounded-full transition-all ${activeCard === 1 ? 'w-8' : 'bg-gray-300'}`} style={{ backgroundColor: activeCard === 1 ? primaryColor : undefined }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
