"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AgentLayout } from "@/components/agent/AgentLayout";
import {
  Shield,
  Plus,
  Search,
  FileText,
  ArrowRight,
  BarChart3,
  Users,
  Phone,
  TrendingUp,
  Home,
} from "lucide-react";

// Add custom styles
const customStyles = `
  .grid-pattern {
    background-image: 
      linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
    background-size: 50px 50px;
  }
  
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .animate-fadeInUp {
    animation: fadeInUp 0.6s ease-out forwards;
  }
  
  .animation-delay-200 {
    animation-delay: 200ms;
  }
  
  .animation-delay-400 {
    animation-delay: 400ms;
  }
  
  .animation-delay-600 {
    animation-delay: 600ms;
  }
  
  .animation-delay-1000 {
    animation-delay: 1000ms;
  }
  
  .animation-delay-1500 {
    animation-delay: 1500ms;
  }
  
  .animation-delay-900 {
    animation-delay: 900ms;
  }
  
  .animation-delay-1200 {
    animation-delay: 1200ms;
  }
  
  .animation-delay-500 {
    animation-delay: 500ms;
  }
  
  @keyframes float {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-10px);
    }
  }
  
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  
  @keyframes sparkle {
    0%, 100% {
      opacity: 0;
      transform: scale(0);
    }
    50% {
      opacity: 1;
      transform: scale(1);
    }
  }
  
  .animate-sparkle {
    animation: sparkle 2s ease-in-out infinite;
  }
  
  @keyframes morph {
    0%, 100% {
      border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
      transform: rotate(0deg) scale(1);
    }
    50% {
      border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%;
      transform: rotate(180deg) scale(1.1);
    }
  }
  
  .animate-morph {
    animation: morph 8s ease-in-out infinite;
  }
  
  @keyframes liquid {
    0%, 100% {
      border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
      transform: scale(1) rotate(0deg);
    }
    50% {
      border-radius: 40% 60% 60% 40% / 60% 40% 60% 40%;
      transform: scale(1.05) rotate(180deg);
    }
  }
  
  .animate-liquid {
    animation: liquid 6s ease-in-out infinite;
  }
  
  @keyframes pulse-glow {
    0%, 100% {
      box-shadow: 0 0 20px rgba(59, 130, 246, 0.4), inset 0 0 20px rgba(59, 130, 246, 0.1);
    }
    50% {
      box-shadow: 0 0 40px rgba(59, 130, 246, 0.8), inset 0 0 30px rgba(59, 130, 246, 0.2);
    }
  }
  
  .animate-pulse-glow {
    animation: pulse-glow 3s ease-in-out infinite;
  }
  
  @keyframes glow {
    0%, 100% {
      box-shadow: 0 0 5px rgba(59, 130, 246, 0.5);
    }
    50% {
      box-shadow: 0 0 20px rgba(59, 130, 246, 0.8), 0 0 30px rgba(59, 130, 246, 0.4);
    }
  }
  
  .animate-glow {
    animation: glow 3s ease-in-out infinite;
  }
  
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  .animate-slideIn {
    animation: slideIn 0.8s ease-out forwards;
  }
  
  .glass-effect {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

interface DNCStats {
  total_entries: number;
  active_entries: number;
  total_agents: number;
  compliance_rate: number;
}

export default function AgentDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DNCStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("home");
  const [userName, setUserName] = useState<string>("Agent");

  useEffect(() => {
    fetchDashboardStats();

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
  }, []);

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

  if (loading) {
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
      title: "Add Entry",
      description:
        "Register new phone numbers to the Internal Do Not Call registry",
      icon: Plus,
      bgColor: "bg-white",
      borderColor: "border-blue-200",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      hoverColor: "hover:border-blue-300 hover:bg-blue-50",
    },
    {
      id: "verify",
      title: "Verify Numbers",
      description:
        "Search and verify phone numbers against IDNC and National DNC",
      icon: Search,
      bgColor: "bg-white",
      borderColor: "border-emerald-200",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      hoverColor: "hover:border-emerald-300 hover:bg-emerald-50",
    },
    {
      id: "entries",
      title: "My Entries",
      description: "View and manage your registered IDNC entries",
      icon: FileText,
      bgColor: "bg-white",
      borderColor: "border-purple-200",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      hoverColor: "hover:border-purple-300 hover:bg-purple-50",
    },
  ];
  const primaryColor =  "#6366f1";
  const secondaryColor = "#8b5cf6";
  const renderContent = () => {
    if (activeView === "add") {
      router.push("/dnc/agent/add-entry");
      return null;
    }
    if (activeView === "verify") {
      router.push("/dnc/agent/verify");
      return null;
    }
    if (activeView === "entries") {
      router.push("/dnc/agent/my-entries");
      return null;
    }

    return (
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6 mb-6 shadow-xl relative overflow-hidden" style={{ transformStyle: 'preserve-3d' }}>
          {/* Animated floating orbs */}
          <div className="absolute inset-0">
            <div className="absolute top-10 right-10 w-4 h-4 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-float opacity-60 blur-sm"></div>
            <div className="absolute top-20 right-32 w-6 h-6 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full animate-float animation-delay-500 opacity-60 blur-sm"></div>
            <div className="absolute bottom-20 left-10 w-5 h-5 bg-gradient-to-br from-emerald-400 to-cyan-400 rounded-full animate-float animation-delay-1000 opacity-60 blur-sm"></div>
            <div className="absolute bottom-10 left-32 w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-400 rounded-full animate-float animation-delay-1500 opacity-60 blur-sm"></div>
            
            {/* Particle effects */}
            <div className="absolute top-10 right-10 w-2 h-2 bg-blue-400/30 rounded-full animate-ping"></div>
            <div className="absolute top-20 right-32 w-3 h-3 bg-purple-400/30 rounded-full animate-ping animation-delay-200"></div>
            <div className="absolute bottom-20 left-10 w-2 h-2 bg-emerald-400/30 rounded-full animate-ping animation-delay-400"></div>
            <div className="absolute bottom-10 left-32 w-4 h-4 bg-cyan-400/30 rounded-full animate-ping animation-delay-600"></div>
          </div>
          
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-br from-emerald-400/10 to-cyan-400/10 rounded-full blur-2xl animate-pulse animation-delay-1000"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                    <Home className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                      Dashboard
                    </h1>
                    <p className="text-gray-600 mt-1">Welcome to your DNC management portal</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur rounded-lg border border-white/50 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="relative">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                  <div className="absolute inset-0 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
                </div>
                <span className="text-sm font-medium text-gray-700">System Active</span>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-float"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-blue-300 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-green-600">
                <TrendingUp className="w-3 h-3" />
                <span>+8%</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-gray-900">142</div>
              <div className="text-sm text-gray-600">Total Entries</div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500">Last updated: 2 hours ago</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-emerald-300 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Plus className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-blue-600">
                <Plus className="w-3 h-3" />
                <span>+12</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-gray-900">24</div>
              <div className="text-sm text-gray-600">Today's Activity</div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500">12 entries added</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-purple-300 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Search className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-purple-600">
                <TrendingUp className="w-3 h-3" />
                <span>+25%</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-gray-900">8</div>
              <div className="text-sm text-gray-600">Verified Today</div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500">25% increase</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-amber-300 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-amber-100 rounded-lg">
                <Shield className="w-6 h-6 text-amber-600" />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-green-600">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>+2%</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-gray-900">98%</div>
              <div className="text-sm text-gray-600">Compliance Rate</div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500">Above target</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Quick Actions</h2>
            <p className="text-sm text-gray-600">Get started with common tasks</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dashboardCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  onClick={() => setActiveView(card.id)}
                  className={`group flex items-center gap-4 p-5 border border-gray-200 bg-white rounded-xl hover:shadow-lg hover:border-blue-300 transition-all duration-300 text-left`}
                >
                  <div className={`p-3 ${card.iconBg} rounded-lg group-hover:scale-105 transition-transform duration-300`}>
                    <Icon className={`w-6 h-6 ${card.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{card.title}</h3>
                    <p className="text-sm text-gray-600">{card.description}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all duration-300" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Compliance Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-2">Compliance Reminder</h3>
              <p className="text-sm text-blue-800 mb-3">
                Always verify phone numbers against both IDNC and National DNC registries before making calls.
              </p>
              <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-blue-200">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <span className="text-sm font-medium text-blue-900">
                  TCPA violations can result in penalties up to $1,500 per call
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AgentLayout
      title="IDNC Dashboard"
      subtitle="Welcome back"
      activeView="home"
      userName={userName}
    >
      {renderContent()}
    </AgentLayout>
  );
}
