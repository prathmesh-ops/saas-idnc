import api from './api';

export interface DashboardStats {
  totalAgents: number;
  totalEntries: number;
  activeToday: number;
  complianceRate: number;
  verifiedToday?: number;
  verifiedThisWeek?: number;
  verifiedThisMonth?: number;
}

export interface RecentActivity {
  id: number;
  user: string;
  action: string;
  timestamp: string;
  details?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivity: RecentActivity[];
  topAgents?: Array<{
    id: number;
    name: string;
    entries: number;
    verifications: number;
  }>;
}

class DNCDashboardService {
  /**
   * Get admin dashboard data
   */
  async getAdminDashboard(): Promise<DashboardData> {
    try {
      const response = await api.get<DashboardData>('/dashboard/admin');
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch dashboard data');
    }
  }

  /**
   * Get agent dashboard data
   */
  async getAgentDashboard(): Promise<{
    stats: {
      totalVerifications: number;
      dncFound: number;
      safeToCall: number;
      complianceRate: number;
    };
    recentVerifications: Array<{
      id: number;
      phone_number: string;
      is_dnc: boolean;
      verified_at: string;
    }>;
  }> {
    try {
      const response = await api.get('/dashboard/agent');
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch agent dashboard');
    }
  }

  /**
   * Get compliance statistics
   */
  async getComplianceStats(): Promise<{
    totalCalls: number;
    compliantCalls: number;
    nonCompliantCalls: number;
    complianceRate: number;
    tcpaAcceptance: number;
  }> {
    try {
      const response = await api.get('/dashboard/compliance');
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch compliance stats');
    }
  }

  /**
   * Get activity logs
   */
  async getActivityLogs(page: number = 1, limit: number = 20): Promise<{
    activities: RecentActivity[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const response = await api.get(`/dashboard/activity?page=${page}&limit=${limit}`);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch activity logs');
    }
  }

  /**
   * Get analytics data for charts
   */
  async getAnalytics(period: '7days' | '30days' | '90days' = '7days'): Promise<{
    verifications: Array<{ date: string; count: number }>;
    dncAdditions: Array<{ date: string; count: number }>;
    agentActivity: Array<{ date: string; activeAgents: number }>;
  }> {
    try {
      const response = await api.get(`/dashboard/analytics?period=${period}`);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch analytics');
    }
  }
}

export default new DNCDashboardService();
