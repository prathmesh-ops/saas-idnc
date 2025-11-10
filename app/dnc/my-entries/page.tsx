"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Filter, RotateCcw, Download, Eye, Edit, Trash2, FileSpreadsheet, Calendar, TrendingUp, X, CheckCircle, Power } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../BrandingContext";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { UserSidebar } from "@/components/user-sidebar";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { toast } from "react-toastify";

interface DNCEntry {
  id: string;
  contact_number: string;
  consumer_first_name: string;
  consumer_last_name: string;
  date_added: string;
  status: "active" | "inactive";
  agent_name?: string;
  phone_1?: string;
  updated_at?: string;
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
      const entriesData = response.data || [];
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
      removed: data.filter(e => e.status === "inactive").length,
      recentAdditions: data.filter(e => new Date(e.date_added) > dayAgo).length,
      thisWeek: data.filter(e => new Date(e.date_added) > weekAgo).length,
      thisMonth: data.filter(e => new Date(e.date_added) > monthAgo).length,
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
    const headers = "Contact Number,Name,Date Added,Status\n";
    const rows = filteredEntries.map(e => 
      `${e.contact_number},"${e.consumer_first_name} ${e.consumer_last_name}",${new Date(e.date_added).toLocaleDateString()},${e.status}`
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
      setDeleteId(null);
      toast.success("Entry deleted successfully");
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
      setToggleStatusId(null);
      toast.success(`Entry ${newStatus === "active" ? "activated" : "deactivated"} successfully`);
    } catch (error) {
      console.error("Failed to toggle status:", error);
      toast.error("Failed to update status");
    }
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

  const statCards = [
    {
      icon: FileSpreadsheet,
      label: "Total Entries",
      value: statistics.total,
      subtitle: "All DNC entries",
      color: "bg-blue-50 text-blue-600",
      iconBg: "bg-blue-100",
    },
    {
      icon: CheckCircle,
      label: "Active",
      value: statistics.active,
      subtitle: "Currently active",
      color: "bg-green-50 text-green-600",
      iconBg: "bg-green-100",
    },
    {
      icon: X,
      label: "Removed",
      value: statistics.removed,
      subtitle: "Deactivated",
      color: "bg-red-50 text-red-600",
      iconBg: "bg-red-100",
    },
    {
      icon: TrendingUp,
      label: "Recent Additions",
      value: statistics.recentAdditions,
      subtitle: "Last 24 hours",
      color: "bg-purple-50 text-purple-600",
      iconBg: "bg-purple-100",
    },
    {
      icon: Calendar,
      label: "This Week",
      value: statistics.thisWeek,
      subtitle: "Added this week",
      color: "bg-yellow-50 text-yellow-600",
      iconBg: "bg-yellow-100",
    },
    {
      icon: TrendingUp,
      label: "This Month",
      value: statistics.thisMonth,
      subtitle: "Monthly additions",
      color: "bg-cyan-50 text-cyan-600",
      iconBg: "bg-cyan-100",
    },
  ];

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

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {statCards.map((stat, index) => (
            <div key={index} className={`rounded-lg p-4 ${stat.color} border`}>
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium opacity-80">{stat.label}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                <p className="text-xs opacity-70 mt-1">{stat.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Global Filters */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Global Filters</h3>
            <span className="text-xs text-muted-foreground">Refine your data view</span>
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

            {/* Agent Filter */}
            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option>All Agents</option>
            </select>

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
            <Button onClick={handleReset} variant="outline" size="sm" className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button onClick={handleExport} variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Entries Table */}
        <div className="bg-card border rounded-lg overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">All Entries ({filteredEntries.length})</h3>
            </div>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name or number"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-1 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              />
              <select className="px-3 py-1 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background">
                <option>All</option>
              </select>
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
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 text-sm font-medium">Contact Number</th>
                    <th className="text-left p-4 text-sm font-medium">Name</th>
                    <th className="text-left p-4 text-sm font-medium">Date Added</th>
                    <th className="text-left p-4 text-sm font-medium">Status</th>
                    <th className="text-right p-4 text-sm font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry:any) => (
                    <tr key={entry.id} className="border-t hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-mono text-sm">{entry.phone_1}</td>
                      <td className="p-4 font-medium">
                        {entry.consumer_first_name} {entry.consumer_last_name}
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {formatDate(entry.updated_at)}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center uppercase px-3 py-1 rounded-full text-xs font-medium ${
                          entry.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => setViewEntry(entry)}
                            variant="ghost"
                            size="sm"
                            className="gap-1"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                          <Button
                            onClick={() => router.push(`/dnc/add-entry?edit=${entry.id}`)}
                            variant="ghost"
                            size="sm"
                            className="gap-1 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </Button>
                          <Button
                            onClick={() => setToggleStatusId(entry.id)}
                            variant="ghost"
                            size="sm"
                            className={`gap-1 ${
                              entry.status === "active"
                                ? "text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                                : "text-green-600 hover:text-green-700 hover:bg-green-50"
                            }`}
                          >
                            <Power className="h-4 w-4" />
                            {entry.status === "active" ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            onClick={() => setDeleteId(entry.id)}
                            variant="ghost"
                            size="sm"
                            className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      
      </div>
    </DashboardLayout>
      {/* View Entry Dialog */}
        {viewEntry && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Entry Details</h2>
                <button
                  onClick={() => setViewEntry(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Contact Number</p>
                  <p className="font-mono font-medium">{viewEntry.contact_number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium">
                    {viewEntry.consumer_first_name} {viewEntry.consumer_last_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date Added</p>
                  <p className="font-medium">{new Date(viewEntry.date_added).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    viewEntry.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-700"
                  }`}>
                    {viewEntry.status}
                  </span>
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

        {/* Toggle Status Confirmation Dialog */}
        {toggleStatusId && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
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

        {/* Delete Confirmation Dialog */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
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
    </>
  );
}
