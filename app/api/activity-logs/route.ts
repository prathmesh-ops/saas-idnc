import { NextRequest, NextResponse } from "next/server";

// Mock activity logs data (in production, this would come from a database)
const generateMockActivityLogs = (tenantId: string, page: number = 1, limit: number = 20) => {
  const activities = [
    "User Login",
    "User Logout", 
    "DNC Entry Created",
    "DNC Entry Updated",
    "DNC Entry Deleted",
    "Agent Created",
    "Agent Updated",
    "Compliance Created",
    "Compliance Updated",
    "Verification Completed",
    "Report Generated",
    "Settings Updated",
    "Export Downloaded",
  ];

  const users = ["Admin User", "John Doe", "Jane Smith", "Mike Wilson", "Sarah Johnson"];
  
  const logs = [];
  const startIndex = (page - 1) * limit;
  
  for (let i = 0; i < limit; i++) {
    const logIndex = startIndex + i;
    const date = new Date();
    
    // Generate logs for today and recent days
    const daysAgo = Math.floor(Math.random() * 7); // Last 7 days
    date.setDate(date.getDate() - daysAgo);
    
    // Random hour for peak hours analysis
    const hour = Math.floor(Math.random() * 24);
    date.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
    
    logs.push({
      id: `log_${logIndex + 1}`,
      userId: `user_${Math.floor(Math.random() * 5) + 1}`,
      userName: users[Math.floor(Math.random() * users.length)],
      activity: activities[Math.floor(Math.random() * activities.length)],
      timestamp: date.toISOString(),
      ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      details: {
        module: ["DNC", "Agents", "Compliance", "Reports", "Settings"][Math.floor(Math.random() * 5)],
        action: ["Create", "Update", "Delete", "View", "Export"][Math.floor(Math.random() * 5)],
        recordId: Math.floor(Math.random() * 1000),
      },
    });
  }
  
  return logs;
};

// Generate peak hours data for today
const generatePeakHoursData = () => {
  const peakHours = [];
  const now = new Date();
  
  for (let hour = 0; hour < 24; hour++) {
    // Simulate realistic activity patterns
    let count = 0;
    
    // Business hours (8 AM - 6 PM) have higher activity
    if (hour >= 8 && hour <= 18) {
      // Peak hours: 9-11 AM and 2-4 PM
      if ((hour >= 9 && hour <= 11) || (hour >= 14 && hour <= 16)) {
        count = Math.floor(Math.random() * 20) + 15; // 15-35 activities
      } else {
        count = Math.floor(Math.random() * 15) + 5; // 5-20 activities
      }
    } else {
      // Non-business hours have lower activity
      count = Math.floor(Math.random() * 5) + 1; // 1-6 activities
    }
    
    peakHours.push({
      hour: `${hour.toString().padStart(2, '0')}:00`,
      count: count,
    });
  }
  
  return peakHours;
};

// Generate daily summary data
const generateDailySummary = () => {
  const dailySummary = [];
  const now = new Date();
  
  for (let i = 6; i >= 0; i--) { // Last 7 days
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    dailySummary.push({
      date: date.toISOString().split('T')[0],
      totalActivities: Math.floor(Math.random() * 100) + 50,
      logins: Math.floor(Math.random() * 20) + 10,
      logouts: Math.floor(Math.random() * 20) + 10,
      compliance: Math.floor(Math.random() * 15) + 5,
    });
  }
  
  return dailySummary;
};

// Generate summary statistics
const generateSummary = () => {
  return {
    totalActivities: Math.floor(Math.random() * 1000) + 500,
    todayActivities: Math.floor(Math.random() * 100) + 50,
    activeUsers: Math.floor(Math.random() * 50) + 20,
    topActivity: "DNC Entry Created",
  };
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tenantId = request.headers.get("x-tenant-id") || "default";
    
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const activityType = searchParams.get("activityType");

    // Generate mock data
    const activities = generateMockActivityLogs(tenantId, page, limit);
    const peakHours = generatePeakHoursData();
    const dailySummary = generateDailySummary();
    const summary = generateSummary();

    // Apply filters
    let filteredActivities = activities;
    
    if (search) {
      filteredActivities = filteredActivities.filter(log =>
        log.userName.toLowerCase().includes(search.toLowerCase()) ||
        log.activity.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    if (activityType) {
      filteredActivities = filteredActivities.filter(log =>
        log.activity.toLowerCase().includes(activityType.toLowerCase())
      );
    }

    // Calculate pagination
    const totalItems = filteredActivities.length + (page - 1) * limit; // Simulate total count
    const totalPages = Math.ceil(totalItems / limit);

    const response = {
      success: true,
      data: {
        activities: filteredActivities,
        pagination: {
          page,
          limit,
          total: totalItems,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
        summary,
        peakHours,
        dailySummary,
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Activity logs fetch error:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to fetch activity logs" 
      },
      { status: 500 }
    );
  }
}
