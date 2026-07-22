"use client";

import { useState } from "react";
import { Organization } from "@/lib/types/organization";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Upload, MoreVertical, UserCheck, UserX, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface TabAgentsProps {
  organization: Organization;
}

const mockAgents = [
  { id: "1", name: "John Doe", email: "john@example.com", role: "Admin", status: "active", lastActive: "2024-11-03T10:30:00Z", invitedAt: "2024-01-15T10:00:00Z" },
  { id: "2", name: "Jane Smith", email: "jane@example.com", role: "Agent", status: "active", lastActive: "2024-11-03T09:15:00Z", invitedAt: "2024-02-20T11:00:00Z" },
  { id: "3", name: "Bob Johnson", email: "bob@example.com", role: "Agent", status: "pending", invitedAt: "2024-11-01T14:00:00Z" },
  { id: "4", name: "Alice Williams", email: "alice@example.com", role: "Viewer", status: "inactive", lastActive: "2024-10-15T16:30:00Z", invitedAt: "2024-03-10T12:00:00Z" },
];

export function TabAgents({ organization }: TabAgentsProps | any) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  const filteredAgents = mockAgents.filter((agent) => {
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Agents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{organization.stats.totalAgents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{organization.stats.activeAgents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Invites</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">{organization.stats.pendingInvites}</div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <Input
            placeholder="Search agents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import CSV
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Invite Agent
          </Button>
        </div>
      </div>

      {/* Agents Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Last Active</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAgents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-foreground">{agent.name}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{agent.email}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{agent.role}</td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                          agent.status === "active" && "bg-success/10 text-success",
                          agent.status === "pending" && "bg-warning/10 text-warning",
                          agent.status === "inactive" && "bg-muted text-muted-foreground"
                        )}
                      >
                        {agent.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {agent.lastActive ? new Date(agent.lastActive).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setActionMenu(actionMenu === agent.id ? null : agent.id)}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                        {actionMenu === agent.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActionMenu(null)} />
                            <div className="absolute right-0 top-10 z-50 w-48 rounded-lg border border-border bg-card shadow-lg">
                              <button className="flex w-full items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-accent/20 rounded-t-lg">
                                <UserCheck className="h-4 w-4" />
                                View Profile
                              </button>
                              <button className="flex w-full items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-accent/20">
                                <Mail className="h-4 w-4" />
                                Resend Invite
                              </button>
                              <button className="flex w-full items-center gap-3 px-4 py-3 text-sm text-destructive hover:bg-accent/20 rounded-b-lg">
                                <UserX className="h-4 w-4" />
                                Deactivate
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
