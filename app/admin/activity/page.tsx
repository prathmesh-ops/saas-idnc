"use client";

import { useState } from "react";
import { Download, Filter, Search, TrendingUp, Activity as ActivityIcon, Users, Database } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ActivityLog {
  id: number;
  timestamp: string;
  user: string;
  action: string;
  target: string;
  details: string;
  ipAddress: string;
  status: "success" | "failed" | "pending";
}

const activityLogs: ActivityLog[] = [
  {
    id: 1,
    timestamp: "2024-11-03 10:45:23",
    user: "John Doe",
    action: "Create Organization",
    target: "Acme Corp",
    details: "Created new organization with 5 initial users",
    ipAddress: "192.168.1.100",
    status: "success",
  },
  {
    id: 2,
    timestamp: "2024-11-03 10:30:15",
    user: "Jane Smith",
    action: "Update Role",
    target: "Admin Role",
    details: "Modified permissions for admin role",
    ipAddress: "192.168.1.101",
    status: "success",
  },
  {
    id: 3,
    timestamp: "2024-11-03 10:15:42",
    user: "Mike Johnson",
    action: "Delete User",
    target: "user@example.com",
    details: "Removed user from organization",
    ipAddress: "192.168.1.102",
    status: "failed",
  },
  {
    id: 4,
    timestamp: "2024-11-03 09:58:30",
    user: "Sarah Wilson",
    action: "Login",
    target: "System",
    details: "Successful authentication",
    ipAddress: "192.168.1.103",
    status: "success",
  },
  {
    id: 5,
    timestamp: "2024-11-03 09:45:12",
    user: "Tom Brown",
    action: "Update Settings",
    target: "Organization Settings",
    details: "Changed notification preferences",
    ipAddress: "192.168.1.104",
    status: "success",
  },
];

const chartData = [
  { period: "Mon", activities: 245 },
  { period: "Tue", activities: 312 },
  { period: "Wed", activities: 289 },
  { period: "Thu", activities: 356 },
  { period: "Fri", activities: 401 },
  { period: "Sat", activities: 178 },
  { period: "Sun", activities: 156 },
];

export default function ActivityLogsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("today");

  const filteredLogs = activityLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.target.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const maxActivity = Math.max(...chartData.map((d) => d.activities));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">System Activity Logs</h1>
          <p className="text-muted-foreground">Monitor all system activities and events</p>
        </div>
        <Button>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">1,937</div>
            <p className="text-xs text-success">+12% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">342</div>
            <p className="text-xs text-success">+8% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Failed Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">23</div>
            <p className="text-xs text-muted-foreground">-5% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">98.8%</div>
            <p className="text-xs text-success">+0.3% from yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Activity Overview</CardTitle>
            <div className="flex gap-2">
              {["today", "week", "month", "custom"].map((filter) => (
                <Button
                  key={filter}
                  variant={timeFilter === filter ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTimeFilter(filter)}
                  className="capitalize"
                >
                  {filter}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {chartData.map((data) => (
              <div key={data.period} className="flex items-center gap-4">
                <span className="w-12 text-sm text-muted-foreground">{data.period}</span>
                <div className="flex-1">
                  <div className="h-8 rounded-lg bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${(data.activities / maxActivity) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="w-16 text-right text-sm font-medium text-foreground">
                  {data.activities}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[300px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground"
        >
          <option value="all">All Status</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
        </select>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground"
        >
          <option value="all">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="login">Login</option>
        </select>
      </div>

      {/* Activity Logs Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Timestamp</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">User</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Action</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Target</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Details</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">IP Address</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 text-sm text-muted-foreground">{log.timestamp}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{log.user}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">{log.action}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{log.target}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">
                      {log.details}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{log.ipAddress}</td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                          log.status === "success" && "bg-success/10 text-success",
                          log.status === "failed" && "bg-destructive/10 text-destructive",
                          log.status === "pending" && "bg-warning/10 text-warning"
                        )}
                      >
                        {log.status}
                      </span>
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
