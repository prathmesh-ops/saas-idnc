"use client";

import { useState } from "react";
import { Organization } from "@/lib/types/organization";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface TabActivityProps {
  organization: Organization | any;
}

const mockActivity = [
  { id: "1", timestamp: "2024-11-03T10:30:00Z", user: "Admin User", action: "Updated branding", details: "Changed primary color", ipAddress: "192.168.1.100", actionType: "update" },
  { id: "2", timestamp: "2024-11-03T09:15:00Z", user: "John Doe", action: "Invited agent", details: "Sent invitation to jane@example.com", ipAddress: "192.168.1.101", actionType: "invite" },
  { id: "3", timestamp: "2024-11-02T16:45:00Z", user: "Admin User", action: "Created organization", details: "Organization setup completed", ipAddress: "192.168.1.100", actionType: "create" },
];

export function TabActivity({ organization }: TabActivityProps | any) {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Activity Log</h3>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search activity..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground"
        >
          <option value="all">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="invite">Invite</option>
        </select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Timestamp</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">User</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Action</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">Details</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-foreground">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mockActivity.map((activity) => (
                  <tr key={activity.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">{activity.user}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                        activity.actionType === "create" && "bg-success/10 text-success",
                        activity.actionType === "update" && "bg-primary/10 text-primary",
                        activity.actionType === "invite" && "bg-warning/10 text-warning"
                      )}>
                        {activity.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{activity.details}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{activity.ipAddress}</td>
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
