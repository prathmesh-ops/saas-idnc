"use client";

import { useState, useEffect, memo } from 'react';
import { toast } from 'react-toastify';
import { X, Trash2, AlertTriangle, User } from 'lucide-react';
import { SubAdmin } from '@/types/permissions';
import subAdminService from '@/services/subAdminService';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  subAdmin: SubAdmin | null;
  onSuccess: () => void;
}

const DeleteConfirmModal = memo(function DeleteConfirmModal({ 
  isOpen, 
  onClose, 
  subAdmin, 
  onSuccess 
}: DeleteConfirmModalProps) {
  const [loading, setLoading] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setConfirmText('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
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
  }, [isOpen, onClose]);

  const handleDelete = async () => {
    if (!subAdmin) return;

    try {
      setLoading(true);
      await subAdminService.deleteSubAdmin(subAdmin.id);
      toast.success('Sub-admin deleted successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete sub-admin');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !subAdmin) return null;

  const isConfirmValid = confirmText === 'DELETE';

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity" />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Delete Sub-Admin</h2>
                  <p className="text-sm text-white/80">This action cannot be undone</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Warning Alert */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">Warning</h3>
                  <p className="text-sm text-red-700">
                    You are about to permanently delete this sub-admin account. All associated data and permissions will be removed.
                  </p>
                </div>
              </div>
            </div>

            {/* Sub-Admin Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold">
                  {subAdmin.first_name?.[0]}{subAdmin.last_name?.[0]}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {subAdmin.first_name} {subAdmin.last_name}
                  </h4>
                  <p className="text-sm text-gray-500">{subAdmin.email}</p>
                  <p className="text-xs text-gray-400">Role: {subAdmin.role_name}</p>
                </div>
              </div>
            </div>

            {/* Confirmation Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type <span className="font-mono bg-gray-100 px-2 py-1 rounded">DELETE</span> to confirm:
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  confirmText && !isConfirmValid ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Type DELETE to confirm"
              />
              {confirmText && !isConfirmValid && (
                <p className="mt-1 text-sm text-red-600">Please type DELETE exactly as shown</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={!isConfirmValid || loading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                {loading ? 'Deleting...' : 'Delete Sub-Admin'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
});

export default DeleteConfirmModal;
