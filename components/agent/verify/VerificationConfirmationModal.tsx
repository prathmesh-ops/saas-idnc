"use client";

import { Shield, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VerificationConfirmationModalProps {
  showConfirmationModal: boolean;
  confirmationType: "individual" | "bulk";
  confirmationTerms: boolean;
  pendingVerification: { type: "individual" | "bulk"; numbers?: string[] } | null;
  onCancel: () => void;
  onConfirm: () => void;
  onTermsChange: (checked: boolean) => void;
}

export function VerificationConfirmationModal({
  showConfirmationModal,
  confirmationType,
  confirmationTerms,
  pendingVerification,
  onCancel,
  onConfirm,
  onTermsChange,
}: VerificationConfirmationModalProps) {
  if (!showConfirmationModal) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Verification Confirmation
                </h2>
                <p className="text-sm text-gray-600">
                  {confirmationType === "bulk" ? "Bulk" : "Individual"}{" "}
                  Verification
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Numbers Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-blue-900">
                  Ready to Verify
                </span>
              </div>
              <p className="text-sm text-blue-800">
                {pendingVerification?.numbers?.length || 0} phone number(s)
                will be verified
              </p>
            </div>

            {/* Terms and Conditions */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="confirmationTerms"
                  checked={confirmationTerms}
                  onChange={(e) => onTermsChange(e.target.checked)}
                  className="mt-1 w-5 h-5 text-amber-600 border-amber-300 rounded focus:ring-amber-500 focus:ring-2 cursor-pointer"
                />
                <div className="flex-1">
                  <label
                    htmlFor="confirmationTerms"
                    className="block text-sm font-semibold text-amber-900 cursor-pointer"
                  >
                    Verification Terms & Conditions
                  </label>
                  <div className="text-sm text-amber-800 mt-2 space-y-2">
                    <p>
                      I understand that phone number verification is for
                      reference purposes only and should not be considered
                      as legal advice.
                    </p>
                    <p>
                      I acknowledge that DNC registry information may change
                      frequently and I should verify the current status
                      before making any calls.
                    </p>
                    <p>
                      I confirm that I have the proper authorization to
                      verify these phone numbers and will use the results in
                      compliance with all applicable laws and regulations.
                    </p>
                  </div>
                  <p className="text-xs text-amber-700 mt-3 font-medium">
                    By checking this box, you confirm that you understand
                    and agree to these terms.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            <div className="flex gap-3">
              <Button
                onClick={onCancel}
                variant="ghost"
                className="flex-1 px-4 py-2.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all duration-200"
              >
                Cancel
              </Button>
              <Button
                onClick={onConfirm}
                disabled={!confirmationTerms}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Verification
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
