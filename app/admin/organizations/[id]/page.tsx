"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { Organization } from "@/lib/types/organization";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Mail, Power, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TabNavigation } from "@/components/organizations/details/TabNavigation";
import { TabOverview } from "@/components/organizations/details/TabOverview";
import { TabAgents } from "@/components/organizations/details/TabAgents";
import { TabBrandingSEO } from "@/components/organizations/details/TabBrandingSEO";
import { TabSettings } from "@/components/organizations/details/TabSettings";
import { TabActivity } from "@/components/organizations/details/TabActivity";

export default function OrganizationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { organizations } = useSelector((state: RootState) => state.admin);
  const [activeTab, setActiveTab] = useState("overview");
  const [organization, setOrganization] = useState<Organization | null>(null);

  useEffect(() => {
    const org = organizations.find((o) => o.id === params.id);
    if (org) {
      setOrganization(org);
    }
  }, [params.id, organizations]);

  if (!organization) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-muted-foreground">Organization not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/admin/organizations")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{organization.name}</h1>
              <p className="text-muted-foreground">{organization.tenant.subdomain}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium",
              organization.status === "active" && "bg-success/10 text-success",
              organization.status === "pending" && "bg-warning/10 text-warning",
              organization.status === "suspended" && "bg-destructive/10 text-destructive",
              organization.status === "provisioning" && "bg-primary/10 text-primary"
            )}
          >
            {organization.status === "provisioning" && (
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            )}
            {organization.status}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => router.push(`/admin/organizations/new?edit=${organization.id}`)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Button>
        <Button variant="outline">
          <Mail className="mr-2 h-4 w-4" />
          Resend Invite
        </Button>
        <Button variant="outline">
          <Power className="mr-2 h-4 w-4" />
          {organization.status === "suspended" ? "Activate" : "Suspend"}
        </Button>
        <Button variant="outline" className="text-destructive hover:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>

      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "overview" && <TabOverview organization={organization} />}
        {activeTab === "agents" && <TabAgents organization={organization} />}
        {activeTab === "branding" && <TabBrandingSEO organization={organization} />}
        {activeTab === "settings" && <TabSettings organization={organization} />}
        {activeTab === "activity" && <TabActivity organization={organization} />}
      </div>
    </div>
  );
}
