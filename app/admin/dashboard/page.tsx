"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Users, Activity, TrendingUp, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SlideOutPanel } from "@/components/admin/SlideOutPanel";

const metrics = [
  {
    id: "organizations",
    title: "Total Organizations",
    value: "24",
    change: "+12%",
    icon: Building2,
    color: "text-primary",
  },
  {
    id: "users",
    title: "Active Users",
    value: "1,429",
    change: "+8%",
    icon: Users,
    color: "text-success",
  },
  {
    id: "activity",
    title: "Daily Activity",
    value: "3,842",
    change: "+23%",
    icon: Activity,
    color: "text-warning",
  },
  {
    id: "growth",
    title: "Growth Rate",
    value: "18.2%",
    change: "+5%",
    icon: TrendingUp,
    color: "text-accent",
  },
];

const topOrganizations = [
  { id: 1, name: "Acme Corporation", domain: "acme.com", users: 245, activity: 1250, status: "active" },
  { id: 2, name: "TechStart Inc", domain: "techstart.com", users: 189, activity: 980, status: "active" },
  { id: 3, name: "Global Solutions", domain: "globalsol.com", users: 156, activity: 750, status: "active" },
  { id: 4, name: "Innovation Labs", domain: "innovate.io", users: 134, activity: 620, status: "active" },
  { id: 5, name: "Digital Dynamics", domain: "digidyn.com", users: 98, activity: 450, status: "active" },
];

const recentActivity = [
  { id: 1, user: "John Doe", action: "Created organization", target: "Acme Corp", time: "5 minutes ago" },
  { id: 2, user: "Jane Smith", action: "Updated role", target: "Admin Role", time: "15 minutes ago" },
  { id: 3, user: "Mike Johnson", action: "Invited user", target: "user@example.com", time: "1 hour ago" },
  { id: 4, user: "Sarah Wilson", action: "Deleted organization", target: "Old Corp", time: "2 hours ago" },
  { id: 5, user: "Tom Brown", action: "Modified permissions", target: "Editor Role", time: "3 hours ago" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [selectedPanel, setSelectedPanel] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your platform activity</p>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Card
            key={metric.id}
            className="cursor-pointer transition-shadow hover:shadow-lg"
            onClick={() => setSelectedPanel(metric.id)}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <metric.icon className={`h-5 w-5 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{metric.value}</div>
              <p className="text-xs text-success">
                {metric.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Organizations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Top Organizations by Activity</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedPanel("organizations")}
              >
                <Eye className="mr-2 h-4 w-4" />
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topOrganizations.map((org) => (
                <div
                  key={org.id}
                  className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-accent/20 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => router.push(`/admin/organizations/${org.id}`)}
                >
                  <div className="flex-1">
                    <p className="font-medium text-primary hover:underline">{org.name}</p>
                    <p className="text-sm text-muted-foreground">{org.domain}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{org.users} users</p>
                    <p className="text-xs text-muted-foreground">{org.activity} activities</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <Activity className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{activity.user}</span> {activity.action}
                    </p>
                    <p className="text-sm text-muted-foreground">{activity.target}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Slide-out Panel for Organizations List */}
      <SlideOutPanel
        isOpen={selectedPanel === "organizations"}
        onClose={() => setSelectedPanel(null)}
        title="All Organizations"
        width="lg"
      >
        <div className="space-y-4">
          {topOrganizations.map((org) => (
            <div
              key={org.id}
              className="rounded-lg border border-border p-6 hover:bg-accent"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{org.name}</h3>
                  <p className="text-sm text-muted-foreground">{org.domain}</p>
                </div>
                <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                  {org.status}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold text-foreground">{org.users}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Activity Count</p>
                  <p className="text-2xl font-bold text-foreground">{org.activity}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm">
                  View Details
                </Button>
                <Button variant="ghost" size="sm">
                  Settings
                </Button>
              </div>
            </div>
          ))}
        </div>
      </SlideOutPanel>
    </div>
  );
}
