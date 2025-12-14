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
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState<SignupFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [twoFactorCode, setTwoFactorCode] = useState(["", "", "", "", "", ""]);
  const [emailSent, setEmailSent] = useState(false);
  const inputRef1 = useRef<HTMLInputElement>(null);
  const inputRef2 = useRef<HTMLInputElement>(null);
  const inputRef3 = useRef<HTMLInputElement>(null);
  const inputRef4 = useRef<HTMLInputElement>(null);
  const inputRef5 = useRef<HTMLInputElement>(null);
  const inputRef6 = useRef<HTMLInputElement>(null);
  const inputRefs = [inputRef1, inputRef2, inputRef3, inputRef4, inputRef5, inputRef6];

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
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'firstName':
        if (!value.trim()) return 'First name is required';
        if (!/^[a-zA-Z\s]+$/.test(value)) return 'First name should contain only letters and spaces';
        if (value.trim().length < 2) return 'First name must be at least 2 characters long';
        return '';
      
      case 'lastName':
        if (!value.trim()) return 'Last name is required';
        if (!/^[a-zA-Z\s]+$/.test(value)) return 'Last name should contain only letters and spaces';
        if (value.trim().length < 2) return 'Last name must be at least 2 characters long';
        return '';
      
      case 'email':
        if (!value.trim()) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return '';
      
      case 'phone':
        if (!value.trim()) return 'Phone number is required';
        if (!/^\d{3}-\d{3}-\d{4}$/.test(value)) return 'Phone number must be in XXX-XXX-XXXX format';
        return '';
      
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 8) return 'Password must be at least 8 characters long';
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          return 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        }
        return '';
      
      case 'confirmPassword':
        if (!value) return 'Please confirm your password';
        if (value !== formData.password) return 'Passwords do not match';
        return '';
      
      default:
        return '';
    }
  };

  const updateField = (name: keyof SignupFormData, value: string) => {
    let filteredValue = value;
    
    // Apply input filtering
    switch (name) {
      case 'firstName':
      case 'lastName':
        filteredValue = value.replace(/[^a-zA-Z\s]/g, '');
        break;
      case 'phone':
        filteredValue = value.replace(/\D/g, '');
        if (filteredValue.length > 6) {
          filteredValue = `${filteredValue.slice(0, 3)}-${filteredValue.slice(3, 6)}-${filteredValue.slice(6, 10)}`;
        } else if (filteredValue.length > 3) {
          filteredValue = `${filteredValue.slice(0, 3)}-${filteredValue.slice(3)}`;
        }
        break;
    }
    
    setFormData({ ...formData, [name]: filteredValue });
    
    // Clear error for this field
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const formatPhoneNumber = (value: string): string => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    
    const firstNameError = validateField('firstName', formData.firstName);
    if (firstNameError) errors.firstName = firstNameError;
    
    const lastNameError = validateField('lastName', formData.lastName);
    if (lastNameError) errors.lastName = lastNameError;
    
    const emailError = validateField('email', formData.email);
    if (emailError) errors.email = emailError;
    
    const phoneError = validateField('phone', formData.phone);
    if (phoneError) errors.phone = phoneError;
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    
    const passwordError = validateField('password', formData.password);
    if (passwordError) errors.password = passwordError;
    
    const confirmPasswordError = validateField('confirmPassword', formData.confirmPassword);
    if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (validateStep1()) {
        setCurrentStep(2);
      } else {
      }
    } else if (currentStep === 2) {
      if (validateStep2()) {
        handleSignup();
      } else {
      }
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSignup = async () => {
    setLoading(true);
    setError("");

    try {
      // Simulate API call for signup
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show two-factor screen
      setCurrentStep(3);
      toast.success("Account created successfully! Please verify your email.");
    } catch (err: any) {
      const errorMessage = err.message || "Signup failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTwoFactorChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newCode = [...twoFactorCode];
    newCode[index] = value;
    setTwoFactorCode(newCode);
    
    // Auto-focus next input
    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
    
    // Check if all digits are entered
    if (newCode.every(digit => digit !== "")) {
      handleTwoFactorSubmit(newCode.join(""));
    }
  };

  const handleTwoFactorSubmit = async (code: string) => {
    setLoading(true);
    setError("");

    try {
      // Simulate API call for two-factor verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show email sent screen
      setEmailSent(true);
      toast.success("Email verified successfully!");
    } catch (err: any) {
      const errorMessage = err.message || "Invalid verification code";
      setError(errorMessage);
      toast.error(errorMessage);
      setTwoFactorCode(["", "", "", "", "", ""]);
      inputRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !twoFactorCode[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    const digits = pastedData.split("").filter(char => /\d/.test(char));
    
    const newCode = ["", "", "", "", "", ""];
    digits.forEach((digit, index) => {
      if (index < 6) newCode[index] = digit;
    });
    
    setTwoFactorCode(newCode);
    if (digits.length > 0) {
      inputRefs[Math.min(digits.length, 5)].current?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Left Side - Signup Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center py-8 px-4 sm:px-6 lg:px-8 min-h-screen lg:min-h-0">
        <div className="mb-8 sm:mb-12 text-center">
          <div onClick={() => router.push("/dnc")} className="flex items-center gap-3 mb-2 justify-center">
            <Image
              src={"https://idnc-media.s3.us-east-1.amazonaws.com/organizations/logos/West%20USA-logos1.png"}
              alt={"Logo"}
              width={40}
              height={40}
              className="rounded-lg w-fit h-auto cursor-pointer"
              unoptimized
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
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between space-x-2">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                      step <= currentStep
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {step < 3 ? step : <CheckCircle className="w-4 h-4" />}
                  </div>
                  {step < 3 && (
                    <div
                      className={`w-8 h-0.5 mx-2 transition-colors ${
                        step < currentStep ? "bg-emerald-600" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between w-full mt-2 space-x-8">
              <span className={`text-xs ${currentStep >= 1 ? "text-emerald-600 font-medium" : "text-gray-500"}`}>
                Personal Info
              </span>
              <span className={`text-xs ${currentStep >= 2 ? "text-emerald-600 font-medium" : "text-gray-500"}`}>
                Security
              </span>
              <span className={`text-xs ${currentStep >= 3 ? "text-emerald-600 font-medium" : "text-gray-500"}`}>
                Verification
              </span>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Create Account</h1>
                <p className="text-gray-600">Tell us about yourself</p>
              </div>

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
                      onChange={(e) => updateField('firstName', e.target.value)}
                      placeholder="John"
                      className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                        fieldErrors.firstName
                          ? 'border-red-400 bg-red-50/50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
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
                      onChange={(e) => updateField('lastName', e.target.value)}
                      placeholder="Doe"
                      className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                        fieldErrors.lastName
                          ? 'border-red-400 bg-red-50/50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="john@example.com"
                    className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                      fieldErrors.email
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="XXX-XXX-XXXX"
                    maxLength={12}
                    className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base font-mono transition-all duration-200 ${
                      fieldErrors.phone
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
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

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/dnc/login")}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Password Setup */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Set Password</h1>
                <p className="text-gray-600">Create a secure password for your account</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Create a strong password"
                    className={`w-full pl-10 pr-12 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                      fieldErrors.password
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    {fieldErrors.password}
                  </p>
                )}
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-gray-500">Password must contain:</p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li className="flex items-center gap-1">
                      <div className={`w-3 h-3 rounded-full ${formData.password.length >= 8 ? "bg-emerald-500" : "bg-gray-300"}`} />
                      At least 8 characters
                    </li>
                    <li className="flex items-center gap-1">
                      <div className={`w-3 h-3 rounded-full ${/[A-Z]/.test(formData.password) ? "bg-emerald-500" : "bg-gray-300"}`} />
                      One uppercase letter
                    </li>
                    <li className="flex items-center gap-1">
                      <div className={`w-3 h-3 rounded-full ${/[a-z]/.test(formData.password) ? "bg-emerald-500" : "bg-gray-300"}`} />
                      One lowercase letter
                    </li>
                    <li className="flex items-center gap-1">
                      <div className={`w-3 h-3 rounded-full ${/\d/.test(formData.password) ? "bg-emerald-500" : "bg-gray-300"}`} />
                      One number
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Confirm your password"
                    className={`w-full pl-10 pr-12 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-base transition-all duration-200 ${
                      fieldErrors.confirmPassword
                        ? 'border-red-400 bg-red-50/50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-red-500 text-sm mt-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    "Creating Account..."
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Two-Factor Authentication */}
          {currentStep === 3 && !emailSent && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Key className="w-8 h-8 text-emerald-600" />
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Two-Factor Authentication</h1>
                <p className="text-gray-600">Enter the 6-digit code sent to your email</p>
                <p className="text-sm text-emerald-600 mt-2">{formData.email}</p>
              </div>

              <div className="flex justify-center gap-2">
                {twoFactorCode.map((digit, index) => (
                  <input
                    key={index}
                    ref={inputRefs[index]}
                    type="text"
                    value={digit}
                    onChange={(e) => handleTwoFactorChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    maxLength={1}
                    className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
                    disabled={loading}
                  />
                ))}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setTwoFactorCode(["", "", "", "", "", ""]);
                    inputRefs[0].current?.focus();
                  }}
                  className="text-sm text-emerald-600 hover:text-emerald-700"
                >
                  Clear Code
                </button>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500">
                  Didn't receive the code?{" "}
                  <button className="text-emerald-600 hover:text-emerald-700 font-medium">
                    Resend
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Email Sent Confirmation */}
          {emailSent && (
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Check Your Email</h1>
                <p className="text-gray-600 mb-4">
                  We've sent a confirmation email to:
                </p>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
                  <p className="text-emerald-700 font-medium">{formData.email}</p>
                </div>
                <p className="text-sm text-gray-500 mb-6">
                  Click the confirmation link in the email to activate your account. 
                  If you don't see it, check your spam folder.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => router.push("/dnc/login")}
                  className="w-full px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200"
                >
                  Go to Login
                </button>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Create Another Account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Side - Features */}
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
                Join Our Secure Platform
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
