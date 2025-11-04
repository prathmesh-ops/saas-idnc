"use client";

import { Organization } from "@/lib/types/organization";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, CheckCircle, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface TabOverviewProps {
  organization: Organization | any;
}

export function TabOverview({ organization }: TabOverviewProps | any) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const storagePercentage = (organization.stats?.storageUsed / organization.stats?.storageQuota) * 100;

  return (
    <div className="space-y-6">
      {/* 4-Card Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Organization Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Organization Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-medium text-foreground">{organization.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Slug</p>
              <p className="font-mono text-sm text-foreground">{organization.slug}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <span
                className={cn(
                  "inline-flex rounded-full px-2 py-1 text-xs font-medium",
                  organization.status === "active" && "bg-success/10 text-success",
                  organization.status === "pending" && "bg-warning/10 text-warning",
                  organization.status === "suspended" && "bg-destructive/10 text-destructive"
                )}
              >
                {organization.status}
              </span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="text-sm text-foreground">
                {new Date(organization.createdAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Admin Contact */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Admin Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-medium text-foreground">{organization.admin.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm text-foreground">{organization.admin.email}</p>
            </div>
            {organization.admin.phone && (
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="text-sm text-foreground">{organization.admin.phone}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <span
                className={cn(
                  "inline-flex rounded-full px-2 py-1 text-xs font-medium",
                  organization.admin.status === "active" && "bg-success/10 text-success",
                  organization.admin.status === "pending" && "bg-warning/10 text-warning"
                )}
              >
                {organization.admin.status}
              </span>
            </div>
            {organization.admin.lastLogin && (
              <div>
                <p className="text-xs text-muted-foreground">Last Login</p>
                <p className="text-sm text-foreground">
                  {new Date(organization.admin.lastLogin).toLocaleString()}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Card 3: Tenant Access */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tenant Access</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Subdomain URL</p>
              <div className="flex items-center gap-2">
                <p className="flex-1 truncate font-mono text-sm text-primary">
                  {organization.tenant.subdomain}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => copyToClipboard(`https://${organization.tenant.subdomain}`)}
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-success" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            {organization.tenant.customDomain && (
              <div>
                <p className="text-xs text-muted-foreground">Custom Domain</p>
                <p className="font-mono text-sm text-foreground">
                  {organization.tenant.customDomain}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">SSL Status</p>
              <span
                className={cn(
                  "inline-flex rounded-full px-2 py-1 text-xs font-medium",
                  organization.tenant.sslStatus === "active" && "bg-success/10 text-success",
                  organization.tenant.sslStatus === "pending" && "bg-warning/10 text-warning",
                  organization.tenant.sslStatus === "failed" && "bg-destructive/10 text-destructive"
                )}
              >
                {organization.tenant.sslStatus}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Total Agents</p>
              <p className="text-2xl font-bold text-foreground">
                {organization.stats.totalAgents}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active Agents</p>
              <p className="text-lg font-semibold text-success">
                {organization.stats.activeAgents}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending Invites</p>
              <p className="text-lg font-semibold text-warning">
                {organization.stats.pendingInvites}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Storage Used</p>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">
                    {organization.stats.storageUsed} GB
                  </span>
                  <span className="text-muted-foreground">
                    / {organization.stats.storageQuota} GB
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full transition-all",
                      storagePercentage > 90
                        ? "bg-destructive"
                        : storagePercentage > 75
                        ? "bg-warning"
                        : "bg-success"
                    )}
                    style={{ width: `${Math.min(storagePercentage, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Provisioning Status (if status = provisioning) */}
      {organization.status === "provisioning" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Provisioning Status</CardTitle>
              <Button variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(organization.provisioning.steps).map(([key, completed]) => (
                <div key={key} className="flex items-center gap-3">
                  {completed ? (
                    <CheckCircle className="h-5 w-5 text-success" />
                  ) : (
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  )}
                  <span className="text-sm text-foreground capitalize">
                    {key.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              <Button variant="outline" size="sm">
                View Logs
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Description */}
      {organization.description && (
        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{organization.description}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
