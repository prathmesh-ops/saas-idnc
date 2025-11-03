"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, Plus, Eye, Edit, Trash2, FileText, CheckCircle, XCircle, TrendingUp, Calendar, Download } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { StatCard } from "@/components/admin/stat-card";
import { GlobalFilter, GlobalFilterState } from "@/components/admin/global-filter";
import { InternalDNCSidebar, InternalDNCFormValues, emptyInternalDNCValues } from "@/components/admin/internal-dnc-sidebar";
import { AIInsightsButton } from "@/components/admin/ai-insights-button";
import { AIInsightsSheet } from "@/components/admin/ai-insights-sheet";
import { DNCAIInsights } from "@/components/admin/dnc-ai-insights";
import { formatDistanceToNow } from "date-fns";

interface DNCEntry {
  id: string;
  consumer_name: string;
  phone_number: string;
  added_by: string;
  date_added: string;
  status: "active" | "removed";
  removed_at?: string;
  email?: string;
}

export default function InternalDNCPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [entries, setEntries] = useState<DNCEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"add" | "edit" | "view">("add");
  const [editValues, setEditValues] = useState<InternalDNCFormValues | undefined>(undefined);
  
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [entryToRemove, setEntryToRemove] = useState<DNCEntry | null>(null);
  
  const [aiInsightsOpen, setAiInsightsOpen] = useState(false);
  
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    search: "",
    dateRange: "7days",
    agentFilter: "all",
    statusFilter: "all",
  });

  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetchEntries();
    fetchAgents();
  }, []);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/dnc/entries");
      const data = await response.json();
      
      const enhancedEntries = (data.entries || []).map((entry: any) => ({
        ...entry,
        consumer_name: entry.first_name && entry.last_name 
          ? `${entry.first_name} ${entry.last_name}` 
          : entry.consumer_name || "Unknown",
        added_by: entry.added_by || "System",
        date_added: entry.created_at || new Date().toISOString(),
      }));
      
      setEntries(enhancedEntries);
    } catch (error) {
      console.error("Failed to fetch entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const response = await fetch("/api/dnc/agents");
      const data = await response.json();
      setAgents((data.agents || []).map((a: any) => ({ id: a.id, name: a.agent_name })));
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    }
  };

  const stats = useMemo(() => {
    const total = entries.length;
    const active = entries.filter((e) => e.status === "active").length;
    const removed = entries.filter((e) => e.status === "removed").length;
    const oneDayAgo = new Date(Date.now() - 86400000);
    const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
    const oneMonthAgo = new Date(Date.now() - 30 * 86400000);
    const recentAdditions = entries.filter((e) => new Date(e.date_added) > oneDayAgo).length;
    const thisWeekCount = entries.filter((e) => new Date(e.date_added) > oneWeekAgo).length;
    const thisMonthCount = entries.filter((e) => new Date(e.date_added) > oneMonthAgo).length;

    return { total, active, removed, recentAdditions, thisWeekCount, thisMonthCount };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch =
        globalFilters.search === "" ||
        entry.consumer_name.toLowerCase().includes(globalFilters.search.toLowerCase()) ||
        entry.phone_number.includes(globalFilters.search);

      const matchesStatus =
        globalFilters.statusFilter === "all" || entry.status === globalFilters.statusFilter;

      const matchesAgent =
        globalFilters.agentFilter === "all" || entry.added_by === globalFilters.agentFilter;

      let matchesDateRange = true;
      if (globalFilters.dateRange !== "all") {
        const days = globalFilters.dateRange === "7days" ? 7 : globalFilters.dateRange === "30days" ? 30 : 90;
        const cutoffDate = new Date(Date.now() - days * 86400000);
        matchesDateRange = new Date(entry.date_added) > cutoffDate;
      }

      return matchesSearch && matchesStatus && matchesAgent && matchesDateRange;
    });
  }, [entries, globalFilters]);

  const handleAddEntry = () => {
    setEditValues(emptyInternalDNCValues);
    setSidebarMode("add");
    setSidebarOpen(true);
  };

  const handleViewEntry = (entry: DNCEntry) => {
    setEditValues({
      id: entry.id,
      consumer_name: entry.consumer_name,
      phone_number: entry.phone_number,
      added_by: entry.added_by,
      status: entry.status,
      date_added: entry.date_added,
      removed_at: entry.removed_at,
    });
    setSidebarMode("view");
    setSidebarOpen(true);
  };

  const handleEditEntry = (entry: DNCEntry) => {
    setEditValues({
      id: entry.id,
      consumer_name: entry.consumer_name,
      phone_number: entry.phone_number,
      added_by: entry.added_by,
      status: entry.status,
    });
    setSidebarMode("edit");
    setSidebarOpen(true);
  };

  const handleRemoveEntry = (entry: DNCEntry) => {
    setEntryToRemove(entry);
    setRemoveDialogOpen(true);
  };

  const confirmRemoveEntry = async () => {
    if (!entryToRemove) return;
    
    try {
      setEntries((prev) => prev.filter((e) => e.id !== entryToRemove.id));
      setRemoveDialogOpen(false);
      setEntryToRemove(null);
    } catch (error) {
      console.error("Failed to remove entry:", error);
    }
  };

  const handleSaveEntry = async (values: InternalDNCFormValues) => {
    try {
      if (sidebarMode === "add") {
        const newEntry: DNCEntry = {
          id: `dnc_${Date.now()}`,
          consumer_name: values.consumer_name,
          phone_number: values.phone_number,
          added_by: values.added_by,
          date_added: new Date().toISOString(),
          status: values.status || "active",
        };
        setEntries((prev) => [...prev, newEntry]);
      } else if (sidebarMode === "edit") {
        setEntries((prev) =>
          prev.map((e) =>
            e.id === values.id
              ? {
                  ...e,
                  consumer_name: values.consumer_name,
                  phone_number: values.phone_number,
                  added_by: values.added_by,
                  status: values.status || "active",
                }
              : e
          )
        );
      }
      
      setSidebarOpen(false);
    } catch (error) {
      console.error("Failed to save entry:", error);
    }
  };

  const handleExport = () => {
    const csv = [
      ["Consumer Name", "Phone Number", "Added By", "Date Added", "Status"],
      ...filteredEntries.map((e) => [
        e.consumer_name,
        e.phone_number,
        e.added_by,
        new Date(e.date_added).toLocaleDateString(),
        e.status,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dnc-entries-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />

      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-shrink-0 hidden sm:block">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl blur-sm opacity-50"></div>
              <div className="relative p-2 md:p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-xl">
                <Shield className="w-5 h-5 md:w-7 md:h-7 text-white" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent truncate">
                Internal DNC Registry
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block">Manage DNC entries</p>
            </div>
          </div>
          <button onClick={() => router.push("/dnc/login")} className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center">
            <LogOut className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block flex-shrink-0">
          <AdminSidebar activeView="internal-dnc" onViewChange={(view) => router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`)} />
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <StatCard title="Total Entries" value={stats.total} icon={FileText} gradient="from-emerald-500 to-teal-600" iconBg="bg-gradient-to-br from-emerald-200 to-teal-200" iconColor="text-emerald-600" />
              <StatCard title="Active" value={stats.active} icon={CheckCircle} gradient="from-green-500 to-emerald-600" iconBg="bg-gradient-to-br from-green-200 to-emerald-200" iconColor="text-green-600" />
              <StatCard title="Removed" value={stats.removed} icon={XCircle} gradient="from-gray-500 to-slate-600" iconBg="bg-gradient-to-br from-gray-200 to-slate-200" iconColor="text-gray-600" />
              <StatCard title="Added Today" value={stats.recentAdditions} icon={TrendingUp} gradient="from-blue-500 to-indigo-600" iconBg="bg-gradient-to-br from-blue-200 to-indigo-200" iconColor="text-blue-600" />
              <StatCard title="This Week" value={stats.thisWeekCount} icon={Calendar} gradient="from-purple-500 to-pink-600" iconBg="bg-gradient-to-br from-purple-200 to-pink-200" iconColor="text-purple-600" />
              <StatCard title="This Month" value={stats.thisMonthCount} icon={Calendar} gradient="from-orange-500 to-red-600" iconBg="bg-gradient-to-br from-orange-200 to-red-200" iconColor="text-orange-600" />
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
                <h2 className="text-2xl font-bold text-foreground">DNC Entries</h2>
                <p className="text-sm text-muted-foreground">{filteredEntries.length} entries found</p>
              </div>
              <div className="flex gap-3">
                <button onClick={handleExport} className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export CSV
                </button>
                <button onClick={handleAddEntry} className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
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
                  <p className="text-muted-foreground mb-4">No DNC entries found</p>
                  <button onClick={handleAddEntry} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:opacity-90">
                    Add Your First Entry
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-semibold">Consumer Name</th>
                        <th className="text-left p-4 font-semibold">Phone Number</th>
                        <th className="text-left p-4 font-semibold">Added By</th>
                        <th className="text-left p-4 font-semibold">Date Added</th>
                        <th className="text-left p-4 font-semibold">Status</th>
                        <th className="text-right p-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEntries.map((entry) => (
                        <tr key={entry.id} className="border-t hover:bg-muted/50 transition-colors">
                          <td className="p-4 font-medium">{entry.consumer_name}</td>
                          <td className="p-4 font-mono text-sm">{entry.phone_number}</td>
                          <td className="p-4 text-sm">{entry.added_by}</td>
                          <td className="p-4 text-sm">{formatDistanceToNow(new Date(entry.date_added), { addSuffix: true })}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${entry.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                              {entry.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => handleViewEntry(entry)} className="p-2 hover:bg-muted rounded-lg transition-colors" title="View">
                                <Eye className="w-4 h-4 text-blue-600" />
                              </button>
                              <button onClick={() => handleEditEntry(entry)} className="p-2 hover:bg-muted rounded-lg transition-colors" title="Edit">
                                <Edit className="w-4 h-4 text-green-600" />
                              </button>
                              <button onClick={() => handleRemoveEntry(entry)} className="p-2 hover:bg-muted rounded-lg transition-colors" title="Remove">
                                <Trash2 className="w-4 h-4 text-red-600" />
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
          </div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-72 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            <AdminSidebar activeView="internal-dnc" onViewChange={(view) => { router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`); setMobileMenuOpen(false); }} />
          </div>
        </div>
      )}

      <InternalDNCSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} mode={sidebarMode} values={editValues} onSave={handleSaveEntry} availableAgents={agents} />

      {removeDialogOpen && entryToRemove && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Remove DNC Entry</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to remove <strong>{entryToRemove.phone_number}</strong> ({entryToRemove.consumer_name})?
            </p>
            <div className="flex gap-3">
              <button onClick={confirmRemoveEntry} className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                Remove Entry
              </button>
              <button onClick={() => { setRemoveDialogOpen(false); setEntryToRemove(null); }} className="flex-1 border px-4 py-2 rounded-lg font-semibold hover:bg-muted transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <AIInsightsButton onClick={() => setAiInsightsOpen(true)} count={3} />
      <AIInsightsSheet open={aiInsightsOpen} onClose={() => setAiInsightsOpen(false)} title="DNC Registry Insights">
        <DNCAIInsights entries={entries} />
      </AIInsightsSheet>
    </div>
  );
}
