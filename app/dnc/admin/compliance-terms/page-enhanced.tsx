"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut, Menu, FileCheck, Plus, Search, Eye, History, Users } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { AdminSidebar } from "@/components/admin-sidebar";
import { Input } from "@/components/ui/input";

interface ComplianceRecord {
  id: string;
  agentName: string;
  email: string;
  complianceType: string;
  version: string;
  acceptedOn: string;
  ipAddress: string;
  status: "Accepted" | "Pending";
}

const mockRecords: ComplianceRecord[] = [
  { id: "1", agentName: "John Doe", email: "john@example.com", complianceType: "TCPA", version: "2.1", acceptedOn: "2024-11-01", ipAddress: "192.168.1.100", status: "Accepted" },
  { id: "2", agentName: "Jane Smith", email: "jane@example.com", complianceType: "DNC Policy", version: "1.5", acceptedOn: "2024-11-02", ipAddress: "192.168.1.101", status: "Accepted" },
  { id: "3", agentName: "Mike Johnson", email: "mike@example.com", complianceType: "TCPA", version: "2.1", acceptedOn: "2024-11-03", ipAddress: "192.168.1.102", status: "Pending" },
  { id: "4", agentName: "Sarah Wilson", email: "sarah@example.com", complianceType: "Privacy Policy", version: "1.0", acceptedOn: "2024-10-28", ipAddress: "192.168.1.103", status: "Accepted" },
];

export default function ComplianceManagementPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"list" | "history" | "logs">("list");
  const [records, setRecords] = useState<ComplianceRecord[]>(mockRecords);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<ComplianceRecord | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const filteredRecords = useMemo(() => {
    return records.filter((record) =>
      record.agentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.complianceType.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [records, searchTerm]);

  const stats = useMemo(() => {
    const total = records.length;
    const accepted = records.filter((r) => r.status === "Accepted").length;
    const pending = records.filter((r) => r.status === "Pending").length;
    const acceptanceRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

    return { total, accepted, pending, acceptanceRate };
  }, [records]);

  const handleViewRecord = (record: ComplianceRecord) => {
    setSelectedRecord(record);
    setViewDialogOpen(true);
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
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl blur-sm opacity-50"></div>
              <div className="relative p-2 md:p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-xl">
                <FileCheck className="w-5 h-5 md:w-7 md:h-7 text-white" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent truncate">
                Compliance Management
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block">Manage TCPA compliance records</p>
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
          <AdminSidebar activeView="compliance-terms" onViewChange={(view) => router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`)} />
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-card border rounded-xl p-4 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Total Records</p>
                  <FileCheck className="w-5 h-5 text-cyan-600" />
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="bg-card border rounded-xl p-4 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Accepted</p>
                  <Shield className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
              </div>
              <div className="bg-card border rounded-xl p-4 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <Users className="w-5 h-5 text-orange-600" />
                </div>
                <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
              </div>
              <div className="bg-card border rounded-xl p-4 shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Acceptance Rate</p>
                  <History className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-blue-600">{stats.acceptanceRate}%</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-card border rounded-2xl shadow-lg overflow-hidden">
              <div className="border-b bg-muted/50">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab("list")}
                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                      activeTab === "list"
                        ? "bg-white text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <FileCheck className="w-5 h-5" />
                      <span>Compliance List</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab("history")}
                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                      activeTab === "history"
                        ? "bg-white text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <History className="w-5 h-5" />
                      <span>Version History</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab("logs")}
                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                      activeTab === "logs"
                        ? "bg-white text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-5 h-5" />
                      <span>Agent Logs</span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="p-6">
                {/* List Tab */}
                {activeTab === "list" && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="text"
                          placeholder="Search by agent name, email, or type..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <button className="bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Add Record
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-muted">
                          <tr>
                            <th className="text-left p-4 font-semibold">Agent Name</th>
                            <th className="text-left p-4 font-semibold">Email</th>
                            <th className="text-left p-4 font-semibold">Type</th>
                            <th className="text-left p-4 font-semibold">Version</th>
                            <th className="text-left p-4 font-semibold">Accepted On</th>
                            <th className="text-left p-4 font-semibold">IP Address</th>
                            <th className="text-left p-4 font-semibold">Status</th>
                            <th className="text-right p-4 font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRecords.map((record) => (
                            <tr key={record.id} className="border-t hover:bg-muted/50 transition-colors">
                              <td className="p-4 font-medium">{record.agentName}</td>
                              <td className="p-4 text-sm">{record.email}</td>
                              <td className="p-4 text-sm">{record.complianceType}</td>
                              <td className="p-4 text-sm font-mono">v{record.version}</td>
                              <td className="p-4 text-sm">{new Date(record.acceptedOn).toLocaleDateString()}</td>
                              <td className="p-4 text-sm font-mono">{record.ipAddress}</td>
                              <td className="p-4">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    record.status === "Accepted"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-orange-100 text-orange-800"
                                  }`}
                                >
                                  {record.status}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handleViewRecord(record)}
                                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                                  title="View"
                                >
                                  <Eye className="w-4 h-4 text-blue-600" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Version History Tab */}
                {activeTab === "history" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Version History</h3>
                    <div className="space-y-3">
                      {[
                        { version: "2.1", date: "2024-11-01", changes: "Updated TCPA guidelines for 2024", status: "Current" },
                        { version: "2.0", date: "2024-06-15", changes: "Major revision with new consent requirements", status: "Archived" },
                        { version: "1.5", date: "2024-01-10", changes: "Added DNC policy clarifications", status: "Archived" },
                      ].map((v) => (
                        <div key={v.version} className="bg-muted p-4 rounded-lg">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <p className="font-semibold">Version {v.version}</p>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    v.status === "Current"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {v.status}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-1">{v.changes}</p>
                              <p className="text-xs text-muted-foreground">Released: {new Date(v.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Agent Logs Tab */}
                {activeTab === "logs" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Agent Acceptance Logs</h3>
                    <div className="space-y-3">
                      {records.map((record) => (
                        <div key={record.id} className="bg-muted p-4 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{record.agentName}</p>
                              <p className="text-sm text-muted-foreground">{record.email}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium">{record.complianceType} v{record.version}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(record.acceptedOn).toLocaleDateString()} • {record.ipAddress}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-72 bg-white h-full" onClick={(e) => e.stopPropagation()}>
            <AdminSidebar activeView="compliance-terms" onViewChange={(view) => { router.push(`/dnc/admin/${view === "overview" ? "dashboard" : view}`); setMobileMenuOpen(false); }} />
          </div>
        </div>
      )}

      {/* View Dialog */}
      {viewDialogOpen && selectedRecord && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl">
            <h3 className="text-2xl font-bold mb-6">Compliance Record Details</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Agent Name</p>
                  <p className="font-medium">{selectedRecord.agentName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedRecord.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Compliance Type</p>
                  <p className="font-medium">{selectedRecord.complianceType}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Version</p>
                  <p className="font-medium">v{selectedRecord.version}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Accepted On</p>
                  <p className="font-medium">{new Date(selectedRecord.acceptedOn).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">IP Address</p>
                  <p className="font-medium font-mono">{selectedRecord.ipAddress}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedRecord.status === "Accepted"
                        ? "bg-green-100 text-green-800"
                        : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {selectedRecord.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setViewDialogOpen(false);
                  setSelectedRecord(null);
                }}
                className="px-6 py-2 border rounded-lg font-semibold hover:bg-muted transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
