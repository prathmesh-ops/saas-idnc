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
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
            System Activity Logs
          </h1>
          <p className="text-muted-foreground text-lg">Monitor all system activities and events in real-time</p>
        </div>
        <Button className="gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg hover:shadow-xl transition-all" size="lg">
          <Download className="h-4 w-4" />
          Export Logs
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-blue-500/50 dark:hover:border-blue-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Total Activities
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 group-hover:from-blue-500/20 group-hover:to-blue-600/10 dark:group-hover:from-blue-500/30 dark:group-hover:to-blue-600/20 transition-all">
              <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-foreground tracking-tight">1,937</div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              +12% from yesterday
            </span>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-emerald-500/50 dark:hover:border-emerald-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Active Users
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 dark:from-emerald-500/20 dark:to-emerald-600/10 group-hover:from-emerald-500/20 group-hover:to-emerald-600/10 dark:group-hover:from-emerald-500/30 dark:group-hover:to-emerald-600/20 transition-all">
              <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-foreground tracking-tight">342</div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              +8% from yesterday
            </span>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-red-500/50 dark:hover:border-red-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Failed Actions
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/10 to-red-600/5 dark:from-red-500/20 dark:to-red-600/10 group-hover:from-red-500/20 group-hover:to-red-600/10 dark:group-hover:from-red-500/30 dark:group-hover:to-red-600/20 transition-all">
              <ActivityIcon className="h-6 w-6 text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-red-600 dark:text-red-400 tracking-tight">23</div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              -5% from yesterday
            </span>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-purple-500/50 dark:hover:border-purple-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
              Success Rate
            </CardTitle>
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 group-hover:from-purple-500/20 group-hover:to-purple-600/10 dark:group-hover:from-purple-500/30 dark:group-hover:to-purple-600/20 transition-all">
              <Database className="h-6 w-6 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight">98.8%</div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              +0.3% from yesterday
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Activity Chart */}
      <Card className="border-2 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
        <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-purple-500/5 dark:from-primary/10 dark:to-purple-500/10">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2">
              <ActivityIcon className="h-5 w-5 text-primary" />
              <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-purple-400">Activity Overview</span>
            </CardTitle>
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
                      className="h-full bg-gradient-to-r from-primary to-purple-600 transition-all"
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
      <Card className="border-2 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search activities, users, or targets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 border-2 focus:border-primary/50 dark:focus:border-primary/30 focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-12 rounded-xl border-2 border-border hover:border-primary/30 dark:hover:border-primary/20 px-4 bg-background text-foreground font-medium transition-all cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="success">✓ Success</option>
              <option value="failed">✗ Failed</option>
              <option value="pending">⏳ Pending</option>
            </select>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="h-12 rounded-xl border-2 border-border hover:border-primary/30 dark:hover:border-primary/20 px-4 bg-background text-foreground font-medium transition-all cursor-pointer"
            >
              <option value="all">All Actions</option>
              <option value="create">➕ Create</option>
              <option value="update">✏️ Update</option>
              <option value="delete">🗑️ Delete</option>
              <option value="login">🔐 Login</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs Table */}
      <Card className="border-2 overflow-hidden bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-gradient-to-r from-primary/5 to-purple-500/5 dark:from-primary/10 dark:to-purple-500/10">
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
                {filteredLogs.map((log, index) => (
                  <tr
                    key={log.id}
                    className="group hover:bg-gradient-to-r hover:from-primary/5 hover:to-purple-500/5 dark:hover:from-primary/10 dark:hover:to-purple-500/10 transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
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
                          "inline-flex rounded-full px-3 py-1 text-xs font-medium uppercase",
                          log.status === "success" && "bg-success/10 text-success",
                          log.status === "failed" && "bg-destructive/10 text-destructive",
                          log.status === "pending" && "bg-warning/10 text-warning"
                        )}
                      >
                        {log.status.toUpperCase()}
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
