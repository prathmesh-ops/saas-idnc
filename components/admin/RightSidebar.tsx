"use client";

import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { X, Edit, Eye, Trash2, Shield, Calendar, Mail, Phone, User, Save, Check, EyeOff } from 'lucide-react';
import { SubAdmin } from '@/types/permissions';
import subAdminService from '@/services/subAdminService';

interface RightSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  subAdmin: SubAdmin | null;
  mode: 'view' | 'edit' |null;
  onDelete: (subAdmin: SubAdmin) => void;
  onSuccess: () => void;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'suspended';
}

export default function RightSidebar({ 
  isOpen, 
  onClose, 
  subAdmin, 
  mode,
  onDelete,
  onSuccess
}: RightSidebarProps) {
  const [editMode, setEditMode] = useState(mode);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    status: 'active',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Refs for auto-focus
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditMode(mode);
    if (subAdmin && isOpen) {
      setFormData({
        firstName: subAdmin.first_name,
        lastName: subAdmin.last_name,
        email: subAdmin.email,
        phone: subAdmin.phone || '',
        status: subAdmin.status,
      });
      setErrors({});
    }
  }, [subAdmin, mode, isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editMode === 'edit') {
          setEditMode(null);
        } else {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, editMode]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (!/^[A-Za-z]+$/.test(formData.firstName.trim())) {
      newErrors.firstName = 'First name should contain only letters';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (!/^[A-Za-z]+$/.test(formData.lastName.trim())) {
      newErrors.lastName = 'Last name should contain only letters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.phone && !/^\d{3}-\d{3}-\d{4}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be in xxx-xxx-xxxx format';
    }

    setErrors(newErrors);
    
    // Auto-focus on first error field
    if (Object.keys(newErrors).length > 0) {
      const firstErrorField = Object.keys(newErrors)[0];
      
      // Focus on the appropriate field based on the error
      switch (firstErrorField) {
        case 'firstName':
          firstNameRef.current?.focus();
          break;
        case 'lastName':
          lastNameRef.current?.focus();
          break;
        case 'email':
          emailRef.current?.focus();
          break;
        case 'phone':
          phoneRef.current?.focus();
          break;
        default:
          // Fallback
          firstNameRef.current?.focus();
      }
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || !subAdmin) {
      return;
    }

    try {
      setLoading(true);
     const { email, ...newformdata } = formData;
      await subAdminService.updateSubAdmin(subAdmin.id, newformdata);
      toast.success('Sub-admin updated successfully!');
      onSuccess();
      setEditMode('view');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update sub-admin');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    let processedValue = value;
    
    // Real-time validation and formatting
    if (field === 'firstName' || field === 'lastName') {
      // Only allow letters and spaces
      processedValue = value.replace(/[^A-Za-z\s]/g, '');
    } else if (field === 'phone') {
      // Format phone number as xxx-xxx-xxxx
      const digits = value.replace(/\D/g, '');
      if (digits.length <= 3) {
        processedValue = digits;
      } else if (digits.length <= 6) {
        processedValue = `${digits.slice(0, 3)}-${digits.slice(3)}`;
      } else {
        processedValue = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
      }
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    
    // Real-time validation feedback
    const newErrors: Record<string, string> = {};
    
    if (field === 'firstName' && processedValue) {
      if (!/^[A-Za-z]+$/.test(processedValue.trim())) {
        newErrors.firstName = 'First name should contain only letters';
      }
    }
    
    if (field === 'lastName' && processedValue) {
      if (!/^[A-Za-z]+$/.test(processedValue.trim())) {
        newErrors.lastName = 'Last name should contain only letters';
      }
    }
    
    if (field === 'email' && processedValue) {
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(processedValue)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }
    
    if (field === 'phone' && processedValue) {
      if (!/^\d{3}-\d{3}-\d{4}$/.test(processedValue)) {
        newErrors.phone = 'Phone number must be in xxx-xxx-xxxx format';
      }
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...newErrors }));
    }
  };

  const handleToggleStatus = async () => {
    if (!subAdmin) return;

    try {
      const newStatus = subAdmin.status === 'active' ? 'inactive' : 'active';
      await subAdminService.toggleSubAdminStatus(subAdmin.id, newStatus);
      toast.success(`Sub-admin status updated to ${newStatus}`);
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  if (!isOpen || !subAdmin) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className={`fixed right-0 top-0 h-full bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0 min-w-[500px]' : 'translate-x-full'
      }`}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editMode === 'edit' ? 'Edit Sub-Admin' : 'Sub-Admin Details'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {editMode === 'edit' ? (
                  <button
                    onClick={() => setEditMode('view')}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    title="Cancel Edit"
                  >
                    <X className="h-5 w-5" />
                  </button>
                ) : (
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    title="Close"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
            
            {/* View Mode Action Buttons */}
            {editMode === 'view' && (
              <div className="flex items-center justify-end gap-3 mt-4">
                {/* <button
                  onClick={() => setEditMode('edit')}
                  className="group relative flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-500 bg-white/20 shadow-inner hover:scale-105"
                  title="Edit Sub-Admin"
                >
                  <Edit className="w-5 h-5 text-white" />
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>

                <button
                  onClick={handleToggleStatus}
                  className={`group relative flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-500 shadow-inner hover:scale-105 ${
                    subAdmin.status === 'active'
                      ? 'bg-yellow-500/20'
                      : 'bg-green-500/20'
                  }`}
                  title={subAdmin.status === 'active' ? 'Deactivate' : 'Activate'}
                >
                  {subAdmin.status === 'active' ? (
                    <EyeOff className="w-5 h-5 text-white" />
                  ) : (
                    <Eye className="w-5 h-5 text-white" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button> */}

                {/* <button
                  onClick={() => onDelete(subAdmin)}
                  className="group relative flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-500 bg-red-500/20 shadow-inner hover:scale-105"
                  title="Delete Sub-Admin"
                >
                  <Trash2 className="w-5 h-5 text-white" />
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button> */}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Profile Section */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-full flex items-center justify-center text-white text-xl font-bold uppercase">
                {subAdmin.first_name?.[0]}{subAdmin.last_name?.[0]}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {subAdmin.first_name} {subAdmin.last_name}
                </h3>
                <p className="text-sm text-gray-500">{subAdmin.email}</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${getStatusColor(subAdmin.status)}`}>
                  {subAdmin.status}
                </span>
              </div>
            </div>

            {/* Form/View Content */}
            {editMode === 'edit' ? (
              <div className="space-y-4">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      ref={firstNameRef}
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${
                        errors.firstName ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter first name (letters only)"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      ref={lastNameRef}
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${
                        errors.lastName ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter last name (letters only)"
                    />
                  </div>
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      ref={emailRef}
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter email address"
                      disabled
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      ref={phoneRef}
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent ${
                        errors.phone ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="xxx-xxx-xxxx"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <select
                      value={formData.status}
                      disabled
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1F56A3] focus:border-transparent appearance-none"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              /* View Mode */
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Email</span>
                  </div>
                  <p className="text-sm text-gray-900 ml-7">{subAdmin.email}</p>
                </div>

                {subAdmin.phone && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Phone</span>
                    </div>
                    <p className="text-sm text-gray-900 ml-7">{subAdmin.phone}</p>
                  </div>
                )}


                {subAdmin.organization_name && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Shield className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Organization</span>
                    </div>
                    <p className="text-sm text-gray-900 ml-7">{subAdmin.organization_name}</p>
                    {subAdmin.organization_id && (
                      <p className="text-xs text-gray-500 ml-7 font-mono">Org ID: {subAdmin.organization_id}</p>
                    )}
                  </div>
                )}

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Created</span>
                  </div>
                  <p className="text-sm text-gray-900 ml-7">{formatDate(subAdmin.created_at)}</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Last Updated</span>
                  </div>
                  <p className="text-sm text-gray-900 ml-7">{formatDate(subAdmin.updated_at)}</p>
                </div>

                {subAdmin.last_login && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Last Login</span>
                    </div>
                    <p className="text-sm text-gray-900 ml-7">{formatDate(subAdmin.last_login)}</p>
                  </div>
                )}

                {/* Status Indicators */}
                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-gray-50 flex items-center gap-2 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${subAdmin.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      <span className="text-sm font-medium text-gray-700">Active Status</span>
                    </div>
                    <p className="text-sm text-gray-900 ml-4">{subAdmin.is_active ? 'Active' : 'Inactive'}</p>
                  </div>

                  
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="border-t border-gray-200 p-6 space-y-3">
            {editMode === 'edit' && (
              <>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="group relative w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 overflow-hidden bg-gradient-to-r from-[#1F56A3] to-[#192B42] text-white shadow-lg hover:shadow-xl disabled:opacity-50"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {loading ? 'Saving...' : 'Save Changes'}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>
                <button
                  onClick={() => setEditMode('view')}
                  className="group relative w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 overflow-hidden border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                >
                  Cancel
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
