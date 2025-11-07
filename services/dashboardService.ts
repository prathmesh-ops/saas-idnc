import api from "./api";

export interface DashboardStatistics {
  totalOrganizations: {
    count: number;
    percentChange: number;
  };
  totalAgents: {
    count: number;
    percentChange: number;
  };
  idncNumbers: {
    count: number;
    percentChange: number;
  };
  activeOrganizations: {
    count: number;
    percentChange: number;
  };
}

export interface DashboardOrganization {
  id: string;
  organization_name: string;
  subdomain: string;
  status: "active" | "pending_activation" | "suspended" | "inactive";
  agents_count: number;
  idnc_numbers_count: number;
  logo_url?: string;
}

export interface DashboardActivity {
  id: number;
  user: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface DashboardData {
  statistics: DashboardStatistics;
  organizations: DashboardOrganization[];
  recentActivity: DashboardActivity[];
}

export interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}

const dashboardService = {
  /**
   * Fetch super admin dashboard data
   */
  getSuperAdminDashboard: async (): Promise<DashboardData> => {
    const response = await api.get<DashboardResponse>("/organizations/dashboard/super-admin");
    
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch dashboard data");
    }
    
    return response.data;
  },
};

export default dashboardService;
