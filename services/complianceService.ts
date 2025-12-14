import api from "./api";
import { CompliancePayload, ComplianceTerm, ComplianceVersion, PaginationParams } from "@/store/actions/complianceActions";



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
  }> {
    const { page = 1, limit = 10 } = params || {};
    const response = await api.get(`/compliance`, {
      headers: getAuthHeaders(),
      params: { page, limit },
    });
    // Transform API response to match Redux expected format
    return {
      items: response.data || [],
      total: response.pagination?.total || 0,
      page: response.pagination?.page || page,
      limit: response.pagination?.limit || limit,
    };
  },

  // Get compliance by ID
  async getById(id: string): Promise<ComplianceTerm> {
    const response = await api.get(`/compliance/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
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
    items: ComplianceVersion[];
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
};

export default complianceService;
