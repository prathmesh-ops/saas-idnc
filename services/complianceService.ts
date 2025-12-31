import api from "./api";
import { CompliancePayload, ComplianceTerm, ComplianceVersion, PaginationParams } from "@/store/actions/complianceActions";

// Agent Acceptance Log Interface
export interface ComplianceAcceptanceLog {
  id: string;
  agentName: string;
  email: string;
  complianceId: string;
  complianceType: string;
  version: string;
  acceptedOn: string;
  ipAddress: string;
  status: "Accepted" | "Pending";
}



// Get auth token from localStorage
const getAuthHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
};

// Compliance API Service
export const complianceService = {
  // Get all compliance terms with pagination
  async getAll(params?: PaginationParams): Promise<{
    items: ComplianceTerm[];
    total: number;
    page: number;
    limit: number;
    statistics?: {
      total_compliance: number;
      active_compliance: number;
      archived_compliance: number;
      acceptance_rate: number;
    };
  }> {
    const { page = 1, limit = 10 } = params || {};
    const response = await api.get(`/compliance`, {
      headers: getAuthHeaders(),
      params: { page, limit },
    });
    // Transform API response to match Redux expected format
    return {
      items: response.data?.data || [],
      total: response.data?.pagination?.total || 0,
      page: response.data?.pagination?.page || page,
      limit: response.data?.pagination?.limit || limit,
      statistics: response.data?.statistics,
    };
  },

  // Get compliance by ID
  async getById(id: string): Promise<ComplianceTerm> {
    const response = await api.get(`/compliance/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Get compliance details with version history (combined endpoint)
  async getDetailsWithVersions(id: string): Promise<{
    compliance: ComplianceTerm;
    versions: ComplianceVersion[];
  }> {
    const response = await api.get(`/compliance/${id}`, {
      headers: getAuthHeaders(),
    });
    
    // The API returns compliance data with versions array
    const data = response.data;
    
    // Transform the response to match our interfaces
    const compliance: ComplianceTerm = {
      id: data.id,
      compliance_type: data.compliance_type,
      version: data.current_version || data.version,
      title: data.title,
      description: data.description,
      key_points: data.key_points || [],
      reference_url: data.reference_url,
      effective_date: data.effective_date,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
      modified_by: data.created_by || data.modified_by || ""
    };
    
    // Transform versions if they exist
    const versions: ComplianceVersion[] = (data.versions || []).map((v: any) => ({
      id: v.id,
      compliance_id: v.compliance_id || id,
      compliance_type: v.compliance_type || data.compliance_type,
      title: v.title,
      version: v.version,
      effective_date: v.effective_date,
      status: v.status,
      created_at: v.created_at,
      updated_at: v.updated_at,
      modified_by: v.modified_by || v.created_by || "",
      description: v.description,
      reference_url: v.reference_url,
      created_by: v.created_by
    }));
    
    return {
      compliance,
      versions
    };
  },

  // Create new compliance term
  async create(data: CompliancePayload): Promise<ComplianceTerm> {
    const response = await api.post(`/compliance`, data, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Update compliance term
  async update(id: string, data: CompliancePayload): Promise<ComplianceTerm> {
    const response = await api.put(`/compliance/${id}`, data, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Delete compliance term
  async delete(id: string): Promise<void> {
    await api.delete(`/compliance/${id}`, {
      headers: getAuthHeaders(),
    });
  },

  // Get version history for a compliance term
  async getVersionHistory(
    id: string,
    params?: PaginationParams
  ): Promise<{
    versions: ComplianceVersion[];
    total: number;
  }> {
    const { page = 1, limit = 10 } = params || {};
    const response = await api.get(`/compliance/${id}/versions`, {
      headers: getAuthHeaders(),
      params: { page, limit },
    });
    return response.data;
  },

  // Publish compliance (change status to active/pending)
  async publish(id: string, status: "active" | "pending"): Promise<ComplianceTerm> {
    const response = await api.patch(
      `/compliance/${id}/publish`,
      { status },
      {
        headers: getAuthHeaders(),
      }
    );
    return response.data;
  },

  // Get agent acceptance logs
  async getAcceptanceLogs(
    page: number = 1,
    limit: number = 50,
    filters?: {
      status?: string;
      complianceType?: string;
      startDate?: string;
      endDate?: string;
      search?: string;
    }
  ): Promise<{
    items: ComplianceAcceptanceLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const params: any = { page, limit };

      if (filters) {
        if (filters.status && filters.status !== 'all') params.status = filters.status;
        if (filters.complianceType && filters.complianceType !== 'all') params.complianceType = filters.complianceType;
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;
        if (filters.search) params.search = filters.search;
      }

      const response = await api.get('/compliance/acceptance-logs', {
        headers: getAuthHeaders(),
        params,
      });

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch acceptance logs');
    }
  },

  // Get user acceptance history
  async getUserAcceptanceHistory(
    page: number = 1,
    limit: number = 20
  ): Promise<{
    items: ComplianceAcceptanceLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const response = await api.get('/compliance/user/history', {
        headers: getAuthHeaders(),
        params: { page, limit },
      });

      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user acceptance history');
    }
  },
};

export default complianceService;
