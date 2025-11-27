"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useBranding } from "../BrandingContext";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";
import api from "@/services/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const { branding, loading: brandingLoading } = useBranding();

  if (brandingLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-900 text-xl">Loading...</div>
      </div>
    );
  }

  const primaryColor = branding?.primaryColor || "#065f46";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Client-side validation
    if (!email.trim()) {
      toast.error("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/auth/forgot-password', { email });
      
      if (response.success) {
        setEmailSent(true);
        toast.success(response.message || "Password reset link sent to your email!");
      } else {
        toast.error(response.message || "Failed to send reset link. Please try again.");
      }
    } catch (err: any) {
      console.error("Forgot password error:", err);
      
      // Handle specific error cases
      let errorMessage = "Failed to send reset link. Please try again.";
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Handle common error scenarios
      if (errorMessage.toLowerCase().includes("not found") || errorMessage.toLowerCase().includes("does not exist")) {
        errorMessage = "No account found with this email address.";
      } else if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("timeout")) {
        errorMessage = "Network error. Please check your connection and try again.";
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/dnc/login")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Sign In</span>
          </button>
        </div>

        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="flex items-center gap-3 mb-2 justify-center">
            {branding?.logoUrl && typeof branding.logoUrl === "string" ? (
              <Image
                src={branding.logoUrl}
                alt={branding.organizationName || "Logo"}
                width={48}
                height={48}
                className="rounded-lg w-fit h-auto"
                unoptimized
              />
            ) : (
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: primaryColor }}
              >
                <span className="text-white font-bold text-2xl">
                  {branding?.organizationName?.charAt(0) || "S"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {!emailSent ? (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Forgot Password?
                </h1>
                <p className="text-gray-600">
                  No worries! Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@gmail.com"
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50"
                      onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                      onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full text-white font-semibold py-3.5 rounded-lg transition-all disabled:opacity-50 hover:opacity-90"
                  style={{ backgroundColor: primaryColor }}
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <CheckCircle
                  className="w-8 h-8"
                  style={{ color: primaryColor }}
                />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Check Your Email
              </h2>
              <p className="text-gray-600 mb-6">
                We've sent a password reset link to{" "}
                <span className="font-semibold text-gray-900">{email}</span>
              </p>
              <p className="text-sm text-gray-500 mb-8">
                Didn't receive the email? Check your spam folder or{" "}
                <button
                  onClick={() => setEmailSent(false)}
                  className="font-semibold hover:underline"
                  style={{ color: primaryColor }}
                >
                  try again
                </button>
              </p>
              <Link
                href="/dnc/login"
                className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
                style={{ color: primaryColor }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Remember your password?{" "}
            <Link
              href="/dnc/login"
              className="font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
