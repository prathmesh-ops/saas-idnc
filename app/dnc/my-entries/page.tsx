"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "../BrandingContext";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { UserSidebar } from "@/components/user-sidebar";

interface DNCEntry {
  id: string;
  phone_number: string;
  first_name: string;
  last_name: string;
  consumer_name: string;
  email: string;
  created_at: string;
  updated_at: string;
  status: string;
}

export default function MyEntriesPage() {
  const router = useRouter();
  const { tenant } = useTenant();
  const { branding } = useBranding();
  const [entries, setEntries] = useState<DNCEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState("entries");

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const response = await fetch("/api/dnc/entries?user_id=current_user");
      const data = await response.json();
      setEntries(data.entries || []);
    } catch (error) {
      console.error("Failed to fetch entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/dnc/entries?id=${deleteId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setEntries(entries.filter((e) => e.id !== deleteId));
        setDeleteId(null);
      }
    } catch (error) {
      console.error("Failed to delete entry:", error);
    }
  };

  return (
    <DashboardLayout
      title="My IDNC Entries"
      subtitle={`${entries.length} ${entries.length === 1 ? "entry" : "entries"} registered`}
      sidebar={<UserSidebar activeView={activeView} onViewChange={setActiveView} />}
    >
      <div className="max-w-6xl mx-auto">
        <div className="bg-card shadow-lg border border-border rounded-2xl overflow-hidden">
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold">My IDNC Entries</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {entries.length} {entries.length === 1 ? "entry" : "entries"} registered
            </p>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading entries...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  You haven&apos;t added any entries to IDNC yet
                </p>
                <button
                  onClick={() => router.push("/dnc/add-entry")}
                  className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold hover:opacity-90 transition-opacity"
                >
                  Add Your First Entry
                </button>
              </div>
            ) : (
              <div className="rounded-lg border overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 font-medium">Consumer Name</th>
                      <th className="text-left p-4 font-medium">Phone Number</th>
                      <th className="text-left p-4 font-medium">Email</th>
                      <th className="text-left p-4 font-medium">Added</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-right p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.id} className="border-t hover:bg-muted/50 transition-colors">
                        <td className="p-4 font-medium">
                          {entry.consumer_name || `${entry.first_name} ${entry.last_name}`}
                        </td>
                        <td className="p-4 font-mono text-sm">{entry.phone_number}</td>
                        <td className="p-4 text-sm">{entry.email || "-"}</td>
                        <td className="p-4 text-sm">
                          {new Date(entry.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            entry.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}>
                            {entry.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => setDeleteId(entry.id)}
                            className="text-destructive hover:bg-destructive/10 p-2 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-2">Delete Entry</h2>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this entry from IDNC? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border rounded-lg hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
