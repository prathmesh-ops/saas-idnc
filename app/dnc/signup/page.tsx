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
  ArrowRight,
  ArrowLeft,
  User,
  Phone,
  Mail,
  Key,
  AlertCircle,
} from "lucide-react";

const features = [
  { icon: Shield, text: "Enterprise-Grade Security" },
  { icon: TrendingUp, text: "Real-Time Analytics Dashboard" },
  { icon: Users, text: "Multi-Agent Management" },
  { icon: Lock, text: "Secure Two-Factor Authentication" },
];

interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export default function DNCSignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [signupSuccess, setSignupSuccess] = useState(false);

  const [formData, setFormData] = useState<SignupFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const primaryColor = "#065f46";
  const secondaryColor = "#047857";

  // Shuffle animation for cards
  useEffect(() => {
    const timer = setInterval(() => {
      // Animation logic if needed
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Validation functions

  const updateField = (name: keyof SignupFormData, value: string) => {
    let filteredValue = value;

    // Apply input filtering
    switch (name) {
      case "firstName":
      case "lastName":
        filteredValue = value.replace(/[^a-zA-Z\s]/g, "");
        break;
      case "phone":
        filteredValue = value.replace(/\D/g, "");
        if (filteredValue.length > 6) {
          filteredValue = `${filteredValue.slice(0, 3)}-${filteredValue.slice(
            3,
            6
          )}-${filteredValue.slice(6, 10)}`;
        } else if (filteredValue.length > 3) {
          filteredValue = `${filteredValue.slice(0, 3)}-${filteredValue.slice(
            3
          )}`;
        }
        break;
    }

    setFormData({ ...formData, [name]: filteredValue });

    // Clear error for this field
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSignup = async () => {
    // Validate all fields
    const errors: Record<string, string> = {};

    if (!formData.firstName.trim()) errors.firstName = "First name is required";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.phone.trim()) errors.phone = "Phone is required";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setError("");
    setFieldErrors({});

    try {
      // Use auth service for signup like login
      const { default: dncAuthService } = await import(
        "@/services/dncAuthService"
      );

      // Create signup request
      const signupResponse = await dncAuthService.register({
        agentName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        organizationId: 41, // Will be updated from API response
      });

      toast.success(
        "Account created successfully! Please check your email for verification."
      );
      setSignupSuccess(true);

      // Store tokens for immediate session (optional)
      if (signupResponse.access_token) {
        // User can optionally be logged in immediately after signup
        // This depends on your business logic
      }
    } catch (err: any) {
      const errorMessage = err.message || "Signup failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Left Side - Signup Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center py-8 px-4 sm:px-6 lg:px-8 min-h-screen lg:min-h-0">
        <div className="mb-8 sm:mb-12 text-center">
          <div
            onClick={() => router.push("/dnc")}
            className="flex items-center gap-3 mb-2 justify-center"
          >
            <Image
              src="/logo.png"
              alt={"Logo"}
              width={160}
              height={54}
              className="rounded-lg w-fit h-auto cursor-pointer"
            />
          </div>
        </div>

        <div className="absolute top-8 right-8 hidden lg:block">
          <Link
            href="/dnc/login"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </Link>
        </div>

        <div className="w-full max-w-lg md:max-w-md mx-auto px-4 sm:px-0">
          {signupSuccess ? (
            /* Confirmation Page */
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Please Check Your Email
              </h2>
              <p className="text-gray-600 mb-6">
                We've sent a confirmation email to{" "}
                <strong>{formData.email}</strong>. Please check your inbox and
                click the verification link to activate your account.
              </p>
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  Didn't receive the email? Check your spam folder or
                  <button className="text-green-600 hover:text-green-700 font-medium ml-1">
                    click here to resend
                  </button>
                  .
                </p>
                <Link
                  href="/dnc/login"
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors"
                >
                  Go to Login
                </Link>
              </div>
            </div>
          ) : (
            /* Signup Form */
            <>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Create Account
                </h1>
                <p className="text-gray-600">
                  Join our DNC compliance platform
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSignup();
                }}
                className="space-y-6"
              >
                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) =>
                          updateField("firstName", e.target.value)
                        }
                        placeholder="John"
                        className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                          fieldErrors.firstName
                            ? "border-red-400 bg-red-50/50"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      />
                    </div>
                    {fieldErrors.firstName && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4" />
                        {fieldErrors.firstName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) =>
                          updateField("lastName", e.target.value)
                        }
                        placeholder="Doe"
                        className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                          fieldErrors.lastName
                            ? "border-red-400 bg-red-50/50"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      />
                    </div>
                    {fieldErrors.lastName && (
                      <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4" />
                        {fieldErrors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="john@example.com"
                      className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                        fieldErrors.email
                          ? "border-red-400 bg-red-50/50"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="+1234567890"
                      className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                        fieldErrors.phone
                          ? "border-red-400 bg-red-50/50"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </button>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Already have an account?{" "}
                    <Link
                      href="/dnc/login"
                      className="text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Right Side - Features */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 to-emerald-800 p-12 flex-col justify-center">
        <div className="max-w-lg mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              Welcome to DNC Compliance Platform
            </h1>
            <p className="text-emerald-100 text-lg">
              Join thousands of organizations managing their compliance with our
              enterprise-grade solution.
            </p>
          </div>

          {/* Features */}
          <div className="space-y-3">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 opacity-0 animate-fade-in"
                style={{
                  animationDelay: `${idx * 150}ms`,
                  animationFillMode: "forwards",
                }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 backdrop-blur-sm">
                  <feature.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-white/90">
                  {feature.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="space-y-3 mt-auto">
          <p className="text-sm font-medium text-white/70">
            Trusted by organizations worldwide
          </p>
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
  );
}
