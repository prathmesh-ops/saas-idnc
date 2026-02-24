"use client";

import { useState, useEffect } from "react";
import {
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Download,
  Eye,
  AlertCircle,
  User,
  Phone,
  Calendar,
  Filter,
  Search,
  TrendingUp,
  ShieldCheck,
  ShieldAlert,
  ListTodo,
  RefreshCcw,
  X,
  Edit,
} from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import api from "@/services/api";
import { Textarea } from "../ui/textarea";
import dncInternalService from "@/services/dncInternalService";
import authService from "@/services/authService";

interface ProofFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

interface DeactivationRequest {
  id: string;
  entry_id: string;
  organization_id: string;
  requested_by: string;
  requested_by_name: string;
  requested_by_email: string;
  agent_notes: string;
  status: string;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  entry_phone_number: string;
  entry_first_name: string;
  entry_last_name: string;
  proof_files: ProofFile[];
}

const getStatusBadge = (status: string) => {
  const variants = {
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    approved: "bg-emerald-100 text-emerald-700 border-emerald-200",
    rejected: "bg-rose-100 text-rose-700 border-rose-200",
  };
  return (
    <Badge className={`${variants[status as keyof typeof variants]} border font-medium px-2.5 py-0.5 uppercase shadow-sm`}>
      {status.toUpperCase()}
    </Badge>
  );
};

interface AdminReviewPanelProps {
  isOpen: boolean;
  request: DeactivationRequest | null;
  onClose: () => void;
  onReviewComplete: () => void;
  currentUser: {
    id: string;
    name: string;
  };
}

