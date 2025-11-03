"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { fetchOrganization, updateOrganization, deleteOrganization as deleteOrgAction } from "@/store/actions/organizationActions";
import type { Organization as APIOrganization } from "@/store/actions/organizationActions";
import { Loader2 } from "lucide-react";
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
  const dispatch = useDispatch<AppDispatch>();
  const { currentOrganization, loading, error } = useSelector(
    (state: RootState) => state.organizations
  );
  const [activeTab, setActiveTab] = useState("overview");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSuspending, setIsSuspending] = useState(false);

  useEffect(() => {
    if (params.id) {
      dispatch(fetchOrganization(params.id as string));
    }
  }, [params.id, dispatch]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <p className="text-destructive font-semibold">Error loading organization</p>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button onClick={() => router.push("/admin/organizations")}>Back to Organizations</Button>
      </div>
    );
  }

  if (!currentOrganization) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-muted-foreground">Organization not found</p>
      </div>
    );
  }

  const handleSuspend = async () => {
    if (!currentOrganization) return;
    setIsSuspending(true);
    try {
      const newStatus = currentOrganization.status === "suspended" ? "active" : "suspended";
      await dispatch(updateOrganization(currentOrganization.id, { status: newStatus }));
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update organization status");
    } finally {
      setIsSuspending(false);
    }
  };

  const handleDelete = async () => {
    if (!currentOrganization) return;
    if (!confirm(`Are you sure you want to delete ${currentOrganization.organization_name}? This action cannot be undone.`)) {
      return;
    }
    setIsDeleting(true);
    try {
      await dispatch(deleteOrgAction(currentOrganization.id));
      router.push("/admin/organizations");
    } catch (error) {
      console.error("Failed to delete organization:", error);
      alert("Failed to delete organization");
      setIsDeleting(false);
    }
  };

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
              <h1 className="text-3xl font-bold text-foreground">{currentOrganization.organization_name}</h1>
              <p className="text-muted-foreground">{currentOrganization.subdomain}</p>
              <p className="text-xs text-muted-foreground">{currentOrganization.organization_id}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium",
              currentOrganization.status === "active" && "bg-success/10 text-success",
              currentOrganization.status === "pending_activation" && "bg-warning/10 text-warning",
              currentOrganization.status === "suspended" && "bg-destructive/10 text-destructive",
              currentOrganization.status === "inactive" && "bg-muted text-muted-foreground"
            )}
          >
            {currentOrganization.status === "pending_activation" && (
              <span className="h-2 w-2 animate-pulse rounded-full bg-warning" />
            )}
            {currentOrganization.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => router.push(`/admin/organizations/new?edit=${currentOrganization.id}`)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Button>
        <Button variant="outline">
          <Mail className="mr-2 h-4 w-4" />
          Resend Invite
        </Button>
        <Button 
          variant="outline" 
          onClick={handleSuspend}
          disabled={isSuspending}
        >
          {isSuspending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Power className="mr-2 h-4 w-4" />
          )}
          {currentOrganization.status === "suspended" ? "Activate" : "Suspend"}
        </Button>
        <Button 
          variant="outline" 
          className="text-destructive hover:text-destructive"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="mr-2 h-4 w-4" />
          )}
          Delete
        </Button>
      </div>

      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "overview" && <TabOverview organization={currentOrganization} />}
        {activeTab === "agents" && <TabAgents organization={currentOrganization} />}
        {activeTab === "branding" && <TabBrandingSEO organization={currentOrganization} />}
        {activeTab === "settings" && <TabSettings organization={currentOrganization} />}
        {activeTab === "activity" && <TabActivity organization={currentOrganization} />}
      </div>
    </div>
  );
}
