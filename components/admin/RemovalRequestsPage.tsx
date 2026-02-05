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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import api from "@/services/api";
import { Textarea } from "../ui/textarea";

interface RemovalRequest {
  id: string;
  entry_id: string;
  entry_phone_number: string;
  entry_first_name: string;
  entry_last_name: string;
  requested_by_id: string;
  requested_by_name: string;
  requested_by_email: string;
  agent_notes: string;
  proof_files: Array<{
    id: string;
    name: string;
    size: number;
    type: string;
    url: string;
  }>;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  reviewed_by_id: string | null;
  reviewed_by_name: string | null;
  admin_notes: string | null;
}

interface AdminReviewPanelProps {
  isOpen: boolean;
  request: RemovalRequest | null;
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
  currentUser,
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
      await api.patch(`/dnc/removal-requests/${request.id}`, {
        action,
        admin_id: currentUser.id,
        admin_name: currentUser.name,
        admin_notes: adminNotes.trim(),
      });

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

  if (!isOpen || !request) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Review Removal Request
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Request ID: {request.id}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              className={
                request.status === "pending"
                  ? "bg-yellow-100 text-yellow-800"
                  : request.status === "approved"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }
            >
              {request.status}
            </Badge>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Entry Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Entry Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Name</label>
                  <p className="text-gray-900">
                    {request.entry_first_name} {request.entry_last_name}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Phone Number</label>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {request.entry_phone_number}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-600">Entry ID</label>
                  <p className="text-gray-900 font-mono text-sm">{request.entry_id}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Request Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Request Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Requested By</label>
                  <p className="text-gray-900">{request.requested_by_name}</p>
                  <p className="text-sm text-gray-500">{request.requested_by_email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Requested At</label>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {formatDate(request.created_at)}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">Agent Notes</label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                  <p className="text-gray-900 whitespace-pre-wrap">{request.agent_notes}</p>
                </div>
              </div>

              {request.proof_files.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Proof Documents</label>
                  <div className="mt-2 space-y-2">
                    {request.proof_files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{file.name}</p>
                            <p className="text-xs text-gray-500">
                              {formatFileSize(file.size)} • {file.type}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(file.url, "_blank")}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const a = document.createElement("a");
                              a.href = file.url;
                              a.download = file.name;
                              a.click();
                            }}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Admin Review */}
          {request.status === "pending" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Admin Review
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Admin Notes <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Provide your review decision and any relevant notes..."
                    className="mt-1"
                    rows={4}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Required for rejection, recommended for approval
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={onClose}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleReview("reject")}
                    disabled={loading}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    {loading ? "Processing..." : "Reject Request"}
                  </Button>
                  <Button
                    onClick={() => handleReview("approve")}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {loading ? "Processing..." : "Approve & Remove"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Review History */}
          {request.status !== "pending" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  {request.status === "approved" ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  Review Decision
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Reviewed By</label>
                    <p className="text-gray-900">{request.reviewed_by_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Reviewed At</label>
                    <p className="text-gray-900 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {request.reviewed_at ? formatDate(request.reviewed_at) : "N/A"}
                    </p>
                  </div>
                </div>

                {request.admin_notes && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Admin Notes</label>
                    <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900 whitespace-pre-wrap">{request.admin_notes}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RemovalRequestsPage() {
  const [requests, setRequests] = useState<RemovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<RemovalRequest | null>(null);
  const [reviewPanelOpen, setReviewPanelOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "all",
    search: "",
  });

  const currentUser = {
    id: "admin_1", // This would come from your auth context
    name: "Admin User",
  };

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status !== "all") params.append("status", filters.status);
      if (filters.search) params.append("search", filters.search);

      const response = await api.get(`/dnc/removal-requests?${params.toString()}`);
      setRequests(response.data?.requests || []);
    } catch (error: any) {
      console.error("Failed to fetch requests:", error);
      toast.error(error.message || "Failed to fetch removal requests");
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

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Removal Requests</h1>
        <p className="text-gray-600">Review and manage DNC entry removal requests</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, phone, or agent..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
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
        </CardContent>
      </Card>

      {/* Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>Requests ({requests.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No removal requests found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => {
                    setSelectedRequest(request);
                    setReviewPanelOpen(true);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium text-gray-900">
                          {request.entry_first_name} {request.entry_last_name}
                        </h3>
                        {getStatusBadge(request.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {request.entry_phone_number}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {request.requested_by_name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDate(request.created_at)}
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Review
                    </Button>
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
