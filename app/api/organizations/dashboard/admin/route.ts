import { NextRequest, NextResponse } from "next/server";

// Mock dashboard statistics data (in production, this would come from a database)
const generateMockStats = () => {
  return {
    totalOrganizations: 156,
    activeOrganizations: 142,
    totalAgents: 1248,
    activeAgents: 1156,
    totalDNCEntries: 45678,
    todayEntries: 234,
    complianceRate: 94.5,
    pendingVerifications: 23,
    systemHealth: "Good",
  };
};

// Generate DNC trend data for the last 6 months
const generateDNCTrendData = () => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const datasets = [
    {
      label: "DNC Entries",
      data: months.map(() => Math.floor(Math.random() * 1000) + 500),
      borderColor: "rgb(59, 130, 246)",
      backgroundColor: "rgba(59, 130, 246, 0.1)",
    },
  ];

  return {
    labels: months,
    datasets,
  };
};

// Generate agent activity data
const generateAgentActivityData = () => {
  const agents = ["John Doe", "Jane Smith", "Mike Wilson", "Sarah Johnson", "Tom Brown"];
  
  return agents.map(agent => ({
    name: agent,
    entries: Math.floor(Math.random() * 100) + 20,
    verifications: Math.floor(Math.random() * 80) + 10,
    compliance: Math.floor(Math.random() * 50) + 5,
  }));
};

// Generate recent activity
const generateRecentActivity = () => {
  const activities = [
    "DNC Entry Created",
    "Agent Login",
    "Compliance Updated",
    "Report Generated",
    "Verification Completed",
    "Settings Updated",
    "New Agent Added",
    "Export Downloaded",
  ];

  const users = ["Admin User", "John Doe", "Jane Smith", "Mike Wilson"];
  
  return Array.from({ length: 10 }, (_, i) => {
    const date = new Date();
    date.setMinutes(date.getMinutes() - Math.floor(Math.random() * 1440)); // Random time in last 24h
    
    return {
      id: `activity_${i + 1}`,
      user: users[Math.floor(Math.random() * users.length)],
      action: activities[Math.floor(Math.random() * activities.length)],
      timestamp: date.toISOString(),
      details: `Activity details for ${activities[Math.floor(Math.random() * activities.length)]}`,
    };
  });
};

// Generate system performance metrics
const generateSystemPerformance = () => {
  return {
    cpuUsage: Math.floor(Math.random() * 30) + 20, // 20-50%
    memoryUsage: Math.floor(Math.random() * 40) + 30, // 30-70%
    diskUsage: Math.floor(Math.random() * 20) + 40, // 40-60%
    responseTime: Math.floor(Math.random() * 200) + 100, // 100-300ms
    uptime: "99.9%",
  };
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tenantId = request.headers.get("x-tenant-id") || "default";
    
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search");

    // Simulate processing delay for realistic loading
    const delay = Math.random() * 500 + 200; // 200-700ms delay
    await new Promise(resolve => setTimeout(resolve, delay));

    // Generate mock data
    const statistics = generateMockStats();
    const dncTrendData = generateDNCTrendData();
    const agentActivityData = generateAgentActivityData();
    const recentActivity = generateRecentActivity();
    const systemPerformance = generateSystemPerformance();

    // Apply filters if provided
    let filteredRecentActivity = recentActivity;
    if (search) {
      filteredRecentActivity = recentActivity.filter(activity =>
        activity.user.toLowerCase().includes(search.toLowerCase()) ||
        activity.action.toLowerCase().includes(search.toLowerCase())
      );
    }

    const response = {
      success: true,
      data: {
        statistics,
        charts: {
          dncRegistrations: dncTrendData,
          agentActivity: agentActivityData,
        },
        recentActivity: filteredRecentActivity,
        systemPerformance,
        lastUpdated: new Date().toISOString(),
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Dashboard stats fetch error:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to fetch dashboard statistics" 
      },
      { status: 500 }
    );
  }
}
