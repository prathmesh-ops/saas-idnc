"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in, if not redirect to login
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/dnc/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        {/* Icon */}
        <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <Shield className="w-8 h-8 text-red-600" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Access Denied
        </h1>

        {/* Description */}
        <p className="text-gray-600 mb-6">
          You don't have permission to access this page. Please contact your administrator if you believe this is an error.
        </p>

        {/* Alert Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-left">
              <p className="text-sm font-medium text-amber-800 mb-1">
                Permission Required
              </p>
              <p className="text-xs text-amber-700">
                You need the appropriate permissions to view this content. Your current role may not have access to this feature.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link
            href="/dnc/dashboard"
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          
          <button
            onClick={() => {
              localStorage.clear();
              router.push('/dnc/login');
            }}
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            <Shield className="w-4 h-4" />
            Login as Different User
          </button>
        </div>

        {/* Help Text */}
        <p className="text-xs text-gray-500 mt-6">
          If you need assistance, please contact your system administrator.
        </p>
      </div>
    </div>
  );
}
