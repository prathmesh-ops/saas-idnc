"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, AlertTriangle, LogOut, Shield, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import authService from "@/services/authService";
import { needsPasswordReset } from "@/hooks/usePasswordResetGuard";

interface ComplianceUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  notificationData?: any;
  isSessionInvalidated?: boolean;
  setShowComplianceModal?: any;
}

export const ComplianceUpdateModal: React.FC<ComplianceUpdateModalProps> = ({
  isOpen,
  onClose,
  notificationData,
  setShowComplianceModal,
  isSessionInvalidated = false,
}) => {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Add escape key handler
  useEffect(() => {
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        console.log("Escape key pressed");
        closeModal();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscapeKey);
      return () => {
        document.removeEventListener("keydown", handleEscapeKey);
      };
    }
  }, [isOpen, onClose, setShowComplianceModal]);

  const closeModal = () => {
    onClose();
    if (setShowComplianceModal) {
      setShowComplianceModal(false);
    }
  };

  const handleAcceptCompliance = () => {
    // Prevent modal from reopening after redirect
    localStorage.setItem("compliance_popup_suppressed", "true");

    toast.info("Redirecting to terms acceptance...", {
      autoClose: 1500,
    });

    // Close modal immediately
    closeModal();

    // Redirect after a short delay
    setTimeout(() => {
      if (window.location.pathname === "/dnc/agent/terms-acceptance") {
        console.log("Already on terms-acceptance page, just closing modal");
        // Just refresh the page to reload terms
        window.location.reload();
      } else {
        console.log("Now redirecting to terms acceptance");
        router.replace("/dnc/agent/terms-acceptance");
      }
    }, 200);
  };

  const handleLogin = () => {
    // Clear auth tokens
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    // Show toast notification
    toast.info("Redirecting to login page...", {
      position: "top-right",
      autoClose: 2000,
    });

    // Close modal immediately
    closeModal();

    // Redirect to login
    setTimeout(() => {
      router.push("/dnc/login");
    }, 1000);
  };

  const handleLogout = async (e: any) => {
    e.preventDefault();
    setIsLoggingOut(true);
    closeModal();
    try {
      await authService.logout();
      authService.clearAuthData();

      // Redirect after a short delay
      setTimeout(() => {
        router.replace("/dnc/login");
      }, 200);
    } catch (error) {
      authService.clearAuthData();
      toast.error("Error during logout", {
        position: "top-right",
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleRefresh = () => {
    // Force page refresh to check compliance status
    window.location.reload();
  };

  // Check if popup should be suppressed
  useEffect(() => {
    if (isOpen) {
      const shouldSuppress = localStorage.getItem('compliance_popup_suppressed') === 'true';
      const isOnCompliancePage = window.location.pathname === '/dnc/agent/terms-acceptance';
      const isOnChangePasswordPage = window.location.pathname === '/dnc/change-password';

      if (shouldSuppress || isOnCompliancePage || isOnChangePasswordPage || needsPasswordReset()) {
        // Clear suppression flag
        localStorage.removeItem('compliance_popup_suppressed');
        closeModal();
      }
    }
  }, [isOpen, onClose, setShowComplianceModal]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative animate-fadeIn"
        onClick={(e) => {
          // Prevent backdrop click handler from firing when clicking inside modal
          e.stopPropagation();
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              Compliance Update
            </h3>
            <p className="text-sm text-gray-600">Action Required</p>
          </div>
        </div>

        {/* Content */}
        <div className="mb-6">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900 mb-1">
                  Terms and conditions have been updated
                </p>
                <p className="text-sm text-gray-600">
                  {notificationData?.notification?.body ||
                    "Please review and accept the updated terms to continue using the service."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-700">
              To ensure compliance and maintain access to your account:
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                Review the updated terms and conditions
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                Accept the new compliance requirements
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                Re-authenticate your account if needed
              </li>
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleAcceptCompliance}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-4 rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Shield className="w-4 h-4" />
            Review Terms & Conditions
          </button>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className="w-4 h-4" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            This is a security measure to protect your account and ensure
            compliance
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};
