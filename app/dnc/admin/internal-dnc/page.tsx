"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  FileText,
  CheckCircle,
  XCircle,
  TrendingUp,
  Calendar,
  Download,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { StatCard } from "@/components/admin/stat-card";
import {
  GlobalFilter,
  GlobalFilterState,
} from "@/components/admin/global-filter";
import {
  InternalDNCSidebar,
  InternalDNCFormValues,
  emptyInternalDNCValues,
} from "@/components/admin/internal-dnc-sidebar";
import { AIInsightsButton } from "@/components/admin/ai-insights-button";
import { AIInsightsSheet } from "@/components/admin/ai-insights-sheet";
import { DNCAIInsights } from "@/components/admin/dnc-ai-insights";
import { formatDistanceToNow } from "date-fns";
import { toast } from "react-toastify";

interface DNCEntry {
  id: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  created_by_name: string;
  created_by_email: string;
  remarks: string;
  created_at: string;
  status: "active" | "removed";
  removed_at?: string;
}

export default function InternalDNCPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [entries, setEntries] = useState<DNCEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("internal-dnc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [pageLimit] = useState(50);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">(
    "add"
  );
  const [editValues, setEditValues] = useState<
    InternalDNCFormValues | undefined
  >(undefined);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [entryToUpdate, setEntryToUpdate] = useState<DNCEntry | null>(null);
  const [statusAction, setStatusAction] = useState<"activate" | "remove">("remove");

  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    search: "",
    dateRange: "7days",
    agentFilter: "all",
    statusFilter: "all",
  });

  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [currentPage, globalFilters]);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );

      const response = await dncInternalService.getEntries(
        currentPage,
        pageLimit,
        globalFilters.search,
        globalFilters.agentFilter,
        globalFilters.statusFilter
      );

      const mappedEntries = (response.data || []).map((entry: any) => ({
        id: entry.id.toString(),
        consumer_first_name: entry.consumer_first_name,
        consumer_last_name: entry.consumer_last_name,
        phone_1: entry.phone_1,
        phone_2: entry.phone_2,
        created_by_name: entry.created_by_name,
        created_by_email: entry.created_by_email,
        remarks: entry.remarks,
        created_at: entry.created_at,
        status: (entry.status || "active") as "active" | "removed",
        removed_at: entry.removed_at,
      }));

      setEntries(mappedEntries);
      setTotalPages(response.pagination?.totalPages || 1);
      setTotalEntries(response.pagination?.total || 0);
    } catch (error: any) {
      console.error("Failed to fetch entries:", error);
      toast.error(error.message || "Failed to fetch DNC entries");
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const { default: dncAgentsService } = await import(
        "@/services/dncAgentsService"
      );
      const response = await dncAgentsService.getAgents();
      const agentsList = (response.data || []).map((a: any) => ({
        id: a.id.toString(),
        name: `${a.first_name} ${a.last_name}`,
      }));
      setAgents(agentsList);
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    }
  };

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    removed: 0,
    recentAdditions: 0,
    thisWeekCount: 0,
    thisMonthCount: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);
  const fetchStats = async () => {
    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );
      const statsData = await dncInternalService.getDNCStats();
      console.log(statsData, "stats");
      setStats(statsData);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      // Fallback to calculating from current entries
      const total = totalEntries;
      const active = entries.filter((e) => e.status === "active").length;
      const removed = entries.filter((e) => e.status === "removed").length;
      const oneDayAgo = new Date(Date.now() - 86400000);
      const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
      const oneMonthAgo = new Date(Date.now() - 30 * 86400000);
      const recentAdditions = entries.filter(
        (e) => new Date(e.created_at) > oneDayAgo
      ).length;
      const thisWeekCount = entries.filter(
        (e) => new Date(e.created_at) > oneWeekAgo
      ).length;
      const thisMonthCount = entries.filter(
        (e) => new Date(e.created_at) > oneMonthAgo
      ).length;
      setStats({
        total,
        active,
        removed,
        recentAdditions,
        thisWeekCount,
        thisMonthCount,
      });
    }
  };

  // Since filtering is done server-side, we just use the entries directly
  const filteredEntries = entries;

  const handleAddEntry = () => {
    setEditValues(emptyInternalDNCValues);
    setSidebarMode("add");
    setSidebarOpen(true);
  };

  const handleViewEntry = (entry: DNCEntry) => {
    setEditValues({
      id: entry.id,
      consumer_first_name: entry.consumer_first_name,
      consumer_last_name: entry.consumer_last_name,
      phone_1: entry.phone_1,
      phone_2: entry.phone_2,
      created_by_name: entry.created_by_name,
      created_by_email: entry.created_by_email,
      remarks: entry.remarks,
      created_at: entry.created_at,
      status: entry.status,
      removed_at: entry.removed_at,
    });
    setSidebarMode("view");
    setSidebarOpen(true);
  };

  const handleEditEntry = (entry: DNCEntry) => {
    setEditValues({
      id: entry.id,
      consumer_first_name: entry.consumer_first_name,
      consumer_last_name: entry.consumer_last_name,
      phone_1: entry.phone_1,
      phone_2: entry.phone_2,
      created_by_name: entry.created_by_name,
      created_by_email: entry.created_by_email,
      remarks: entry.remarks,
      created_at: entry.created_at,
      status: entry.status,
      removed_at: entry.removed_at,
    });
    setSidebarMode("edit");
    setSidebarOpen(true);
  };

  const handleStatusChange = (entry: DNCEntry, action: "activate" | "remove") => {
    setEntryToUpdate(entry);
    setStatusAction(action);
    setStatusDialogOpen(true);
  };

  const confirmStatusChange = async () => {
    if (!entryToUpdate) return;

    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );
      
      const newStatus = statusAction === "remove" ? "removed" : "active";
      
      await dncInternalService.updateEntry(parseInt(entryToUpdate.id), {
        status: newStatus as "active" | "removed",
      });

      toast.success(
        statusAction === "remove"
          ? "DNC entry removed successfully"
          : "DNC entry activated successfully"
      );
      setStatusDialogOpen(false);
      setEntryToUpdate(null);
      await fetchEntries();
      await fetchStats();
    } catch (error: any) {
      console.error("Failed to update entry status:", error);
      toast.error(error.message || "Failed to update DNC entry status");
    }
  };

  const handleSaveEntry = async (values: InternalDNCFormValues) => {
    debugger;
    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );



      if (sidebarMode === "add") {
        await dncInternalService.createEntry({
          consumer_first_name: values.consumer_first_name,
          consumer_last_name: values.consumer_last_name,
          phone_1: values.phone_1,
          phone_2: values.phone_2,
          remarks: values.remarks,
        });
        toast.success("DNC entry added successfully");
      } else if (sidebarMode === "edit" && values.id) {
        await dncInternalService.updateEntry(parseInt(values.id), {
          consumer_first_name: values.consumer_first_name,
          consumer_last_name: values.consumer_last_name,
          phone_1: values.phone_1,
          phone_2: values.phone_2,
        });
        toast.success("DNC entry updated successfully");
      }

      setSidebarOpen(false);
      await fetchEntries();
      await fetchStats();
    } catch (error: any) {
      console.error("Failed to save entry:", error);
      toast.error(error.message || "Failed to save DNC entry");
    }
  };

  const handleExport = async () => {
    try {
      const { default: dncInternalService } = await import(
        "@/services/dncInternalService"
      );
      const blob = await dncInternalService.exportToCSV(
        globalFilters.agentFilter,
        globalFilters.statusFilter
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dnc-entries-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("DNC entries exported successfully");
    } catch (error: any) {
      console.error("Failed to export:", error);
      toast.error(error.message || "Failed to export DNC entries");
    }
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== "internal-dnc") {
      router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`);
    }
  };

  return (
    <>
      <DashboardLayout
        title="Internal DNC Registry"
        subtitle="Manage DNC entries"
        sidebar={
          <AdminSidebar
            activeView={activeView}
            onViewChange={handleViewChange}
          />
        }
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard
              title="Total Entries"
              value={stats.total}
              icon={FileText}
              gradient="from-emerald-500 to-teal-600"
              iconBg="bg-gradient-to-br from-emerald-200 to-teal-200"
              iconColor="text-emerald-600"
            />
            <StatCard
              title="Active"
              value={stats.active}
              icon={CheckCircle}
              gradient="from-green-500 to-emerald-600"
              iconBg="bg-gradient-to-br from-green-200 to-emerald-200"
              iconColor="text-green-600"
            />
            <StatCard
              title="Removed"
              value={stats.removed}
              icon={XCircle}
              gradient="from-gray-500 to-slate-600"
              iconBg="bg-gradient-to-br from-gray-200 to-slate-200"
              iconColor="text-gray-600"
            />
            <StatCard
              title="Added Today"
              value={stats.recentAdditions}
              icon={TrendingUp}
              gradient="from-blue-500 to-indigo-600"
              iconBg="bg-gradient-to-br from-blue-200 to-indigo-200"
              iconColor="text-blue-600"
            />
            <StatCard
              title="This Week"
              value={stats.thisWeekCount}
              icon={Calendar}
              gradient="from-purple-500 to-pink-600"
              iconBg="bg-gradient-to-br from-purple-200 to-pink-200"
              iconColor="text-purple-600"
            />
            <StatCard
              title="This Month"
              value={stats.thisMonthCount}
              icon={Calendar}
              gradient="from-orange-500 to-red-600"
              iconBg="bg-gradient-to-br from-orange-200 to-red-200"
              iconColor="text-orange-600"
            />
          </div>

          <GlobalFilter
            filters={globalFilters}
            onFiltersChange={setGlobalFilters}
            availableAgents={agents}
            statusOptions={[
              { value: "all", label: "All Status" },
              { value: "active", label: "Active" },
              { value: "removed", label: "Removed" },
            ]}
          />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                DNC Entries
              </h2>
              <p className="text-sm text-muted-foreground">
                {totalEntries} total entries
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExport}
                className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                Export CSV
              </button>
              <button
                onClick={handleAddEntry}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Entry
              </button>
            </div>
          </div>

          <div className="bg-card border rounded-2xl overflow-hidden shadow-lg">
            {loading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading entries...</p>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-muted-foreground mb-4">
                  No DNC entries found
                </p>
                <button
                  onClick={handleAddEntry}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:opacity-90"
                >
                  Add Your First Entry
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 font-semibold">
                        Consumer Name
                      </th>
                      <th className="text-left p-4 font-semibold">
                        Phone Number
                      </th>
                      <th className="text-left p-4 font-semibold">Added By</th>
                      <th className="text-left p-4 font-semibold">
                        Date Added
                      </th>
                      <th className="text-left p-4 font-semibold">Status</th>
                      <th className="text-right p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map((entry) => (
                      <tr
                        key={entry.id}
                        className="border-t hover:bg-muted/50 transition-colors"
                      >
                        <td className="p-4 font-medium">
                          {entry.consumer_first_name}
                        </td>
                        <td className="p-4 font-mono text-sm">
                          {entry.phone_1}
                        </td>
                        <td className="p-4 text-sm">{entry.created_by_name}</td>
                        <td className="p-4 text-sm">
                          {formatDistanceToNow(new Date(entry.created_at), {
                            addSuffix: true,
                          })}
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 capitalize rounded-full text-xs font-medium ${
                              entry.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {entry.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewEntry(entry)}
                              className="p-2 hover:bg-muted rounded-lg transition-colors"
                              title="View"
                            >
                              <Eye className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => handleEditEntry(entry)}
                              className="p-2 hover:bg-muted rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4 text-green-600" />
                            </button>
                            {entry.status === "active" ? (
                              <button
                                onClick={() => handleStatusChange(entry, "remove")}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                                title="Remove"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusChange(entry, "activate")}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                                title="Activate"
                              >
                                <RotateCcw className="w-4 h-4 text-green-600" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {/* Pagination Controls */}
            {!loading && filteredEntries.length > 0 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * pageLimit) + 1} to {Math.min(currentPage * pageLimit, totalEntries)} of {totalEntries} entries
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Previous page"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-sm font-medium px-4">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Next page"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </DashboardLayout>
      {statusDialogOpen && entryToUpdate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4">
              {statusAction === "remove" ? "Remove DNC Entry" : "Activate DNC Entry"}
            </h3>
            <p className="text-muted-foreground mb-6">
              {statusAction === "remove" ? (
                <>
                  Are you sure you want to remove{" "}
                  <strong>{entryToUpdate.phone_1}</strong> (
                  {entryToUpdate.consumer_first_name})? This will mark the entry as removed.
                </>
              ) : (
                <>
                  Are you sure you want to activate{" "}
                  <strong>{entryToUpdate.phone_1}</strong> (
                  {entryToUpdate.consumer_first_name})? This will mark the entry as active.
                </>
              )}
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmStatusChange}
                className={`flex-1 text-white px-4 py-2 rounded-lg font-semibold transition-colors ${
                  statusAction === "remove"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {statusAction === "remove" ? "Remove Entry" : "Activate Entry"}
              </button>
              <button
                onClick={() => {
                  setStatusDialogOpen(false);
                  setEntryToUpdate(null);
                }}
                className="flex-1 border px-4 py-2 rounded-lg font-semibold hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <InternalDNCSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        mode={sidebarMode}
        values={editValues}
        onSave={handleSaveEntry}
        availableAgents={agents}
      />
    </>
  );
}
