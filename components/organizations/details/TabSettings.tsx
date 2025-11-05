"use client";

import { useState } from "react";
import { Organization } from "@/lib/types/organization";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TabSettingsProps {
  organization: Organization;
}

export function TabSettings({ organization }: TabSettingsProps | any) {
  const [expandedSections, setExpandedSections] = useState<string[]>(["general"]);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  return (
    <div className="space-y-4">
      {/* General Settings */}
      <Card>
        <CardHeader
          className="cursor-pointer hover:bg-accent/20/50"
          onClick={() => toggleSection("general")}
        >
          <div className="flex items-center justify-between">
            <CardTitle>General Settings</CardTitle>
            {isExpanded("general") ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </CardHeader>
        {isExpanded("general") && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Organization Name</label>
              <Input defaultValue={organization.name} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                defaultValue={organization.description}
                className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Language</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground">
                <option>English (US)</option>
                <option>English (UK)</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
            <Button>Save Changes</Button>
          </CardContent>
        )}
      </Card>

      {/* Access & Security */}
      {/* <Card>
        <CardHeader
          className="cursor-pointer hover:bg-accent/20/50"
          onClick={() => toggleSection("security")}
        >
          <div className="flex items-center justify-between">
            <CardTitle>Access & Security</CardTitle>
            {isExpanded("security") ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </CardHeader>
        {isExpanded("security") && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Session Timeout (minutes)</label>
              <Input type="number" defaultValue="30" />
            </div>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="h-4 w-4 rounded border-border text-primary" />
              <div>
                <span className="text-sm font-medium text-foreground">Require Two-Factor Authentication</span>
                <p className="text-xs text-muted-foreground">All users must enable 2FA</p>
              </div>
            </label>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">IP Whitelist</label>
              <textarea
                placeholder="Enter IP addresses, one per line"
                className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              />
              <p className="text-xs text-muted-foreground">Leave empty to allow all IPs</p>
            </div>
            <Button>Save Changes</Button>
          </CardContent>
        )}
      </Card> */}

      {/* Custom Domain */}
      <Card>
        <CardHeader
          className="cursor-pointer hover:bg-accent/20/50"
          onClick={() => toggleSection("domain")}
        >
          <div className="flex items-center justify-between">
            <CardTitle>Custom Domain</CardTitle>
            {isExpanded("domain") ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </CardHeader>
        {isExpanded("domain") && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Custom Domain</label>
              <Input
                placeholder="portal.yourdomain.com"
                defaultValue={organization.tenant.customDomain}
              />
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium text-foreground mb-2">DNS Configuration</p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Add the following DNS records:</p>
                <div className="font-mono text-xs bg-background p-2 rounded">
                  CNAME portal {organization.tenant.subdomain}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn(
                "inline-flex rounded-full px-3 py-1 text-xs font-medium",
                organization.tenant.sslStatus === "active" && "bg-success/10 text-success",
                organization.tenant.sslStatus === "pending" && "bg-warning/10 text-warning"
              )}>
                SSL: {organization.tenant.sslStatus}
              </span>
            </div>
            <Button>Verify Domain</Button>
          </CardContent>
        )}
      </Card>

      {/* Data & Storage */}
      <Card>
        <CardHeader
          className="cursor-pointer hover:bg-accent/20/50"
          onClick={() => toggleSection("storage")}
        >
          <div className="flex items-center justify-between">
            <CardTitle>Data & Storage</CardTitle>
            {isExpanded("storage") ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </CardHeader>
        {isExpanded("storage") && (
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Storage Usage</p>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{organization.stats.storageUsed} GB used</span>
                  <span className="text-muted-foreground">of {organization.stats.storageQuota} GB</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${(organization.stats.storageUsed / organization.stats.storageQuota) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Storage Quota (GB)</label>
              <Input type="number" defaultValue={organization.stats.storageQuota} />
            </div>
            <Button>Update Quota</Button>
          </CardContent>
        )}
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive">
        <CardHeader
          className="cursor-pointer hover:bg-destructive/5"
          onClick={() => toggleSection("danger")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
            </div>
            {isExpanded("danger") ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </CardHeader>
        {isExpanded("danger") && (
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
              <p className="text-sm font-medium text-foreground mb-2">Suspend Organization</p>
              <p className="text-sm text-muted-foreground mb-3">
                Temporarily disable access to this organization. Users will not be able to log in.
              </p>
              <Button variant="outline" className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground">
                Suspend Organization
              </Button>
            </div>
            <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
              <p className="text-sm font-medium text-foreground mb-2">Delete Organization</p>
              <p className="text-sm text-muted-foreground mb-3">
                Permanently delete this organization and all associated data. This action cannot be undone.
              </p>
              <Button variant="destructive">
                Delete Organization
              </Button>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
