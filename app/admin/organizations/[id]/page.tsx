"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { fetchOrganization, updateOrganization, deleteOrganization as deleteOrgAction } from "@/store/actions/organizationActions";
import type { Organization as APIOrganization } from "@/store/actions/organizationActions";
import { Loader2, Building2, Users, Activity, TrendingUp, Shield, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  // Transform API data to match UI structure
  const transformedOrganization = currentOrganization ? {
    ...currentOrganization,
    name: currentOrganization.organization_name,
    slug: currentOrganization.subdomain,
    createdAt: currentOrganization.created_at,
    description: currentOrganization.description || currentOrganization.tagline,
    admin: {
      name: "Admin User", // Default - can be fetched from API if available
      email: "admin@" + currentOrganization.custom_domain,
      phone: currentOrganization.contact_number,
      status: "active",
      lastLogin: null,
    },
    tenant: {
      subdomain: currentOrganization.subdomain + ".yourdomain.com",
      customDomain: currentOrganization.custom_domain,
      sslStatus: "active",
    },
    stats: {
      totalAgents: currentOrganization.agents_count || 0,
      activeAgents: currentOrganization.agents_count || 0,
      pendingInvites: 0,
      storageUsed: 0,
      storageQuota: 10,
    },
    branding: {
      logo: currentOrganization.logo_url,
      favicon: currentOrganization.favicon_url,
      primaryColor: currentOrganization.primary_color,
      secondaryColor: currentOrganization.secondary_color,
      metaTitle: currentOrganization.tagline || currentOrganization.organization_name,
      metaDescription: currentOrganization.description || "",
      metaKeywords: [],
    },
  } : null;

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

  if (!transformedOrganization) {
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
    <div className="space-y-8 p-6">
      {/* Header */}
      <Card className="border-2 bg-gradient-to-br from-card via-card to-card/50 dark:from-card dark:via-card dark:to-card/80 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push("/admin/organizations")}
                className="mt-1 hover:bg-primary/10 dark:hover:bg-primary/20 transition-all"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 dark:from-primary/30 dark:to-purple-500/30">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <div className="space-y-1">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
                    {transformedOrganization.organization_name}
                  </h1>
                  <p className="text-lg text-muted-foreground">{transformedOrganization.subdomain}.onpointsoft.com</p>
                  <p className="text-sm text-muted-foreground font-mono">ID: {transformedOrganization.organization_id}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-lg",
                  transformedOrganization.status === "active" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
                  transformedOrganization.status === "pending_activation" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                  transformedOrganization.status === "suspended" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                  transformedOrganization.status === "inactive" && "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                )}
              >
                {transformedOrganization.status === "pending_activation" && (
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-600 dark:bg-amber-400" />
                )}
                {transformedOrganization.status === "active" && (
                  <CheckCircle className="h-4 w-4" />
                )}
                {transformedOrganization.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-primary/50 dark:hover:border-primary/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 group-hover:from-blue-500/20 group-hover:to-blue-600/10 dark:group-hover:from-blue-500/30 dark:group-hover:to-blue-600/20 transition-all">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Agents</p>
                <p className="text-3xl font-bold text-foreground">{transformedOrganization.stats.totalAgents}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-emerald-500/50 dark:hover:border-emerald-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 dark:from-emerald-500/20 dark:to-emerald-600/10 group-hover:from-emerald-500/20 group-hover:to-emerald-600/10 dark:group-hover:from-emerald-500/30 dark:group-hover:to-emerald-600/20 transition-all">
                <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Agents</p>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{transformedOrganization.stats.activeAgents}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-purple-500/50 dark:hover:border-purple-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 group-hover:from-purple-500/20 group-hover:to-purple-600/10 dark:group-hover:from-purple-500/30 dark:group-hover:to-purple-600/20 transition-all">
                <Activity className="h-6 w-6 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Storage Used</p>
                <p className="text-3xl font-bold text-foreground">{transformedOrganization.stats.storageUsed}GB</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1 border-2 hover:border-orange-500/50 dark:hover:border-orange-500/30 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 group-hover:from-orange-500/20 group-hover:to-orange-600/10 dark:group-hover:from-orange-500/30 dark:group-hover:to-orange-600/20 transition-all">
                <TrendingUp className="h-6 w-6 text-orange-600 dark:text-orange-400 group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Invites</p>
                <p className="text-3xl font-bold text-foreground">{transformedOrganization.stats.pendingInvites}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <Card className="border-2 bg-gradient-to-br from-card to-card/50 dark:from-card dark:to-card/80">
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              onClick={() => router.push(`/admin/organizations/new?edit=${transformedOrganization.id}`)}
              className="gap-2 hover:bg-primary/10 dark:hover:bg-primary/20 transition-all"
            >
              <Edit className="h-4 w-4" />
              Edit Organization
            </Button>
            <Button 
              variant="outline"
              className="gap-2 hover:bg-blue-500/10 dark:hover:bg-blue-500/20 transition-all"
            >
              <Mail className="h-4 w-4" />
              Resend Invite
            </Button>
            <Button 
              variant="outline" 
              onClick={handleSuspend}
              disabled={isSuspending}
              className="gap-2 hover:bg-orange-500/10 dark:hover:bg-orange-500/20 transition-all"
            >
              {isSuspending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Power className="h-4 w-4" />
              )}
              {transformedOrganization.status === "suspended" ? "Activate Organization" : "Suspend Organization"}
            </Button>
            <Button 
              variant="outline" 
              className="gap-2 text-red-600 dark:text-red-400 hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-all"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete Organization
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "overview" && <TabOverview organization={transformedOrganization} />}
        {/* {activeTab === "agents" && <TabAgents organization={transformedOrganization} />} */}
        {activeTab === "branding" && <TabBrandingSEO organization={transformedOrganization} />}
        {/* {activeTab === "settings" && <TabSettings organization={transformedOrganization} />} */}
        {activeTab === "activity" && <TabActivity organization={transformedOrganization} />}
      </div>
    </div>
  );
}