function AdminReviewPanel({
  isOpen,
  request,
  onClose,
  onReviewComplete,
}: AdminReviewPanelProps) {
  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (request) {
      setAdminNotes(request.admin_notes || "");
    }
  }, [request]);

  const handleReview = async (action: "approve" | "reject") => {
    if (!request) return;

    if (action === "reject" && !adminNotes.trim()) {
      toast.error("Please provide admin notes when rejecting a request");
      return;
    }

    setLoading(true);
    try {
      await dncInternalService.reviewDeactivationRequest(
        parseInt(request.id, 10),
        action === "approve" ? "approved" : "rejected",
        adminNotes.trim()
      );

      toast.success(`Request ${action}d successfully`);
      onReviewComplete();
      onClose();
    } catch (error: any) {
      console.error("Review error:", error);
      toast.error(error.message || `Failed to ${action} request`);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handleDownloadProof = async (file: ProofFile) => {
    try {
      const response = await fetch(file.url, { credentials: "include" });
      if (!response.ok) {
        throw new Error("Failed to download file");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      window.open(file.url, "_blank", "noopener,noreferrer");
    }
  };

  if (!isOpen || !request) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${request.status === 'pending' ? 'bg-amber-100 text-amber-600' :
              request.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                'bg-red-100 text-red-600'
              }`}>
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 leading-none">Review Deactivation Request</h2>
              <p className="text-sm text-gray-500 mt-1.5 font-mono">ID: {request.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {getStatusBadge(request.status)}
            <Button variant="ghost" size="sm" onClick={onClose} className="rounded-full h-8 w-8 p-0">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Entry Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <User className="h-4 w-4" />
                DNC Entry Information
              </h3>
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Consumer Name</label>
                  <p className="text-lg font-semibold text-gray-900">{request.entry_first_name} {request.entry_last_name}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Phone Number</label>
                  <p className="text-lg font-mono text-blue-600 font-semibold">{request.entry_phone_number}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Original Entry ID</label>
                  <p className="text-sm font-mono text-gray-600">#{request.entry_id}</p>
                </div>
              </div>
            </div>

            {/* Request Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Submission Details
              </h3>
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Requested By</label>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                      {request.requested_by_name?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{request.requested_by_name}</p>
                      <p className="text-xs text-gray-500">{request.requested_by_email}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">Submission Date</label>
                  <p className="text-sm font-medium text-gray-900 flex items-center gap-2 mt-1">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    {formatDate(request.created_at)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Agent Notes & Proof
            </h3>
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 space-y-6">
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase">Reasoning / Notes</label>
                <div className="mt-2 p-4 bg-white rounded-lg border border-gray-100 min-h-[80px]">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{request.agent_notes}</p>
                </div>
              </div>

              {request.proof_files && request.proof_files.length > 0 && (
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase block mb-3">Attached Proof Documents</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {request.proof_files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all group"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="bg-blue-50 p-2 rounded-md group-hover:bg-blue-100 transition-colors">
                            <FileText className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
                            <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => window.open(file.url, "_blank")}
                          >
                            <Eye className="h-4 w-4 text-gray-400" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              const a = document.createElement("a");
                              a.href = file.url;
                              a.download = file.name;
                              a.click();
                            }}
                          >
                            <Download className="h-4 w-4 text-gray-400" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Admin Action Area */}
          {request.status === "pending" ? (
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Edit className="h-4 w-4 text-blue-600" />
                Your Review Decision
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Admin Notes <span className="text-gray-400 text-xs">(Required for rejection)</span>
                  </label>
                  <Textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Enter your reasoning for approval or rejection..."
                    className="mt-2 min-h-[120px] focus:ring-2 focus:ring-blue-500/20 border-gray-200"
                  />
                </div>
                <div className="flex items-center justify-end gap-3 bg-gray-50 p-4 rounded-xl">
                  <Button
                    variant="ghost"
                    onClick={onClose}
                    disabled={loading}
                    className="hover:bg-gray-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleReview("reject")}
                    disabled={loading}
                    className="bg-white border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 border"
                  >
                    Reject Request
                  </Button>
                  <Button
                    onClick={() => handleReview("approve")}
                    disabled={loading}
                    className="bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20 px-8 font-semibold"
                  >
                    {loading ? "Approving..." : "Approve & Mark Entry INACTIVE"}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-6 border-2 border-dashed border-gray-200">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-full ${request.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                  {request.status === 'approved' ? <CheckCircle className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                </div>
                <div className="space-y-4 flex-1">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Request {request.status === 'approved' ? 'Approved' : 'Rejected'}</h4>
                    <p className="text-sm text-gray-500 font-medium">Reviewed on {request.reviewed_at ? formatDate(request.reviewed_at) : 'N/A'}</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-1 h-full ${request.status === 'approved' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Reviewer Notes</label>
                    <p className="mt-2 text-gray-700 italic leading-relaxed">{request.admin_notes || "No notes provided by reviewer."}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DeactivationRequestsPage() {
  const [requests, setRequests] = useState<DeactivationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<DeactivationRequest | null>(null);
  const [reviewPanelOpen, setReviewPanelOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "all",
    search: "",
  });

  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const currentUser = {
    id: authService.getCurrentUser()?.id || "admin_1",
    name: `${authService.getCurrentUser()?.first_name || ""} ${authService.getCurrentUser()?.last_name || ""}`.trim() || "Admin User",
  };

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await dncInternalService.getDeactivationRequests(filters);
      const data = response.data?.requests || response.data || response || [];
      setRequests(data);

      // Calculate statistics
      const stats = data.reduce((acc: any, req: DeactivationRequest) => {
        acc.total++;
        if (req.status === 'pending') acc.pending++;
        else if (req.status === 'approved') acc.approved++;
        else if (req.status === 'rejected') acc.rejected++;
        return acc;
      }, { total: 0, pending: 0, approved: 0, rejected: 0 });

      setStatistics(stats);
    } catch (error: any) {
      console.error("Failed to fetch requests:", error);
      toast.error(error.message || "Failed to fetch deactivation requests");
    } finally {
      setLoading(false);
    }
  };

  const handleReviewComplete = () => {
    fetchRequests();
    setSelectedRequest(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString() + " " +
      new Date(dateString).toLocaleTimeString();
  };


  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Deactivation Requests</h1>
          <p className="text-gray-500 mt-1">Review and manage DNC entry deactivation requests submitted by agents</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={fetchRequests}
            className="group"
            disabled={loading}
          >
            <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Requests"
          value={statistics.total}
          icon={FileText}
          gradient="from-blue-600 to-indigo-700"
        />
        <StatCard
          title="Pending Review"
          value={statistics.pending}
          icon={Clock}
          gradient="from-amber-500 to-orange-600"
        />
        <StatCard
          title="Approved"
          value={statistics.approved}
          icon={ShieldCheck}
          gradient="from-emerald-500 to-teal-600"
        />
        <StatCard
          title="Rejected"
          value={statistics.rejected}
          icon={ShieldAlert}
          gradient="from-rose-500 to-red-600"
        />
      </div>

      {/* Filters */}
      <Card className="border-none shadow-sm bg-gray-50/50">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, phone, or agent..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10 bg-white border-gray-200 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="w-full md:w-48">
                <Select
                  value={filters.status}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="bg-white border-gray-200">
                    <Filter className="h-4 w-4 mr-2 text-gray-400" />
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <Card className="border-none shadow-md overflow-hidden bg-white/80 backdrop-blur-md">
        <CardHeader className="border-b bg-gray-50/30">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <ListTodo className="h-5 w-5 text-blue-600" />
              Requests ({requests.length})
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
              <p className="text-gray-500 font-medium">Fetching deactivation requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <div className="bg-gray-100 p-4 rounded-full mb-4">
                <FileText className="h-10 w-10" />
              </div>
              <p className="text-lg font-medium">No deactivation requests found</p>
              <p className="text-sm">Try adjusting your filters or search term</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {requests.map((request, index) => (
                <div
                  key={request.id}
                  className="group p-4 hover:bg-blue-50/50 transition-all duration-300 cursor-pointer animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => {
                    setSelectedRequest(request);
                    setReviewPanelOpen(true);
                  }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="bg-blue-50 p-2 rounded-lg shrink-0">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>

                      <div className="flex items-center gap-6 flex-1 min-w-0">
                        {/* Consumer Info */}
                        <div className="min-w-[140px] max-w-[200px]">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {request.entry_first_name} {request.entry_last_name}
                          </h3>
                          <p className="text-[11px] text-gray-500 flex items-center gap-1 font-mono">
                            <Phone className="h-3 w-3" />
                            {request.entry_phone_number}
                          </p>
                        </div>

                        {/* Requested By - Hidden on small screens */}
                        <div className="hidden lg:flex items-center gap-2 text-xs text-gray-600 min-w-[150px]">
                          <User className="h-3.5 w-3.5 text-gray-400" />
                          <span className="truncate">
                            By <span className="font-medium text-gray-900">{request.requested_by_name}</span>
                          </span>
                        </div>

                        {/* Date - Hidden on semi-small screens */}
                        <div className="hidden md:flex items-center gap-2 text-xs text-gray-500 min-w-[140px]">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          <span className="truncate">{formatDate(request.created_at)}</span>
                        </div>

                        {/* Attached Files */}
                        {request.proof_files && request.proof_files.length > 0 && (
                          <div className="hidden xl:flex items-center gap-1.5 text-xs text-blue-600 font-medium">
                            <FileText className="h-3.5 w-3.5" />
                            <span>{request.proof_files.length} files</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {getStatusBadge(request.status)}
                      <div className="hidden sm:block">
                        <Button variant="secondary" size="sm" className="h-8 bg-blue-600 text-white hover:bg-blue-700 text-xs px-3">
                          Review
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Admin Review Panel */}
      <AdminReviewPanel
        isOpen={reviewPanelOpen}
        request={selectedRequest}
        onClose={() => {
          setReviewPanelOpen(false);
          setSelectedRequest(null);
        }}
        onReviewComplete={handleReviewComplete}
        currentUser={currentUser}
      />
    </div>
  );
}
