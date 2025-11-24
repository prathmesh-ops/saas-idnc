import api from './api';

export interface Agent {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  role_name: string;
  role_code: string;
  name: string;
}

export interface AgentsListResponse {
  success: boolean;
  data: Agent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateAgentRequest {
  agentName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface UpdateAgentRequest {
  agentName?: string;
  email?: string;
  phone?: string;
  status?: "active" | "inactive";
}

export interface AgentFilterParams {
  search?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  agentId?: string;
}

class DNCAgentsService {
  /**
   * Get all agents for the organization with optional filters
   */
  async getAgents(
    page: number = 1, 
    limit: number = 100,
    filters?: AgentFilterParams
  ): Promise<AgentsListResponse> {
    try {
      // Build query parameters
      let queryParams = `page=${page}&limit=${limit}`;
      
      if (filters) {
        if (filters.search) {
          queryParams += `&search=${encodeURIComponent(filters.search)}`;
        }
        if (filters.status && filters.status !== 'all') {
          queryParams += `&status=${filters.status}`;
        }
        if (filters.startDate) {
          queryParams += `&startDate=${filters.startDate}`;
        }
        if (filters.endDate) {
          queryParams += `&endDate=${filters.endDate}`;
        }
        if (filters.agentId && filters.agentId !== 'all') {
          queryParams += `&agentId=${filters.agentId}`;
        }
      }
      
      const response = await api.get(`/agents?${queryParams}`);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch agents');
    }
  }

  /**
   * Get single agent by ID
   */
  async getAgentById(id: number): Promise<Agent> {
    try {
      const response = await api.get<Agent>(`/agents/${id}`);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch agent');
    }
  }

  /**
   * Create new agent
   */
  async createAgent(data: CreateAgentRequest): Promise<Agent> {
    try {
      const response = await api.post<Agent>('/agents', data);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create agent');
    }
  }

  /**
   * Update agent
   */
  async updateAgent(id: number, data: UpdateAgentRequest): Promise<Agent> {
    try {
      const response = await api.patch<Agent>(`/agents/${id}`, data);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update agent');
    }
  }

  /**
   * Delete/Deactivate agent
   */
  async deleteAgent(id: number): Promise<void> {
    try {
      await api.delete(`/agents/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete agent');
    }
  }

  /**
   * Activate agent
   */
  async activateAgent(id: number,data: UpdateAgentRequest): Promise<void> {
    try {
      await api.patch(`/agents/${id}`, data);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to activate agent');
    }
  }

  /**
   * Deactivate agent
   */
  async deactivateAgent(id: number,data: UpdateAgentRequest): Promise<void> {
    try {
      await api.patch(`/agents/${id}`, data);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to deactivate agent');
    }
  }

  /**
   * Get agent statistics
   */
  async getAgentStats(): Promise<{
    totalAgents: number;
    activeAgents: number;
    inactiveAgents: number;
    totalEntries: number;
    averageEntries: number;
    recentActivityCount: number;
  }> {
    try {
      const response = await this.getAgents(1, 1000); // Get all agents for stats
      const agents = response.data || [];
      
      const activeAgents = agents.filter((a) => a.is_active).length;
      const inactiveAgents = agents.filter((a) => !a.is_active).length;
      const totalEntries = 0; // API doesn't provide this yet
      const averageEntries = 0; // API doesn't provide this yet
      const oneDayAgo = new Date(Date.now() - 86400000);
      const recentActivityCount = agents.filter((a) => new Date(a.updated_at) > oneDayAgo).length;

      return {
        totalAgents: response.pagination.total,
        activeAgents,
        inactiveAgents,
        totalEntries,
        averageEntries,
        recentActivityCount,
      };
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch agent stats');
    }
  }
}

export default new DNCAgentsService();
