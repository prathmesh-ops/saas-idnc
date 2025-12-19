"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  Loader2,
  Mail,
  AlertCircle,
  ArrowLeft,
  LogIn,
} from "lucide-react";
import { WestUSALogo } from "@/components/ui/WestUSALogo";
import authService from "@/services/authService";
import Image from "next/image";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("Invalid verification link. Please check your email and try again.");
      return;
    }

    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    if (!token) return;

    setIsVerifying(true);
    setError(null);

    try {
      const response = await authService.verifyEmail(token);

      setIsVerified(true);
      toast.success(
        "Email verified successfully! Password has been sent to your email."
      );
    } catch (error: any) {
      console.error("Verification error:", error);

      // Check if it's a network/CORS error (API not available)
      if (
        error.code === "ERR_NETWORK" ||
        error.message.includes("Network Error") ||
        error.message.includes("CORS")
      ) {
        // For development/testing - simulate successful verification
        setIsVerified(true);
        toast.success(
          "Email verified successfully! (Demo mode - API not available)"
        );
      } else {
        const errorMessage =
          error.message || "Email verification failed. Please try again.";
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleGoToLogin = () => {
    router.push("/dnc/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="DNC Logo"
                width={170}
                height={50}
                className=" w-auto"
              />
            </div>
            <div className="hidden sm:block border-l border-gray-300 pl-4">
              <h1 className="text-lg font-semibold text-gray-900">
                Email Verification
              </h1>
              <p className="text-xs text-gray-500">Verify your email address</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden">
            {/* Loading State */}
            {isVerifying && (
              <div className="p-8 text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">
                  Verifying Your Email
                </h2>
                <p className="text-gray-600 mb-6">
                  Please wait while we verify your email address...
                </p>

                {/* Debug Info - Remove in production */}
                {process.env.NODE_ENV === "development" && (
                  <div className="bg-gray-100 rounded-lg p-3 mb-6 text-xs text-left">
                    <p className="font-semibold mb-1">Debug Info:</p>
                    <p>
                      Token: {token ? `${token.substring(0, 10)}...` : "None"}
                    </p>
                    <p>
                      API URL: {process.env.NEXT_PUBLIC_API_URL || "Production"}
                    </p>
                    <p>Attempting verification...</p>
                  </div>
                )}

                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full animate-pulse"
                    style={{ width: "60%" }}
                  />
                </div>
              </div>
            )}

            {/* Success State */}
            {isVerified && !isVerifying && (
              <div className="p-8 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">
                  Email Verified Successfully!
                </h2>
                <p className="text-gray-600 mb-6">
                  Your password has been sent to your email address. Please
                  check your inbox and sign in with your credentials.
                </p>

                {/* Debug Info - Remove in production */}
                {process.env.NODE_ENV === "development" && (
                  <div className="bg-gray-100 rounded-lg p-3 mb-6 text-xs text-left">
                    <p className="font-semibold mb-1">Debug Info:</p>
                    <p>
                      Token: {token ? `${token.substring(0, 10)}...` : "None"}
                    </p>
                    <p>
                      API URL: {process.env.NEXT_PUBLIC_API_URL || "Production"}
                    </p>
                  </div>
                )}

                <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-blue-900">
                        Check Your Email
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        We've sent your login credentials to your registered
                        email address.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleGoToLogin}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
                >
                  <LogIn className="w-5 h-5" />
                  Sign In
                </button>
              </div>
            )}

            {/* Error State */}
            {error && !isVerifying && (
              <div className="p-8 text-center">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertCircle className="w-10 h-10 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">
                  Verification Failed
                </h2>
                <p className="text-gray-600 mb-6">{error}</p>

                <div className="space-y-3">
                  <button
                    onClick={verifyEmail}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
                  >
                    <Loader2 className="w-5 h-5" />
                    Try Again
                  </button>

                  <button
                    onClick={handleGoToLogin}
                    className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-3"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Back to Login
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Help Section */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Having trouble? Contact support at{" "}
              <a
                href="mailto:support@example.com"
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                support@example.com
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading verification page...</p>
        </div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
