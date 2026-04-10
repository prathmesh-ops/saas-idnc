"use client";

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { UserPlus, ArrowLeft, Mail, User, Phone, Lock, Shield, Eye, EyeOff } from 'lucide-react';
import { DashboardLayout } from '@/components/dnc/DashboardLayout';
import { AdminSidebar } from '@/components/admin-sidebar';
import { Button } from '@/components/ui/button';
import api from '@/services/api';

interface SubAdminFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
}

export default function AddSubAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<SubAdminFormData>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState<Partial<SubAdminFormData>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Refs for auto-focus on validation errors
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  // Password requirements checker
  const getPasswordRequirements = (password: string) => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      specialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
  };

  const passwordRequirements = getPasswordRequirements(formData.password);

  const validateForm = (): boolean => {
    const newErrors: Partial<SubAdminFormData> = {};

    // First Name Validation
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    } else if (formData.first_name.trim().length < 2) {
      newErrors.first_name = 'First name must be at least 2 characters';
    } else if (formData.first_name.trim().length > 50) {
      newErrors.first_name = 'First name must be less than 50 characters';
    } else if (!/^[a-zA-Z]+$/.test(formData.first_name.trim())) {
      newErrors.first_name = 'First name can only contain letters';
    }

    // Last Name Validation
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    } else if (formData.last_name.trim().length < 2) {
      newErrors.last_name = 'Last name must be at least 2 characters';
    } else if (formData.last_name.trim().length > 50) {
      newErrors.last_name = 'Last name must be less than 50 characters';
    } else if (!/^[a-zA-Z]+$/.test(formData.last_name.trim())) {
      newErrors.last_name = 'Last name can only contain letters';
    }

    // Email Validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (formData.email.trim().length < 5) {
      newErrors.email = 'Email must be at least 5 characters';
    } else if (formData.email.trim().length > 100) {
      newErrors.email = 'Email must be less than 100 characters';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address (e.g., user@example.com)';
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email.trim())) {
      newErrors.email = 'Email format is invalid. Please check the domain and format';
    } else if (formData.email.trim().includes('..')) {
      newErrors.email = 'Email cannot contain consecutive dots';
    } else if (formData.email.trim().startsWith('.') || formData.email.trim().endsWith('.')) {
      newErrors.email = 'Email cannot start or end with a dot';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone must be exactly 10 digits';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else {
      // Check password requirements
      const hasUppercase = /[A-Z]/.test(formData.password);
      const hasLowercase = /[a-z]/.test(formData.password);
      const hasNumber = /\d/.test(formData.password);
      const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password);

      if (!hasUppercase || !hasLowercase || !hasNumber || !hasSpecialChar) {
        const missingRequirements = [];
        if (!hasUppercase) missingRequirements.push('one uppercase letter');
        if (!hasLowercase) missingRequirements.push('one lowercase letter');
        if (!hasNumber) missingRequirements.push('one number');
        if (!hasSpecialChar) missingRequirements.push('one special character');

        newErrors.password = `Password must contain ${missingRequirements.join(', ')}`;
      }
    }

    if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match';
    }

    setErrors(newErrors);

    // Auto-focus on first error field
    if (newErrors.first_name && firstNameRef.current) {
      firstNameRef.current.focus();
      firstNameRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (newErrors.last_name && lastNameRef.current) {
      lastNameRef.current.focus();
      lastNameRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (newErrors.email && emailRef.current) {
      emailRef.current.focus();
      emailRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (newErrors.phone && phoneRef.current) {
      phoneRef.current.focus();
      phoneRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (newErrors.password && passwordRef.current) {
      passwordRef.current.focus();
      passwordRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (newErrors.confirm_password && confirmPasswordRef.current) {
      confirmPasswordRef.current.focus();
      confirmPasswordRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      // Show validation error summary
      //@ts-ignore
      const errorFields = Object.keys(errors).filter((key: any) => errors[key]);
      if (errorFields.length > 0) {
        toast.error(`Please fix the following errors: ${errorFields.join(', ')}`);
      }
      return;
    }

    try {
      setLoading(true);

      // Create sub-admin using the API endpoint
      const response = await api.post('/users/sub-admins', {
        firstName: formData.first_name,
        lastName: formData.last_name,
        email: formData.email,
        phone: formData.phone.replace(/\D/g, ''), // Send only digits
        password: formData.password,
      });

      // Check if response indicates email already exists
      if (response.success === false && response.message?.toLowerCase().includes('email already exists')) {
        // Set field-level error
        setErrors(prev => ({ ...prev, email: 'This email is already registered' }));

        // Auto-focus email field
        if (emailRef.current) {
          emailRef.current.focus();
          emailRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        toast.error('Email already exists. Please use a different email address.');
        return;
      }

      toast.success('Sub-admin created successfully!');
      router.push('/dnc/admin/role-management');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || '';

      // Handle specific error cases
      if (errorMessage.toLowerCase().includes('email already exists') || error.response?.status === 409) {
        // Set field-level error
        setErrors(prev => ({ ...prev, email: 'This email is already registered' }));

        // Auto-focus email field
        if (emailRef.current) {
          emailRef.current.focus();
          emailRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        toast.error('Email already exists. Please use a different email address.');
      } else if (error.response?.status === 400) {
        toast.error(errorMessage || 'Invalid request data');
      } else if (error.response?.status === 403) {
        toast.error('Insufficient permissions to create sub-admin');
      } else {
        toast.error(errorMessage || 'Failed to create sub-admin');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof SubAdminFormData, value: string) => {
    // Format phone number input
    if (field === 'phone') {
      // Remove all non-digit characters
      const digitsOnly = value.replace(/\D/g, '');
      // Limit to 10 digits
      const limitedDigits = digitsOnly.slice(0, 10);
      // Format as XXX-XXX-XXXX
      let formattedValue = limitedDigits;
      if (limitedDigits.length > 6) {
        formattedValue = `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
      } else if (limitedDigits.length > 3) {
        formattedValue = `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3)}`;
      }
      setFormData(prev => ({ ...prev, [field]: formattedValue }));
    } else if (field === 'first_name' || field === 'last_name') {
      // Only allow letters, remove all other characters
      const lettersOnly = value.replace(/[^a-zA-Z]/g, '');
      setFormData(prev => ({ ...prev, [field]: lettersOnly }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }

    // Real-time validation for specific fields
    const actualValue = field === 'first_name' || field === 'last_name'
      ? value.replace(/[^a-zA-Z]/g, '').trim()
      : value.trim();

    if (field === 'first_name' || field === 'last_name') {
      if (actualValue && errors[field]) {
        // Clear error if user starts typing
        setErrors(prev => ({ ...prev, [field]: undefined }));
      }

      // Show real-time feedback for character limits
      if (actualValue.length > 50) {
        setErrors(prev => ({
          ...prev,
          [field]: `${field === 'first_name' ? 'First name' : 'Last name'} must be less than 50 characters`
        }));
      }
    } else if (field === 'email') {
      if (actualValue && errors[field]) {
        // Clear error if user starts typing
        setErrors(prev => ({ ...prev, [field]: undefined }));
      }

      // Show real-time feedback for basic email format
      if (actualValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(actualValue)) {
        setErrors(prev => ({
          ...prev,
          email: 'Please enter a valid email address (e.g., user@example.com)'
        }));
      }
    }

    // Clear error for other fields if user starts typing
    if (errors[field] && field !== 'first_name' && field !== 'last_name' && field !== 'email') {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <DashboardLayout
      title="Add Sub-Admin"
      subtitle="Create a new organization sub-admin"
      sidebar={<AdminSidebar activeView="role-management" />}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                <UserPlus className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Add Sub-Admin</h2>
                <p className="text-sm text-gray-600">Create a new organization sub-admin account</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="space-y-6">
            {/* Role Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Organization Sub-Admin Role</p>
                  <p className="text-xs text-blue-700 mt-1">
                    This user will have customizable permissions that you can manage after creation.
                  </p>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <User className="h-5 w-5 text-gray-600" />
                Personal Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={firstNameRef}
                    type="text"
                    value={formData.first_name}
                    onChange={(e) => handleChange('first_name', e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${errors.first_name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    placeholder="John"
                  />
                  {errors.first_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={lastNameRef}
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => handleChange('last_name', e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${errors.last_name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    placeholder="Doe"
                  />
                  {errors.last_name && (
                    <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    ref={emailRef}
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                    placeholder="john.doe@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    ref={phoneRef}
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${errors.phone ? 'border-red-500' : 'border-gray-300'
                      }`}
                    placeholder="123-456-7890"
                    maxLength={12} // XXX-XXX-XXXX format
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span className="text-red-500">⚠</span>
                    {errors.phone}
                  </p>
                )}
                {!errors.phone && formData.phone && formData.phone.replace(/\D/g, '').length === 10 && (
                  <p className="text-green-600 text-xs mt-1 flex items-center gap-1">
                    <span className="text-green-500">✓</span>
                    Valid 10-digit phone number
                  </p>
                )}
              </div>
            </div>

            {/* Security */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Lock className="h-5 w-5 text-gray-600" />
                Security
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    ref={passwordRef}
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    autoComplete="new-password"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${errors.password ? 'border-red-500' : 'border-gray-300'
                      }`}
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                )}

                {/* Password Requirements Indicator */}
                {formData.password && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs font-medium text-gray-700 mb-2">Password must contain:</p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${passwordRequirements.length ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <p className={`text-xs ${passwordRequirements.length ? 'text-green-600' : 'text-gray-500'}`}>
                          At least 8 characters
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${passwordRequirements.uppercase ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <p className={`text-xs ${passwordRequirements.uppercase ? 'text-green-600' : 'text-gray-500'}`}>
                          One uppercase letter (A-Z)
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${passwordRequirements.lowercase ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <p className={`text-xs ${passwordRequirements.lowercase ? 'text-green-600' : 'text-gray-500'}`}>
                          One lowercase letter (a-z)
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${passwordRequirements.number ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <p className={`text-xs ${passwordRequirements.number ? 'text-green-600' : 'text-gray-500'}`}>
                          One number (0-9)
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${passwordRequirements.specialChar ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <p className={`text-xs ${passwordRequirements.specialChar ? 'text-green-600' : 'text-gray-500'}`}>
                          One special character (!@#$%^&* etc.)
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    ref={confirmPasswordRef}
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirm_password}
                    onChange={(e) => handleChange('confirm_password', e.target.value)}
                    autoComplete="new-password"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${errors.confirm_password ? 'border-red-500' : 'border-gray-300'
                      }`}
                    placeholder="Re-enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.confirm_password && (
                  <p className="text-red-500 text-xs mt-1">{errors.confirm_password}</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-[#1F56A3] to-[#192B42] flex items-center justify-center gap-2"
                disabled={loading}
              >
                <UserPlus className="h-4 w-4" />
                {loading ? 'Creating...' : 'Create Sub-Admin'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
