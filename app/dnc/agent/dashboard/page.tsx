"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTenant } from "@/app/tenant/TenantContext";
import { UserSidebar } from "@/components/user-sidebar";
import {
  Shield,
  LogOut,
  Menu,
  Plus,
  Search,
  FileText,
  ArrowRight,
} from "lucide-react";
import { useBranding } from "../../BrandingContext";
import Image from "next/image";

interface DNCStats {
  total_entries: number;
  active_entries: number;
  total_agents: number;
  compliance_rate: number;
}

export default function AgentDashboard() {
  const router = useRouter();
  const { tenant, loading: tenantLoading } = useTenant();
  const [stats, setStats] = useState<DNCStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userName, setUserName] = useState<string>("Agent");
  const { branding } = useBranding();

  useEffect(() => {
    if (!tenantLoading && tenant) {
      fetchDashboardStats();
    }

    // Get user name from local storage
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        const name = user.first_name || user.agent_name || user.name || "Agent";
        setUserName(name);
      } catch (error) {
        console.error("Failed to parse user data:", error);
      }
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

      const activeEntries =
        entriesData.entries?.filter((e: any) => e.status === "active").length ||
        0;

      const compliantAgents =
        agentsData.agents?.filter((a: any) => a.compliance_accepted).length ||
        0;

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
      description:
        "Register new phone numbers to the Internal Do Not Call registry",
      icon: Plus,
      gradient: "from-blue-500 to-indigo-600",
      iconBg: "bg-gradient-to-br from-blue-200 to-indigo-200",
      lightBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      id: "verify",
      title: "Verify Numbers",
      description:
        "Search and verify phone numbers against IDNC and National DNC",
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
  const primaryColor = branding?.primaryColor || "#6366f1";
  const secondaryColor = branding?.secondaryColor || "#8b5cf6";
  const renderContent = () => {
    if (activeView === "add") {
      router.push("/dnc/add-entry");
      return null;
    }
    if (activeView === "verify") {
      router.push("/dnc/verify");
      return null;
    }
    if (activeView === "entries") {
      router.push("/dnc/my-entries");
      return null;
    }

    return (
      <div className="space-y-6">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Welcome Back!
          </h2>
          <p className="text-muted-foreground">
            Manage your IDNC entries and verify phone numbers
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {dashboardCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className={`group cursor-pointer border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${card.lightBg} rounded-2xl p-6 relative overflow-hidden`}
                onClick={() => setActiveView(card.id)}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-2xl`}
                ></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`p-3 ${card.iconBg} rounded-xl shadow-md group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className={`w-6 h-6 ${card.iconColor}`} />
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Section */}
        <div className="mt-8 shadow-lg border-0 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-200 to-orange-200 flex items-center justify-center shadow-md">
              <Shield className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-xl font-bold">Important Reminders</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white shadow-sm">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-200 to-orange-200 flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-amber-700 text-sm font-bold">1</span>
              </div>
              <p className="text-sm leading-relaxed text-gray-700">
                Always verify numbers against the National DNC Registry in
                addition to IDNC before making calls
              </p>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white shadow-sm">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-200 to-orange-200 flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-amber-700 text-sm font-bold">2</span>
              </div>
              <p className="text-sm leading-relaxed text-gray-700">
                TCPA violations can result in penalties of $500-$1,500 per call.
                Stay compliant!
              </p>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white shadow-sm">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-200 to-orange-200 flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-amber-700 text-sm font-bold">3</span>
              </div>
              <p className="text-sm leading-relaxed text-gray-700">
                Keep your IDNC entries up to date to ensure you&apos;re not
                contacted on unwanted numbers
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative background accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-rose-400 to-transparent opacity-40 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-yellow-400 to-transparent opacity-30 rounded-tr-full pointer-events-none" />
      {/* Fixed Header */}
      <header className="bg-white border-b border-gray-200 shadow-lg z-20 flex-shrink-0">
        <div className="px-3 py-3 md:px-8 md:py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-shrink-0 hidden sm:block">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl blur-sm opacity-50"></div>
              <div className="relative p-2 md:p-3 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl shadow-xl">
                <div className="flex items-center gap-2">
                  {branding?.logoUrl && typeof branding.logoUrl === "string" ? (
                    <Image
                      src={branding.logoUrl}
                      alt={branding.organizationName || "Logo"}
                      width={40}
                      height={40}
                      unoptimized
                      className="rounded-lg w-[170px] h-auto"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent truncate">
                IDNC Dashboard
              </h1>
              <p className="text-xs md:text-sm text-gray-600 font-medium hidden sm:block truncate">
                Welcome back
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-6 flex-shrink-0">
            <div className="hidden lg:flex items-center gap-3 px-3 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm text-gray-600 font-medium">
                {userName}
              </span>
            </div>
            <button
              onClick={() =>{ router.push("/dnc/login");localStorage.clear();sessionStorage.clear();}}
              className="gap-1 md:gap-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl font-semibold text-xs md:text-sm flex items-center"
            >
              <LogOut className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with Fixed Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block flex-shrink-0">
          <UserSidebar activeView={activeView} onViewChange={setActiveView} />
        </div>
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background/70 backdrop-blur">
          {renderContent()}
        </main>
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-64 bg-white h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <UserSidebar
              activeView={activeView}
              onViewChange={(view) => {
                setActiveView(view);
                setMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
