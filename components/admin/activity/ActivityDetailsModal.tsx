import { memo } from "react";
import { X, User, Activity, Clock, Calendar, Database } from "lucide-react";
import React from "react";

interface ActivityLog {
  _id: string;
  organizationId: number;
  userId: number;
  userName: string;
  userEmail: string;
  userRole: string;
  activityType: string;
  module: string;
  targetType: string;
  targetId: string;
  description: string;
  status: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
  updatedAt: string;
}

interface ActivityDetailsModalProps {
  selectedActivity: ActivityLog | null;
  onClose: () => void;
  getActivityIcon: (activityType: string) => any;
  getActivityColor: (activityType: string) => string;
}

function ActivityDetailsModal({
  selectedActivity,
  onClose,
  getActivityIcon,
  getActivityColor,
}: ActivityDetailsModalProps) {
  if (!selectedActivity) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/50 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300 slide-in-from-bottom-4">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-50" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-xl" />

        {/* Modal Header */}
        <div className="relative p-8 border-b border-slate-200/50 bg-gradient-to-r from-primary/8 via-primary/5 to-transparent">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`relative w-12 h-12 ${getActivityColor(selectedActivity.activityType)} rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-200`}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl" />
                {React.createElement(getActivityIcon(selectedActivity.activityType), { className: "w-6 h-6 relative z-10" })}
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                  Activity Details
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold capitalize">
                    {selectedActivity.activityType}
                  </span>
                  <span className="text-slate-500 text-sm">•</span>
                  <span className="text-slate-600 text-sm uppercase">
                    {selectedActivity.module
                      ?.replace(/_/g, " ")
                      .replace(/\b\w/g, (char) => char.toUpperCase())}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-slate-200/50 rounded-xl transition-all duration-200 group"
            >
              <X className="w-5 h-5 text-slate-500 group-hover:text-slate-700 transition-colors" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="relative p-8 space-y-8 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* User Information Card */}
          <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">User Information</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</label>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">
                      {selectedActivity.userName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{selectedActivity.userName}</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</label>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-xs">✉</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 truncate">{selectedActivity.userEmail}</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</label>
                <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <span className="text-sm font-medium text-purple-700 capitalize">{selectedActivity.userRole}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">User ID</label>
                <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <span className="text-sm font-mono text-slate-700">{selectedActivity.userId}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Details Card */}
          <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Activity Details</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Activity Type</label>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  {React.createElement(getActivityIcon(selectedActivity.activityType), { className: "w-4 h-4 text-primary flex-shrink-0" })}
                  <span className="text-sm font-medium text-primary capitalize">{selectedActivity.activityType}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Module</label>
                <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 capitalize">{selectedActivity.module}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Type</label>
                <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <span className="text-sm font-medium text-blue-700 capitalize">{selectedActivity.targetType}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target ID</label>
                <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <span className="text-sm font-mono text-slate-700">{selectedActivity.targetId}</span>
                </div>
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</label>
                <div className="p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <p className="text-sm text-slate-700 leading-relaxed">{selectedActivity.description}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Status & Timing Card */}
          <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Status & Timing</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</label>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <div className={`w-2 h-2 rounded-full animate-pulse flex-shrink-0 ${selectedActivity.status === "success"
                    ? "bg-emerald-500"
                    : "bg-red-500"
                    }`} />
                  <span className={`px-3 py-1 rounded-lg border text-sm font-medium capitalize ${selectedActivity.status === "success"
                    ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                    : "text-red-700 bg-red-50 border-red-200"
                    }`}>
                    {selectedActivity.status}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Organization ID</label>
                <div className="flex items-center p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <span className="text-sm font-medium text-indigo-700">{selectedActivity.organizationId}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Created At</label>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <Calendar className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span className="text-sm font-medium text-blue-700">
                    {new Date(selectedActivity.createdAt).toLocaleString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</label>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <Clock className="w-4 h-4 text-slate-600 flex-shrink-0" />
                  <span className="text-sm font-medium text-slate-700">
                    {new Date(selectedActivity.updatedAt).toLocaleString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Details Card */}
          <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
                <Database className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Technical Details</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Activity ID</label>
                <div className="p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <p className="text-xs font-mono text-slate-600 break-all">{selectedActivity._id}</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">IP Address</label>
                <div className="p-3 bg-gradient-to-r from-slate-50 to-white border border-slate-200 rounded-lg">
                  <p className="text-sm font-medium text-slate-700">{selectedActivity.ipAddress || "Not available"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="relative p-6 border-t border-slate-200/50 bg-gradient-to-r from-slate-50/50 to-transparent">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-slate-100 to-slate-50 hover:from-slate-200 hover:to-slate-100 text-slate-700 rounded-xl font-medium transition-all duration-200 hover:shadow-md border border-slate-200/50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(ActivityDetailsModal);
