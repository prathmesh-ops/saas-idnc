"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Filter, RotateCcw, Download, Eye, Edit, Trash2, FileSpreadsheet, Calendar, TrendingUp, X, CheckCircle, Power, Phone, User, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../BrandingContext";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { UserSidebar } from "@/components/user-sidebar";
import { StatCard } from "@/components/admin/stat-card";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";

interface DNCEntry {
  id: string;
  organization_id: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string | null;
  address: string | null;
  remarks: string;
  status: "active" | "inactive";
  created_by: string;
  created_at: string;
  updated_at: string;
  removed_at: string | null;
  removed_by: string | null;
  created_by_name: string;
  created_by_email: string;
}

interface Statistics {
  total: number;
  active: number;
  removed: number;
  recentAdditions: number;
  thisWeek: number;
  thisMonth: number;
}

export default function MyEntriesPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const { branding } = useBranding();
  const [activeView, setActiveView] = useState("entries");
  const [entries, setEntries] = useState<DNCEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<DNCEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [agentFilter, setAgentFilter] = useState("All Agents");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toggleStatusId, setToggleStatusId] = useState<string | null>(null);
  const [viewEntry, setViewEntry] = useState<DNCEntry | null>(null);
  const [editEntry, setEditEntry] = useState<DNCEntry | null>(null);
  const [editFormData, setEditFormData] = useState({
    consumer_first_name: "",
    consumer_last_name: "",
    phone_1: "",
    phone_2: "",
    address: "",
    remarks: ""
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    active: 0,
    removed: 0,
    recentAdditions: 0,
    thisWeek: 0,
    thisMonth: 0,
  });

  useEffect(() => {
    fetchEntries();
  }, [searchQuery, agentFilter, statusFilter, startDate, endDate]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      // Build query parameters
      const params: any = {
        page: 1,
        limit: 50,
      };

      // Add search filter
      if (searchQuery) {
        params.search = searchQuery;
      }

      // Add agent filter
      if (agentFilter && agentFilter !== "All Agents") {
        params.agentId = agentFilter;
      }

      // Add status filter
      if (statusFilter && statusFilter !== "All Status") {
        params.status = statusFilter;
      }

      // Add date range filters
      if (startDate) {
        params.startDate = startDate;
      }

      if (endDate) {
        params.endDate = endDate;
      }

      const response = await api.get("/dnc/entries", { params });
      const entriesData = response.data?.data || response.data || [];
      setEntries(entriesData);
      setFilteredEntries(entriesData);
      calculateStatistics(entriesData);
    } catch (error) {
      console.error("Failed to fetch entries:", error);
      toast.error("Failed to load entries");
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (data: DNCEntry[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const stats = {
      total: data.length,
      active: data.filter(e => e.status === "active").length,
      removed: data.filter(e => e.status === "inactive" || e.removed_at !== null).length,
      recentAdditions: data.filter(e => new Date(e.created_at) > dayAgo).length,
      thisWeek: data.filter(e => new Date(e.created_at) > weekAgo).length,
      thisMonth: data.filter(e => new Date(e.created_at) > monthAgo).length,
    };

    setStatistics(stats);
  };



  const handleReset = () => {
    setSearchQuery("");
    setAgentFilter("All Agents");
    setStatusFilter("All Status");
    setStartDate("");
    setEndDate("");
  };

  const handleExport = () => {
    const headers = "Phone 1,Phone 2,Name,Address,Remarks,Status,Created By,Created At,Updated At\n";
    const rows = filteredEntries.map(e => 
      `"${e.phone_1}","${e.phone_2 || ''}","${e.consumer_first_name} ${e.consumer_last_name}","${e.address || ''}","${e.remarks}","${e.status}","${e.created_by_name}","${new Date(e.created_at).toLocaleString()}","${new Date(e.updated_at).toLocaleString()}"`
    ).join("\n");
    
    const csvContent = headers + rows;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dnc_entries_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Entries exported successfully");
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await api.delete(`/dnc/entries/${deleteId}`);
      setEntries(entries.filter(e => e.id !== deleteId));
      setFilteredEntries(filteredEntries.filter(e => e.id !== deleteId));
      setDeleteId(null);
      toast.success("Entry deleted successfully");
      fetchEntries(); // Refresh the list
    } catch (error) {
      console.error("Failed to delete entry:", error);
      toast.error("Failed to delete entry");
    }
  };

  const handleToggleStatus = async () => {
    if (!toggleStatusId) return;

    const entry = entries.find(e => e.id === toggleStatusId);
    if (!entry) return;

    const newStatus = entry.status === "active" ? "inactive" : "active";

    try {
      await api.patch(`/dnc/entries/${toggleStatusId}`, { status: newStatus });
      setEntries(entries.map(e => 
        e.id === toggleStatusId ? { ...e, status: newStatus } : e
      ));
      setFilteredEntries(filteredEntries.map(e => 
        e.id === toggleStatusId ? { ...e, status: newStatus } : e
      ));
      setToggleStatusId(null);
      toast.success(`Entry ${newStatus === "active" ? "activated" : "deactivated"} successfully`);
      fetchEntries(); // Refresh the list
    } catch (error) {
      console.error("Failed to toggle status:", error);
      toast.error("Failed to update status");
    }
  };

  const handleEditClick = (entry: DNCEntry) => {
    setEditEntry(entry);
    setEditFormData({
      consumer_first_name: entry.consumer_first_name,
      consumer_last_name: entry.consumer_last_name,
      phone_1: entry.phone_1,
      phone_2: entry.phone_2 || "",
      address: entry.address || "",
      remarks: entry.remarks
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editEntry) return;

    try {
      // Prepare request body matching API spec
      const updatePayload = {
        consumer_first_name: editFormData.consumer_first_name,
        consumer_last_name: editFormData.consumer_last_name,
        phone_1: editFormData.phone_1,
        phone_2: editFormData.phone_2 || "",
        address: editFormData.address || "",
        remarks: editFormData.remarks
      };

      const response = await api.patch(`/dnc/entries/${editEntry.id}`, updatePayload);
      
      // Update the entries list with server response or local data
      const updatedEntry = response.data?.data || { ...editEntry, ...updatePayload, updated_at: new Date().toISOString() };
      
      setEntries(entries.map(entry => 
        entry.id === editEntry.id ? updatedEntry : entry
      ));
      setFilteredEntries(filteredEntries.map(entry => 
        entry.id === editEntry.id ? updatedEntry : entry
      ));
      
      setEditEntry(null);
      toast.success("Entry updated successfully");
      fetchEntries(); // Refresh the list to get latest data from server
    } catch (error: any) {
      console.error("Failed to update entry:", error);
      const errorMessage = error.response?.data?.message || "Failed to update entry";
      toast.error(errorMessage);
    }
  };

  const handleCancelEdit = () => {
    setEditEntry(null);
    setEditFormData({
      consumer_first_name: "",
      consumer_last_name: "",
      phone_1: "",
      phone_2: "",
      address: "",
      remarks: ""
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEntries = filteredEntries.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <>
    <DashboardLayout
      title="My Entries"
      subtitle="Manage your personal DNC entries"
      sidebar={<UserSidebar activeView={activeView} onViewChange={setActiveView} />}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Add Entry Button */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">My Entries</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your personal DNC entries</p>
          </div>
          <Button
            onClick={() => router.push("/dnc/add-entry")}
            className="gap-2"
            style={{ backgroundColor: branding?.primaryColor }}
          >
            <Plus className="h-4 w-4" />
            Add Entry
          </Button>
        </div>

        {/* Statistics Cards - Using StatCard Component */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total Entries"
            value={statistics.total}
            icon={FileSpreadsheet}
            gradient="from-cyan-500 to-blue-600"
            subtitle="All DNC entries"
          />
          <StatCard
            title="Active"
            value={statistics.active}
            icon={CheckCircle}
            gradient="from-emerald-500 to-green-600"
            subtitle="Currently active"
          />
          <StatCard
            title="Removed"
            value={statistics.removed}
            icon={X}
            gradient="from-red-500 to-rose-600"
            subtitle="Deactivated"
          />
          <StatCard
            title="Recent"
            value={statistics.recentAdditions}
            icon={TrendingUp}
            gradient="from-purple-500 to-pink-600"
            subtitle="Last 24 hours"
          />
          <StatCard
            title="This Week"
            value={statistics.thisWeek}
            icon={Calendar}
            gradient="from-amber-500 to-orange-600"
            subtitle="Added this week"
          />
          <StatCard
            title="This Month"
            value={statistics.thisMonth}
            icon={TrendingUp}
            gradient="from-indigo-500 to-purple-600"
            subtitle="Monthly additions"
          />
        </div>

        {/* Global Filters - Enhanced */}
        <div className="bg-card border rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Filter className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Global Filters</h3>
              <span className="text-xs text-muted-foreground">Refine your data view</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search across all data..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                />
              </div>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option>All Status</option>
              <option>active</option>
              <option>inactive</option>
            </select>

            {/* Start Date */}
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Start date (YYYY-MM-DD)"
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            />

            {/* End Date */}
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="End date (YYYY-MM-DD)"
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            />
          </div>

          <div className="flex gap-2 mt-4">
            <Button onClick={handleReset} variant="outline" size="sm" className="gap-2 hover:shadow-md transition-shadow">
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </Button>
            <Button onClick={handleExport} variant="outline" size="sm" className="gap-2 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 text-emerald-700 hover:shadow-md transition-all">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Entries Table - Modern Design */}
        <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b bg-gradient-to-r from-muted/30 to-transparent flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg">All Entries</h3>
                <p className="text-xs text-muted-foreground">{filteredEntries.length} total entries</p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading entries...</p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== "All Status" 
                  ? "No entries match your filters"
                  : "You haven't added any entries yet"}
              </p>
              {!searchQuery && statusFilter === "All Status" && (
                <Button onClick={() => router.push("/dnc/add-entry")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Entry
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-muted to-muted/50 border-b">
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact Number</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date Added</th>
                    <th className="text-center p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="text-center p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentEntries.map((entry:any) => (
                    <tr key={entry.id} className="border-b last:border-0 hover:bg-primary/5 transition-all duration-200 group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center shadow-sm">
                            <Phone className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-mono text-sm font-semibold text-foreground">{entry.phone_1}</p>
                            <p className="text-xs text-muted-foreground">Primary contact</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center shadow-sm">
                            <span className="text-primary font-bold text-sm">
                              {entry.consumer_first_name?.charAt(0)}{entry.consumer_last_name?.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{entry.consumer_first_name} {entry.consumer_last_name}</p>
                            <p className="text-xs text-muted-foreground">ID: {entry.id?.slice(0, 8)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{formatDate(entry.updated_at)}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 uppercase px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
                          entry.status === "active"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${
                            entry.status === "active" ? "bg-emerald-500" : "bg-gray-500"
                          }`}></div>
                          {entry.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setViewEntry(entry)}
                            className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                          <button
                            onClick={() => handleEditClick(entry)}
                            className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="Edit Entry"
                          >
                            <Edit className="w-4 h-4 text-emerald-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                          <button
                            onClick={() => setToggleStatusId(entry.id)}
                            className={`p-2 rounded-lg transition-all duration-200 group/btn ${
                              entry.status === "active"
                                ? "hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                                : "hover:bg-green-100 dark:hover:bg-green-900/30"
                            }`}
                            title={entry.status === "active" ? "Deactivate" : "Activate"}
                          >
                            <Power className={`w-4 h-4 group-hover/btn:scale-110 transition-transform ${
                              entry.status === "active" ? "text-yellow-600" : "text-green-600"
                            }`} />
                          </button>
                          <button
                            onClick={() => setDeleteId(entry.id)}
                            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 group/btn"
                            title="Delete Entry"
                          >
                            <Trash2 className="w-4 h-4 text-red-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {filteredEntries.length > itemsPerPage && (
          <div className="bg-card border rounded-2xl shadow-sm p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredEntries.length)} of {filteredEntries.length} entries
              </p>
              
              <div className="flex items-center gap-2">
                {/* First Page */}
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg border font-medium text-sm hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  First
                </button>
                
                {/* Previous */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Page Numbers */}
                <div className="hidden sm:flex items-center gap-1">
                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`ellipsis-${index}`} className="px-3 py-2 text-muted-foreground">
                        ...
                      </span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page as number)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                          currentPage === page
                            ? 'bg-primary text-primary-foreground shadow-md scale-105'
                            : 'border hover:bg-muted hover:scale-105'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  ))}
                </div>

                {/* Mobile Page Indicator */}
                <div className="sm:hidden px-4 py-2 bg-muted rounded-lg font-medium text-sm">
                  {currentPage} / {totalPages}
                </div>

                {/* Next */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                
                {/* Last Page */}
                <button
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-lg border font-medium text-sm hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Last
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
      {/* View Entry Dialog - Enhanced */}
        {viewEntry && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-card border rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Eye className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">Entry Details</h2>
                </div>
                <button
                  onClick={() => setViewEntry(null)}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-4 bg-muted/30 rounded-xl p-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Phone 1</p>
                    <p className="font-mono font-semibold text-foreground">{viewEntry.phone_1}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Phone 2</p>
                    <p className="font-mono font-semibold text-foreground">{viewEntry.phone_2 || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Status</p>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                      viewEntry.status === "active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-700"
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        viewEntry.status === "active" ? "bg-emerald-500" : "bg-gray-500"
                      }`}></div>
                      {viewEntry.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Created By</p>
                    <p className="font-semibold text-foreground">{viewEntry.created_by_name}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Full Name</p>
                  <p className="font-semibold text-foreground">
                    {viewEntry.consumer_first_name} {viewEntry.consumer_last_name}
                  </p>
                </div>
                {viewEntry.address && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Address</p>
                    <p className="font-semibold text-foreground">{viewEntry.address}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Remarks</p>
                  <p className="text-sm text-foreground">{viewEntry.remarks}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Created At</p>
                    <p className="text-sm text-foreground">{new Date(viewEntry.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Last Updated</p>
                    <p className="text-sm text-foreground">{new Date(viewEntry.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => setViewEntry(null)}
                className="w-full mt-6"
              >
                Close
              </Button>
            </div>
          </div>
        )}

        {/* Toggle Status Confirmation Dialog - Enhanced */}
        {toggleStatusId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <h2 className="text-xl font-bold mb-2">
                {entries.find(e => e.id === toggleStatusId)?.status === "active" 
                  ? "Deactivate Entry" 
                  : "Activate Entry"}
              </h2>
              <p className="text-muted-foreground mb-6">
                {entries.find(e => e.id === toggleStatusId)?.status === "active"
                  ? "Are you sure you want to deactivate this entry? It will be marked as inactive."
                  : "Are you sure you want to activate this entry? It will be marked as active."}
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  onClick={() => setToggleStatusId(null)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleToggleStatus}
                  className={
                    entries.find(e => e.id === toggleStatusId)?.status === "active"
                      ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                      : "bg-green-600 hover:bg-green-700 text-white"
                  }
                >
                  {entries.find(e => e.id === toggleStatusId)?.status === "active" 
                    ? "Deactivate" 
                    : "Activate"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog - Enhanced */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-card border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <h2 className="text-xl font-bold mb-2">Delete Entry</h2>
              <p className="text-muted-foreground mb-6">
                Are you sure you want to delete this entry? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  onClick={() => setDeleteId(null)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Entry Right Drawer - Outside DashboardLayout */}
        {editEntry && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/50 z-40"
              onClick={handleCancelEdit}
            />
            
            {/* Drawer */}
            <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-background shadow-2xl z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-xl">
                      <Edit className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">Edit Entry</h2>
                      <p className="text-sm text-muted-foreground mt-0.5">Update entry information</p>
                    </div>
                  </div>
                  <button
                    onClick={handleCancelEdit}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Edit Form */}
                <form onSubmit={handleEditSubmit} className="space-y-6">
                  {/* Entry ID Display */}
                  <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                    <div className="flex items-center gap-2 mb-2">
                      <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Entry ID</p>
                    </div>
                    <p className="font-mono text-sm text-foreground">{editEntry.id}</p>
                  </div>

                  {/* Name Fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="group/input">
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <User className="h-4 w-4 text-emerald-600" />
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={editFormData.consumer_first_name}
                        onChange={(e) => setEditFormData({ ...editFormData, consumer_first_name: e.target.value })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md"
                        required
                      />
                    </div>
                    <div className="group/input">
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <User className="h-4 w-4 text-emerald-600" />
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={editFormData.consumer_last_name}
                        onChange={(e) => setEditFormData({ ...editFormData, consumer_last_name: e.target.value })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="group/input">
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <Phone className="h-4 w-4 text-emerald-600" />
                        Phone Number 1 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={editFormData.phone_1}
                        onChange={(e) => setEditFormData({ ...editFormData, phone_1: e.target.value })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md font-mono"
                        required
                      />
                    </div>
                    <div className="group/input">
                      <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        Phone Number 2
                      </label>
                      <input
                        type="tel"
                        value={editFormData.phone_2}
                        onChange={(e) => setEditFormData({ ...editFormData, phone_2: e.target.value })}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md font-mono"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                      Address
                    </label>
                    <input
                      type="text"
                      value={editFormData.address}
                      onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md"
                    />
                  </div>

                  {/* Remarks */}
                  <div className="group/input">
                    <label className="flex items-center gap-2 text-sm font-semibold mb-2 text-foreground">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                      Remarks
                    </label>
                    <textarea
                      value={editFormData.remarks}
                      onChange={(e) => setEditFormData({ ...editFormData, remarks: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-background hover:border-emerald-500/50 transition-all duration-200 group-hover/input:shadow-md resize-none"
                    />
                  </div>

                  {/* Status Display */}
                  <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Current Status</p>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                          editEntry.status === "active"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${
                            editEntry.status === "active" ? "bg-emerald-500" : "bg-gray-500"
                          }`}></div>
                          {editEntry.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Created By</p>
                        <p className="text-sm font-semibold text-foreground">{editEntry.created_by_name}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      type="button"
                      onClick={handleCancelEdit}
                      variant="outline"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Update Entry
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}
    </>
  );
}
