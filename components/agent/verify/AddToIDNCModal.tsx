"use client";

import { Plus, X, User, Phone, MapPin, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface AddToIDNCModalProps {
  showAddToIdnc: boolean;
  selectedNumber: string;
  loading: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

interface EntryForm {
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address: string;
  remarks: string;
  status: string;
}

export function AddToIDNCModal({
  showAddToIdnc,
  selectedNumber,
  loading,
  onClose,
  onSubmit,
}: AddToIDNCModalProps) {
  if (!showAddToIdnc) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit({
      consumer_first_name: formData.get("consumer_first_name") as string,
      consumer_last_name: formData.get("consumer_last_name") as string,
      phone_1: selectedNumber,
      phone_2: formData.get("phone_2") as string,
      address: formData.get("address") as string,
      remarks: formData.get("remarks") as string,
      status: "active",
    });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Add to Internal DNC
                  </h2>
                  <p className="text-sm text-gray-600">
                    Add {selectedNumber} to Internal DNC registry
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* First Name */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                  <User className="w-3 h-3 text-blue-600" />
                </div>
                First Name <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="consumer_first_name"
                  required
                  className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400"
                  placeholder="Enter first name"
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                  }}
                />
                <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                  <User className="w-3 h-3 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Last Name */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                  <User className="w-3 h-3 text-blue-600" />
                </div>
                Last Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="consumer_last_name"
                  className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400"
                  placeholder="Enter last name"
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                  }}
                />
                <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                  <User className="w-3 h-3 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Phone Number (Read-only) */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-green-50 flex items-center justify-center">
                  <Phone className="w-3 h-3 text-green-600" />
                </div>
                Phone Number <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={selectedNumber}
                  disabled
                  className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 cursor-not-allowed font-mono text-sm"
                  readOnly
                />
                <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
                  <Phone className="w-3 h-3 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Phone 2 */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                  <Phone className="w-3 h-3 text-blue-600" />
                </div>
                Alternate Phone Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  name="phone_2"
                  className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400"
                  placeholder="Enter alternate phone number"
                />
                <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                  <Phone className="w-3 h-3 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-purple-50 flex items-center justify-center">
                  <MapPin className="w-3 h-3 text-purple-600" />
                </div>
                Address
              </label>
              <div className="relative">
                <textarea
                  name="address"
                  rows={3}
                  maxLength={250}
                  className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400 resize-none"
                  placeholder="Enter address (optional)"
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z0-9\s,#.-]/g, '');
                  }}
                />
                <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                  <MapPin className="w-3 h-3 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-900 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-orange-50 flex items-center justify-center">
                  <MessageSquare className="w-3 h-3 text-orange-600" />
                </div>
                Remarks <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative">
                <textarea
                  name="remarks"
                  required
                  rows={2}
                  maxLength={200}
                  className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-blue-50/30 transition-all duration-200 placeholder-gray-400 resize-none"
                  placeholder="Customer requested to be added to DNC list"
                  defaultValue="Customer requested to be added to DNC list"
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z0-9\s.,!?'-]/g, '');
                  }}
                />
                <div className="absolute left-4 top-3.5 w-5 h-5 rounded-full bg-gray-50 flex items-center justify-center">
                  <MessageSquare className="w-3 h-3 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-8 border-t border-gray-100">
              <Button
                type="button"
                onClick={onClose}
                variant="ghost"
                className="flex-1 px-6 py-3.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg font-medium transition-all duration-200 border border-gray-200 hover:border-gray-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add to IDNC
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
