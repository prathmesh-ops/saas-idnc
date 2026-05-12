import { memo } from "react";
import { X, User, Phone, Activity, FileText, Clock, Eye } from "lucide-react";
import { DNCEntry } from "@/types/dnc";

interface ViewEntryModalProps {
  entry: DNCEntry | null;
  onClose: () => void;
}

function ViewEntryModal({ entry, onClose }: ViewEntryModalProps) {
  if (!entry) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-white to-[#F8F9FA] [scrollbar-width:none] h-[90vh] overflow-y-auto border border-[#1F56A3]/20 rounded-3xl max-w-2xl w-full p-8 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#1F56A3]/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-2xl shadow-lg">
              <Eye className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-[#192B42] to-[#1F56A3] bg-clip-text text-transparent">
                Entry Details
              </h2>
              <p className="text-sm text-[#7A7B7B] mt-1">
                Complete DNC entry information
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 hover:bg-[#1F56A3]/10 rounded-xl transition-all duration-200 group"
          >
            <X className="h-6 w-6 text-[#7A7B7B] group-hover:text-[#BA2C2C] transition-colors" />
          </button>
        </div>

        {/* Content Sections */}
        <div className="space-y-6">
          {/* Consumer Information Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-[#FFC20E] to-[#1F56A3] rounded-xl">
                <User className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-[#192B42]">
                Consumer Information
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                  Full Name
                </p>
                <p className="text-lg font-semibold text-[#192B42] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                  {entry.consumer_first_name} {entry.consumer_last_name}
                </p>
              </div>
              {entry.address && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                    Address
                  </p>
                  <p className="text-sm text-[#7A7B7B] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                    {entry.address}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Contact Information Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                <Phone className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-[#192B42]">
                Contact Information
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                  Primary Phone
                </p>
                <p className="text-lg font-mono font-semibold text-[#1F56A3] bg-[#1F56A3]/10 px-4 py-2 rounded-lg border border-[#1F56A3]/30">
                  {entry.phone_1}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                  Secondary Phone
                </p>
                <p className="text-lg font-mono font-semibold text-[#1F56A3] bg-[#1F56A3]/10 px-4 py-2 rounded-lg border border-[#1F56A3]/30">
                  {entry.phone_2 || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Status Information Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-[#BA2C2C] to-[#1F56A3] rounded-xl">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-[#192B42]">
                Status Information
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                  Current Status
                </p>
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold shadow-md ${
                      entry.status === "active"
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white"
                        : entry.status === "inactive"
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white"
                        : "bg-gradient-to-r from-red-500 to-red-600 text-white"
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full bg-white animate-pulse`}></div>
                    {entry.status
                      ? entry.status.charAt(0).toUpperCase() +
                        entry.status.slice(1)
                      : "Unknown"}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                  Added By
                </p>
                <p className="text-lg font-semibold text-[#192B42] bg-[#F8F9FA] px-4 py-2 rounded-lg">
                  {entry.created_by_name}
                </p>
              </div>
            </div>
          </div>

          {/* Remarks Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-[#FFC20E] to-[#BA2C2C] rounded-xl">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-[#192B42]">
                Remarks
              </h3>
            </div>
            <div className="bg-gradient-to-br from-[#F8F9FA] to-white rounded-xl p-4 border border-[#1F56A3]/20">
              <p className="text-[#7A7B7B] leading-relaxed">
                {entry.remarks ? entry.remarks : "N/A"}
              </p>
            </div>
          </div>

          {/* Timestamp Information Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#1F56A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-[#192B42]">
                Timestamp Information
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                  Created At
                </p>
                <p className="text-sm font-medium text-[#7A7B7B] bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                  {entry.created_at
                    ? new Date(entry.created_at).toLocaleString()
                    : "N/A"}
                </p>
              </div>
              {entry.updated_at && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                    Updated At
                  </p>
                  <p className="text-sm font-medium text-[#7A7B7B] bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                    {entry.updated_at
                      ? new Date(entry.updated_at).toLocaleString()
                      : "Never Updated"}
                  </p>
                </div>
              )}
              {entry.removed_at && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7B7B]">
                    Removed At
                  </p>
                  <p className="text-sm font-medium text-[#7A7B7B] bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                    {new Date(entry.removed_at).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Close Button */}
        <div className="mt-8 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-4 bg-gradient-to-r from-[#1F56A3] to-[#192B42] hover:from-[#1F56A3]/80 hover:to-[#192B42]/80 text-white rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(ViewEntryModal);
