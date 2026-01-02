import api from "./api";

// Get auth token from localStorage
const getAuthHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
};

interface WhitelistDomain {
  id: string;
  domain: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at?: string;
  description?: string;
}

interface CreateWhitelistDomainRequest {
  domain: string;
  status: "active" | "inactive";
  description?: string;
}

interface UpdateWhitelistDomainRequest {
  status?: "active" | "inactive";
  description?: string;
}

export const whitelistDomainService = {
  // Get all whitelist domains for an organization
  async getAll(organizationId: number, status?: "active" | "inactive"): Promise<WhitelistDomain[]> {
    try {
      const params = status ? `?status=${status}` : "";
      const response = await api.get(`/organizations/${organizationId}/whitelist-domains${params}`, {
        headers: getAuthHeaders(),
      });
      return response.data || [];
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch whitelist domains');
    }
  },

  // Create a new whitelist domain
  async create(organizationId: number, data: CreateWhitelistDomainRequest): Promise<WhitelistDomain> {
    try {
      const response = await api.post(`/organizations/${organizationId}/whitelist-domains`, data, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create whitelist domain');
    }
  },

  // Update a whitelist domain
  async update(organizationId: number, domainId: string, data: UpdateWhitelistDomainRequest): Promise<WhitelistDomain> {
    try {
      const response = await api.patch(`/organizations/${organizationId}/whitelist-domains/${domainId}`, data, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update whitelist domain');
    }
  },

  // Delete a whitelist domain
  async delete(organizationId: number, domainId: string): Promise<void> {
    try {
      await api.delete(`/organizations/${organizationId}/whitelist-domains/${domainId}`, {
        headers: getAuthHeaders(),
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete whitelist domain');
    }
  },

  // Toggle domain status (convenience method)
  async toggleStatus(organizationId: number, domainId: string, currentStatus: "active" | "inactive"): Promise<WhitelistDomain> {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    return this.update(organizationId, domainId, { status: newStatus });
  },
};

export default whitelistDomainService;
