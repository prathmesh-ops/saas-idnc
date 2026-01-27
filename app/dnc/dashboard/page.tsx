"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTenant } from "@/app/tenant/TenantContext";
import { useBranding } from "@/app/dnc/BrandingContext";
import { UserSidebar } from "@/components/user-sidebar";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { Shield, Plus, Search, FileText, ArrowRight, TrendingUp, CheckCircle, AlertCircle, Sparkles } from "lucide-react";
import Head from "next/head";
import { generateDashboardSchema } from "@/lib/jsonld";
import { usePermissions } from "@/contexts/PermissionContext";

interface DNCStats {
  total_entries: number;
  active_entries: number;
  total_agents: number;
  compliance_rate: number;
}

export default function DNCDashboard() {
  const router = useRouter();
  const { tenant, loading: tenantLoading } = useTenant();
  const { branding } = useBranding();
  const { hasPermission } = usePermissions();
  const [stats, setStats] = useState<DNCStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("home");
  const [subdomain, setSubdomain] = useState<string>('dnc');

  // Check if user can access dashboard
  useEffect(() => {
    if (!hasPermission('dnc_entries', 'read') && !hasPermission('dnc_agents', 'read')) {
      router.push('/dnc/unauthorized');
      return;
    }
  }, [hasPermission, router]);

  // Extract subdomain
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      const sub = host.split('.')[0] || 'dnc';
      setSubdomain(sub);
    }
  }, []);

  // Generate JSON-LD schemas
  const dashboardSchemas = generateDashboardSchema(
    `https://${subdomain}.onpointsoft.com`,
    'dnc-admin',
    tenant?.name
  );

  useEffect(() => {
    if (!tenantLoading && tenant) {
      fetchDashboardStats();
    }
  }, [tenant, tenantLoading]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      
      // Fetch DNC entries
      const entriesRes = await fetch("/api/dnc/entries");
      const entriesData = await entriesRes.json();
      
      // Fetch agents
      const agentsRes = await fetch("/api/dnc/agents");
      const agentsData = await agentsRes.json();

      const activeEntries = entriesData.entries?.filter(
        (e: any) => e.status === "active"
      ).length || 0;

      const compliantAgents = agentsData.agents?.filter(
        (a: any) => a.compliance_accepted
      ).length || 0;

      setStats({
        total_entries: entriesData.total || 0,
        active_entries: activeEntries,
        total_agents: agentsData.total || 0,
        compliance_rate:
          agentsData.total > 0
            ? Math.round((compliantAgents / agentsData.total) * 100)
            : 0,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (tenantLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const dashboardCards = [
    {
      id: "add",
      title: "Add to IDNC",
      description: "Register new phone numbers to the Internal Do Not Call registry",
      icon: Plus,
      gradient: "from-blue-500 to-indigo-600",
      iconBg: "bg-gradient-to-br from-blue-200 to-indigo-200",
      lightBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      id: "verify",
      title: "Verify Numbers",
      description: "Search and verify phone numbers against IDNC and National DNC",
      icon: Search,
      gradient: "from-emerald-500 to-teal-600",
      iconBg: "bg-gradient-to-br from-emerald-200 to-teal-200",
      lightBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      id: "entries",
      title: "My Entries",
      description: "View and manage your registered IDNC entries",
      icon: FileText,
      gradient: "from-purple-500 to-pink-600",
      iconBg: "bg-gradient-to-br from-purple-200 to-pink-200",
      lightBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
  ];

  // Handle view changes with routing like admin
  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view === "add") {
      router.push("/dnc/add-entry");
    } else if (view === "verify") {
      router.push("/dnc/verify");
    } else if (view === "entries") {
      router.push("/dnc/my-entries");
    } else if (view === "home") {
      router.push("/dnc/dashboard");
    }
  };

  const renderContent = () => {
    return (
      <div className="space-y-8">
        {/* Welcome Hero Section with Animation */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-primary/3 to-transparent rounded-3xl p-8 border border-primary/10 animate-in fade-in-50 slide-in-from-top-4 duration-500">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              {/* <div className="p-3 bg-gradient-to-br from-primary to-primary/80 rounded-2xl shadow-lg animate-bounce">
                <Sparkles className="w-6 h-6 text-white" />
              </div> */}
              <div>
                <h2 className="text-4xl font-bold tracking-tight text-foreground">Welcome Back!</h2>
                <p className="text-muted-foreground mt-1">
                  {branding?.organizationName || 'West USA'} Internal DNC Management
                </p>
              </div>
            </div>
            <p className="text-foreground/80 max-w-2xl">
              Manage your IDNC entries, verify phone numbers, and ensure compliance with DNC regulations.
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        {/* {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in-50 slide-in-from-bottom-4 duration-500" style={{ animationDelay: '100ms' }}>
            <div className="group bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-blue-600 opacity-50" />
              </div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-1">Total Entries</p>
              <p className="text-3xl font-bold text-blue-600">{stats.total_entries}</p>
              <p className="text-xs text-blue-600/70 mt-1">{stats.active_entries} active</p>
            </div>
            <div className="group bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-green-950/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-600 opacity-50" />
              </div>
              <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200 mb-1">Compliance Rate</p>
              <p className="text-3xl font-bold text-emerald-600">{stats.compliance_rate}%</p>
              <p className="text-xs text-emerald-600/70 mt-1">Organization wide</p>
            </div>
            <div className="group bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-800 rounded-2xl p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-purple-600 opacity-50" />
              </div>
              <p className="text-sm font-medium text-purple-900 dark:text-purple-200 mb-1">Protected Numbers</p>
              <p className="text-3xl font-bold text-purple-600">{stats.active_entries}</p>
              <p className="text-xs text-purple-600/70 mt-1">In DNC registry</p>
            </div>
          </div>
        )} */}
        
        {/* Quick Action Cards with Enhanced Animations */}
        <div>
          <h3 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
            <div className="w-1 h-8 bg-gradient-to-b from-primary to-primary/50 rounded-full" />
            Quick Actions
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {dashboardCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className={`group cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] ${card.lightBg} rounded-2xl p-6 relative overflow-hidden animate-in fade-in-50 slide-in-from-bottom-4`}
                  style={{ animationDelay: `${(index + 1) * 150}ms` }}
                  onClick={() => handleViewChange(card.id)}
                >
                  {/* Animated gradient overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-2xl`}></div>
                  
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-5">
                      <div className={`p-3.5 ${card.iconBg} rounded-2xl shadow-lg group-hover:scale-125 group-hover:rotate-6 transition-all duration-500`}>
                        <Icon className={`w-7 h-7 ${card.iconColor}`} />
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                        <span className="text-xs font-semibold text-foreground">Go</span>
                        <ArrowRight className="w-5 h-5 text-foreground group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors duration-300">{card.title}</h3>
                    <p className="text-sm leading-relaxed text-foreground/70">
                      {card.description}
                    </p>
                  </div>
                  
                  {/* Bottom accent line */}
                  <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${card.gradient} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 rounded-b-2xl`} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Important Reminders with Enhanced UI */}
        <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500" style={{ animationDelay: '500ms' }}>
          <div className="relative overflow-hidden shadow-xl border-0 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 dark:from-amber-950/20 dark:via-orange-950/20 dark:to-amber-950/20 rounded-3xl p-6 border border-amber-200 dark:border-amber-800">
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-amber-400/20 to-transparent rounded-full blur-3xl -mr-24 -mt-24" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg animate-pulse">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-amber-900 dark:text-amber-100">Important Reminders</h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300">Stay compliant with DNC regulations</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="group flex items-start gap-4 p-5 rounded-2xl bg-white dark:bg-gray-900 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-amber-100 dark:border-amber-900">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-white text-sm font-bold">1</span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground pt-2">
                    <span className="font-semibold">Dual Verification Required:</span> Always verify numbers against the National DNC Registry in addition to IDNC before making calls
                  </p>
                </div>
                <div className="group flex items-start gap-4 p-5 rounded-2xl bg-white dark:bg-gray-900 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-amber-100 dark:border-amber-900">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-white text-sm font-bold">2</span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground pt-2">
                    <span className="font-semibold">TCPA Compliance:</span> Violations can result in penalties of <span className="text-red-600 dark:text-red-400 font-bold">$500-$1,500 per call</span>. Stay compliant to avoid fines!
                  </p>
                </div>
                <div className="group flex items-start gap-4 p-5 rounded-2xl bg-white dark:bg-gray-900 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-amber-100 dark:border-amber-900">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-white text-sm font-bold">3</span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground pt-2">
                    <span className="font-semibold">Keep Updated:</span> Regularly update your IDNC entries to ensure you're not contacted on unwanted numbers
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Head>
        {dashboardSchemas.map((schema, index) => (
          <script
            key={`jsonld-${index}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema),
            }}
          />
        ))}
      </Head>
      <DashboardLayout
        title="IDNC Dashboard"
        subtitle="Agent Portal - Manage your DNC entries and verify numbers efficiently"
        sidebar={
          <UserSidebar 
            activeView={activeView} 
            onViewChange={handleViewChange}
            stats={{
              totalEntries: stats?.total_entries || 0,
              thisMonth: stats?.active_entries || 0
            }}
          />
        }
      >
        {renderContent()}
      </DashboardLayout>
    </>
  );
}
