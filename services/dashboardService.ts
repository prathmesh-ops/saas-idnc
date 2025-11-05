import axios from "axios";

const API_BASE_URL = "https://api-idnc.onpointsoft.com/api/v1";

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
  logo_url?: string; // Optional field for organization logo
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
  async getSuperAdminDashboard(): Promise<DashboardData> {
    try {
      const token = localStorage.getItem("access_token");
      
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await axios.get<DashboardResponse>(
        `${API_BASE_URL}/organizations/dashboard/super-admin`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "*/*",
          },
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch dashboard data");
      }

      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(message);
      }
      throw error;
    }
  },
};

export default dashboardService;
