"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useBranding } from "../BrandingContext";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle, Shield } from "lucide-react";
import api from "@/services/api";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const { branding, loading: brandingLoading } = useBranding();

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  if (brandingLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-900 text-xl">Loading...</div>
      </div>
    );
  }

  const primaryColor = branding?.primaryColor || "#065f46";

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    if (password.length < 8) {
      errors.push("At least 8 characters");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("One uppercase letter");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("One lowercase letter");
    }
    if (!/[0-9]/.test(password)) {
      errors.push("One number");
    }
    if (!/[!@#$%^&*]/.test(password)) {
      errors.push("One special character (!@#$%^&*)");
    }
    return errors;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Clear error for this field
    setErrors((prev) => ({ ...prev, [field]: "" }));

    // Validate new password in real-time
    if (field === "newPassword" && value) {
      const validationErrors = validatePassword(value);
      if (validationErrors.length > 0) {
        setErrors((prev) => ({
          ...prev,
          newPassword: "Password must contain: " + validationErrors.join(", "),
        }));
      }
    }

    // Validate confirm password in real-time
    if (field === "confirmPassword" && value) {
      if (value !== formData.newPassword) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: "Passwords do not match",
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset errors
    setErrors({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    // Validation
    let hasError = false;

    if (!formData.oldPassword.trim()) {
      setErrors((prev) => ({ ...prev, oldPassword: "Current password is required" }));
      hasError = true;
    }

    if (!formData.newPassword.trim()) {
      setErrors((prev) => ({ ...prev, newPassword: "New password is required" }));
      hasError = true;
    } else {
      const validationErrors = validatePassword(formData.newPassword);
      if (validationErrors.length > 0) {
        setErrors((prev) => ({
          ...prev,
          newPassword: "Password must contain: " + validationErrors.join(", "),
        }));
        hasError = true;
      }
    }

    if (!formData.confirmPassword.trim()) {
      setErrors((prev) => ({ ...prev, confirmPassword: "Please confirm your password" }));
      hasError = true;
    } else if (formData.newPassword !== formData.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: "Passwords do not match" }));
      hasError = true;
    }

    if (formData.oldPassword === formData.newPassword) {
      setErrors((prev) => ({
        ...prev,
        newPassword: "New password must be different from current password",
      }));
      hasError = true;
    }

    if (hasError) {
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/change-password", {
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword,
      });

      if (response.success) {
        setPasswordChanged(true);
        toast.success("Password changed successfully!");
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          router.push("/dnc/dashboard");
        }, 2000);
      } else {
        toast.error(response.message || "Failed to change password");
      }
    } catch (err: any) {
      const errorMessage = err.message || "Failed to change password. Please try again.";
      
      // Handle specific error cases
      if (errorMessage.toLowerCase().includes("incorrect") || errorMessage.toLowerCase().includes("wrong")) {
        setErrors((prev) => ({ ...prev, oldPassword: "Current password is incorrect" }));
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
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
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
          {!passwordChanged ? (
            <>
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${primaryColor}15` }}
                  >
                    <Shield className="w-6 h-6" style={{ color: primaryColor }} />
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Change Password
                  </h1>
                </div>
                <p className="text-gray-600">
                  Update your password to keep your account secure.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showOldPassword ? "text" : "password"}
                      value={formData.oldPassword}
                      onChange={(e) => handleInputChange("oldPassword", e.target.value)}
                      placeholder="Enter current password"
                      className={`w-full pl-12 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50 ${
                        errors.oldPassword ? "border-red-500" : "border-gray-300"
                      }`}
                      onFocus={(e) => !errors.oldPassword && (e.target.style.borderColor = primaryColor)}
                      onBlur={(e) => (e.target.style.borderColor = errors.oldPassword ? "#ef4444" : "#d1d5db")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      {showOldPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      )}
                    </button>
                  </div>
                  {errors.oldPassword && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.oldPassword}</p>
                  )}
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={formData.newPassword}
                      onChange={(e) => handleInputChange("newPassword", e.target.value)}
                      placeholder="Enter new password"
                      className={`w-full pl-12 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50 ${
                        errors.newPassword ? "border-red-500" : "border-gray-300"
                      }`}
                      onFocus={(e) => !errors.newPassword && (e.target.style.borderColor = primaryColor)}
                      onBlur={(e) => (e.target.style.borderColor = errors.newPassword ? "#ef4444" : "#d1d5db")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      )}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.newPassword}</p>
                  )}
                  
                  {/* Password Requirements */}
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs font-medium text-gray-700 mb-2">Password must contain:</p>
                    <ul className="space-y-1">
                      {[
                        { label: "At least 8 characters", test: formData.newPassword.length >= 8 },
                        { label: "One uppercase letter", test: /[A-Z]/.test(formData.newPassword) },
                        { label: "One lowercase letter", test: /[a-z]/.test(formData.newPassword) },
                        { label: "One number", test: /[0-9]/.test(formData.newPassword) },
                        { label: "One special character (!@#$%^&*)", test: /[!@#$%^&*]/.test(formData.newPassword) },
                      ].map((req, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-xs">
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center ${
                              req.test ? "bg-green-100" : "bg-gray-200"
                            }`}
                          >
                            {req.test && (
                              <CheckCircle className="w-3 h-3 text-green-600" />
                            )}
                          </div>
                          <span className={req.test ? "text-green-700" : "text-gray-600"}>
                            {req.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                      placeholder="Confirm new password"
                      className={`w-full pl-12 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 bg-gray-50 ${
                        errors.confirmPassword ? "border-red-500" : "border-gray-300"
                      }`}
                      onFocus={(e) => !errors.confirmPassword && (e.target.style.borderColor = primaryColor)}
                      onBlur={(e) => (e.target.style.borderColor = errors.confirmPassword ? "#ef4444" : "#d1d5db")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full text-white font-semibold py-3.5 rounded-lg transition-all disabled:opacity-50 hover:opacity-90 mt-6"
                  style={{ backgroundColor: primaryColor }}
                >
                  {loading ? "Changing Password..." : "Change Password"}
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
                Password Changed!
              </h2>
              <p className="text-gray-600 mb-6">
                Your password has been successfully updated. You can now use your new password to sign in.
              </p>
              <p className="text-sm text-gray-500">
                Redirecting to dashboard...
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Need help?{" "}
            <Link
              href="/dnc/dashboard"
              className="font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              Go to Dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
