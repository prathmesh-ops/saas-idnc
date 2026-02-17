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
    RefreshCcw,
    X,
    ChevronDown,
    ChevronUp,
    ListTodo,
} from "lucide-react";
import { AgentLayout } from "@/components/agent/AgentLayout";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import dncInternalService from "@/services/dncInternalService";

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

export default function AgentDeactivationRequestsPage() {
    const [requests, setRequests] = useState<DeactivationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<DeactivationRequest | null>(null);
    const [detailsPanelOpen, setDetailsPanelOpen] = useState(false);
    const [filters, setFilters] = useState({
        status: "all",
        search: "",
        searchType: "name",
        startDate: "",
        endDate: "",
    });
    const [filtersCollapsed, setFiltersCollapsed] = useState(true);

    const [statistics, setStatistics] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
    });

    useEffect(() => {
        fetchRequests();
    }, [filters]);

    const fetchRequests = async () => {
        try {
            setLoading(true);

            // Fetch filtered requests for display
            const response = await dncInternalService.getMyDeactivationRequests(filters);
            const data = response.data?.requests || response.data || response || [];
            setRequests(data);

            // Fetch ALL requests (unfiltered) for statistics
            const allRequestsResponse = await dncInternalService.getMyDeactivationRequests({ status: 'all', search: '' });
            const allData = allRequestsResponse.data?.requests || allRequestsResponse.data || allRequestsResponse || [];

            // Calculate statistics from ALL requests
            const stats = allData.reduce((acc: any, req: DeactivationRequest) => {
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

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString() + " " +
            new Date(dateString).toLocaleTimeString();
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const activeFilterCount = [
        filters.search,
        filters.startDate,
        filters.endDate,
        filters.status !== 'all' ? filters.status : null,
    ].filter(Boolean).length;

    return (
        <AgentLayout
            title="My Deactivation Requests"
            subtitle="Track the status of your DNC entry deactivation requests"
            activeView="deactivation-requests"
        >
            <div className="space-y-6 animate-fade-in">
                {/* Header with Refresh Button */}
                <div className="flex items-center justify-end gap-2">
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

                {/* Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        title="Total Requests"
                        value={statistics.total}
                        icon={FileText}
                        trend="neutral"
                        gradient="from-blue-500 to-blue-600"
                    />
                    <StatCard
                        title="Pending Review"
                        value={statistics.pending}
                        icon={Clock}
                        trend="neutral"
                        gradient="from-amber-500 to-amber-600"
                    />
                    <StatCard
                        title="Approved"
                        value={statistics.approved}
                        icon={CheckCircle}
                        trend="up"
                        gradient="from-emerald-500 to-emerald-600"
                    />
                    <StatCard
                        title="Rejected"
                        value={statistics.rejected}
                        icon={XCircle}
                        trend="down"
                        gradient="from-rose-500 to-rose-600"
                    />
                </div>

                {/* Filters */}
                <Card className="border-none shadow-sm bg-gray-50/50">
                    <button
                        onClick={() => setFiltersCollapsed(!filtersCollapsed)}
                        className="w-full px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-100/50 transition-colors rounded-t-lg"
                    >
                        <div className="flex items-center gap-3">
                            <Filter className="w-5 h-5 text-gray-600" />
                            <span className="font-semibold text-gray-900">Filters & Search</span>
                            {activeFilterCount > 0 && (
                                <Badge variant="secondary" className="bg-blue-100 text-blue-700 font-semibold">
                                    {activeFilterCount} active
                                </Badge>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            {activeFilterCount > 0 && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setFilters({
                                            search: "",
                                            searchType: "name",
                                            startDate: "",
                                            endDate: "",
                                            status: "all",
                                        });
                                    }}
                                    className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md border border-border hover:bg-muted transition-colors"
                                >
                                    Clear All
                                </button>
                            )}
                            <div className="p-1 rounded-md hover:bg-muted transition-colors">
                                {filtersCollapsed ? (
                                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                                ) : (
                                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                                )}
                            </div>
                        </div>
                    </button>

                    <div
                        className={`transition-all duration-300 ease-in-out ${filtersCollapsed
                            ? "max-h-0 overflow-hidden"
                            : "max-h-[1000px] overflow-visible"
                            }`}
                    >
                        <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* Search Field with Type Selector */}
                                <div className="lg:col-span-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-2 uppercase tracking-wider">
                                        <Search className="w-3.5 h-3.5 inline mr-1" />
                                        SEARCH
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
                                            <Select
                                                value={filters.searchType}
                                                onValueChange={(value) => setFilters(prev => ({ ...prev, searchType: value, search: "" }))}
                                            >
                                                <SelectTrigger className="w-16 h-8 text-xs bg-transparent border-none outline-none cursor-pointer text-muted-foreground hover:text-primary transition-colors p-0 shadow-none focus:ring-0">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="name">Name</SelectItem>
                                                    <SelectItem value="phone">Phone</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <div className="w-px h-3 bg-border mx-1" />
                                            {filters.searchType === "name" ? (
                                                <User className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            ) : (
                                                <Phone className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            )}
                                        </div>
                                        <Input
                                            type="text"
                                            value={filters.search}
                                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                            placeholder={filters.searchType === "phone" ? "xxx-xxx-xxxx" : "Search..."}
                                            className="w-full pl-28 pr-4 bg-white border-gray-200 focus:ring-blue-500 focus:border-blue-500 transition-all rounded-lg"
                                        />
                                    </div>
                                </div>

                                {/* Start Date */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 uppercase tracking-wider">
                                        <Calendar className="w-3.5 h-3.5 inline mr-1" />
                                        START DATE
                                    </label>
                                    <Input
                                        type="date"
                                        value={filters.startDate}
                                        onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                                        className="bg-white border-gray-200 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* End Date */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 uppercase tracking-wider">
                                        <Calendar className="w-3.5 h-3.5 inline mr-1" />
                                        END DATE
                                    </label>
                                    <Input
                                        type="date"
                                        value={filters.endDate}
                                        onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                                        className="bg-white border-gray-200 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* Status Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2 uppercase tracking-wider">
                                        <Filter className="w-3.5 h-3.5 inline mr-1" />
                                        STATUS
                                    </label>
                                    <Select
                                        value={filters.status}
                                        onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                                    >
                                        <SelectTrigger className="bg-white border-gray-200">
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
                    </div>
                </Card>

                {/* Requests List */}
                <Card className="border-none shadow-md overflow-hidden bg-white/80 backdrop-blur-md">
                    <CardHeader className="border-b bg-gray-50/30">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg font-semibold flex items-center gap-2">
                                <ListTodo className="h-5 w-5 text-blue-600" />
                                Request History ({requests.length})
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
                                <p className="text-gray-500 font-medium">Fetching your deactivation requests...</p>
                            </div>
                        ) : requests.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                                <div className="bg-gray-100 p-4 rounded-full mb-4">
                                    <FileText className="h-10 w-10" />
                                </div>
                                <p className="text-lg font-medium">No deactivation requests found</p>
                                <p className="text-sm">Your submitted requests will appear here</p>
                            </div>) : (
                            <div className="divide-y divide-gray-100">
                                {requests.map((request, index) => (
                                    <div
                                        key={request.id}
                                        className="group p-4 hover:bg-blue-50/50 transition-all duration-300 cursor-pointer animate-fade-in"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                        onClick={() => {
                                            setSelectedRequest(request);
                                            setDetailsPanelOpen(true);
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

                                                    {/* Date - Hidden on small screens */}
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

                                                    {/* Admin Notes Preview - Hidden on small screens */}
                                                    {request.admin_notes && (
                                                        <div className="hidden lg:flex items-center gap-2 text-xs text-gray-600 max-w-[200px]">
                                                            <AlertCircle className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                            <span className="truncate italic">{request.admin_notes}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                {getStatusBadge(request.status)}
                                                <div className="hidden sm:block">
                                                    <Button variant="secondary" size="sm" className="h-8 bg-blue-600 text-white hover:bg-blue-700 text-xs px-3">
                                                        View Details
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

                {/* Details Panel */}
                {detailsPanelOpen && selectedRequest && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b bg-gray-50/50">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${selectedRequest.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                                        selectedRequest.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                                            'bg-red-100 text-red-600'
                                        }`}>
                                        <AlertCircle className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Request Details</h2>
                                        <p className="text-sm text-gray-500 mt-1 font-mono">ID: {selectedRequest.id}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    {getStatusBadge(selectedRequest.status)}
                                    <Button variant="ghost" size="sm" onClick={() => setDetailsPanelOpen(false)} className="rounded-full h-8 w-8 p-0">
                                        <X className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {/* Admin Response - SHOWN FIRST */}
                                {selectedRequest.status !== 'pending' && (
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-2">
                                            <AlertCircle className="h-4 w-4" />
                                            Admin Response
                                        </h3>
                                        <div className={`rounded-xl p-5 border-2 shadow-lg ${selectedRequest.status === 'approved' ? 'border-emerald-500 bg-emerald-50/30' : 'border-rose-500 bg-rose-50/30'}`}>
                                            <div className="flex items-center gap-2 mb-3">
                                                {selectedRequest.status === 'approved' ? (
                                                    <CheckCircle className="h-6 w-6 text-emerald-600" />
                                                ) : (
                                                    <XCircle className="h-6 w-6 text-rose-600" />
                                                )}
                                                <span className="text-lg font-bold text-gray-900">
                                                    Request {selectedRequest.status === 'approved' ? 'Approved' : 'Rejected'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3 flex items-center gap-1">
                                                <Clock className="h-4 w-4" />
                                                Reviewed on {selectedRequest.reviewed_at ? formatDate(selectedRequest.reviewed_at) : 'N/A'}
                                            </p>
                                            {selectedRequest.admin_notes ? (
                                                <div className="mt-4 p-4 bg-white rounded-lg border">
                                                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Admin Notes:</label>
                                                    <p className="text-base text-gray-800 leading-relaxed">{selectedRequest.admin_notes}</p>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-gray-500 italic mt-2">No notes provided by admin</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Entry Details */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">DNC Entry Information</h3>
                                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                                        <div>
                                            <label className="text-xs font-medium text-gray-500 uppercase">Consumer Name</label>
                                            <p className="text-lg font-semibold text-gray-900">{selectedRequest.entry_first_name} {selectedRequest.entry_last_name}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-gray-500 uppercase">Phone Number</label>
                                            <p className="text-lg font-mono text-blue-600 font-semibold">{selectedRequest.entry_phone_number}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium text-gray-500 uppercase">Submitted On</label>
                                            <p className="text-sm text-gray-700">{formatDate(selectedRequest.created_at)}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Proof Files */}
                                {selectedRequest.proof_files && selectedRequest.proof_files.length > 0 && (
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Proof Documents ({selectedRequest.proof_files.length})</h3>
                                        <div className="grid grid-cols-1 gap-2">
                                            {selectedRequest.proof_files.map((file) => (
                                                <div
                                                    key={file.id}
                                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border hover:border-blue-300 transition-all"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <FileText className="h-5 w-5 text-blue-600" />
                                                        <div>
                                                            <p className="text-sm font-semibold text-gray-900">{file.name}</p>
                                                            <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-1">
                                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => window.open(file.url, "_blank")}>
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => {
                                                            const a = document.createElement("a");
                                                            a.href = file.url;
                                                            a.download = file.name;
                                                            a.click();
                                                        }}>
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* My Submission Notes - Minimized */}
                                <div className="space-y-2 pt-2 border-t">
                                    <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider">My Submission Notes</h3>
                                    <div className="bg-gray-50/50 rounded-lg p-3">
                                        <p className="text-sm text-gray-600 whitespace-pre-wrap">{selectedRequest.agent_notes}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AgentLayout>
    );
}
