"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import ModernLoginLayout from "@/components/auth/ModernLoginLayout";
import { useBranding } from "../BrandingContext";
import Image from "next/image";

export default function DNCLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { branding, loading: brandingLoading } = useBranding();

  if (brandingLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-400 to-cyan-500 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const handleSubmit = async (email: string, password: string, rememberMe: boolean) => {
    setLoading(true);
    setError("");

    try {
      // Mock authentication
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Determine role based on email
      let userRole = "agent";
      
      if (email.toLowerCase().includes("admin")) {
        userRole = "admin";
      }

      // Store auth data
      sessionStorage.setItem("auth_token", "mock_token_" + Date.now());
      sessionStorage.setItem("user_role", userRole);
      sessionStorage.setItem("user_email", email);
      
      if (rememberMe) {
        localStorage.setItem("remember_me", "true");
      }

      toast.success("Login successful");

      // Redirect based on role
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
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: `linear-gradient(to bottom right, ${branding?.primaryColor || '#06b6d4'}, ${branding?.secondaryColor || '#0891b2'})`
      }}
    >
      {/* Decorative Circles */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-white/20 rounded-full"></div>
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-white/20 rounded-full"></div>
      <div className="absolute bottom-20 right-32 w-24 h-24 bg-white/30 rounded-full"></div>

      {/* Main Card */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid lg:grid-cols-2">
        {/* Left Side - Image */}
        <div className="relative hidden lg:block bg-gradient-to-br from-blue-900 to-blue-700 p-12">
          <div className="text-white mb-8">
            <div className="flex items-center gap-3 mb-4">
              {branding?.logoUrl && (
                <Image 
                  src={branding.logoUrl || "https://s3-alpha.figma.com/hub/file/4148725880/cc597ea4-9f31-4ed2-b07b-6e37246f1b89-cover.png"} 
                  alt={branding.organizationName} 
                  width={48} 
                  height={48} 
                  className="rounded-lg"
                />
              )}
              <h1 className="text-4xl font-bold" style={{ fontFamily: 'cursive' }}>
                {branding?.organizationName || "WESt USA Shield"}
              </h1>
            </div>
            <p className="text-blue-100">{branding?.tagline || "Travel is the only purchase that enriches you in ways beyond material wealth"}</p>
          </div>
          
          {/* Image Placeholder */}
          <div className="relative h-96 bg-gradient-to-b from-blue-400 to-blue-600 rounded-2xl overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <svg className="w-32 h-32 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
                <p className="text-sm opacity-75">Travel Image</p>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute bottom-8 left-8 right-8">
            <div className="flex items-center gap-4">
              <div className="text-cyan-400">
                <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="p-12 flex flex-col justify-center">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-8">
              {branding?.logoUrl && (
                <Image 
                  src={branding.logoUrl || "https://s3-alpha.figma.com/hub/file/4148725880/cc597ea4-9f31-4ed2-b07b-6e37246f1b89-cover.png"} 
                  alt={branding.organizationName} 
                  width={32} 
                  height={32} 
                  className="rounded-lg"
                />
              )}
            </div>
            <h2 
              className="text-4xl font-bold mb-2"
              style={{ color: branding?.primaryColor || '#06b6d4' }}
            >
              Welcome
            </h2>
            <p className="text-gray-600">Login with Email</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleSubmit("", "", false); }} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email id</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="titiusx@email.com"
                  className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none transition-colors"
                  style={{
                    borderColor: 'rgb(229, 231, 235)',
                  }}
                  onFocus={(e) => e.target.style.borderColor = branding?.primaryColor || '#06b6d4'}
                  onBlur={(e) => e.target.style.borderColor = 'rgb(229, 231, 235)'}
                  required
                />
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <a 
                  href="#" 
                  className="text-sm hover:underline"
                  style={{ color: branding?.primaryColor || '#06b6d4' }}
                >
                  Forgot your password?
                </a>
              </div>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none transition-colors"
                  style={{
                    borderColor: 'rgb(229, 231, 235)',
                  }}
                  onFocus={(e) => e.target.style.borderColor = branding?.primaryColor || '#06b6d4'}
                  onBlur={(e) => e.target.style.borderColor = 'rgb(229, 231, 235)'}
                  required
                />
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50"
              style={{
                backgroundColor: branding?.primaryColor || '#06b6d4',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.opacity = '0.9';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              {loading ? "Please wait..." : "LOGIN"}
            </button>

            


            {/* Register Link */}
            <p className="text-center text-sm text-gray-600">
              Don't have account? <a 
                href="#" 
                className="font-semibold hover:underline"
                style={{ color: branding?.primaryColor || '#06b6d4' }}
              >
                Register Now
              </a>
            </p>
          </form>

          {/* Decorative Buildings */}
          <div className="absolute bottom-0 right-0 opacity-10">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 21h18v-2H3v2zM5 3v16h14V3H5zm12 14H7V5h10v12z"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
