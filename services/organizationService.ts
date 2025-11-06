import api from "./api";
import {
  Organization,
  CreateOrganizationData,
  UpdateOrganizationData,
} from "@/store/actions/organizationActions";

interface OrganizationsResponse {
  data: Organization[];
  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  };
  success: boolean;
  message: string;
}

interface OrganizationResponse {
  success: boolean;
  message: string;
  data: {
    organization: Organization;
    adminUser?: {
      id: string;
      email: string;
      first_name: string;
      last_name: string;
      role_id: number;
    };
  };
}

const organizationService = {
  // Get all organizations with pagination
  getOrganizations: async (page: number = 1, limit: number = 10): Promise<OrganizationsResponse> => {
    const response = await api.get(`/api/v1/organizations?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get single organization by ID
  getOrganization: async (id: string): Promise<Organization> => {
    const response = await api.get(`/api/v1/organizations/${id}`);
    return response.data;
  },

  // Create new organization
  createOrganization: async (data: CreateOrganizationData): Promise<OrganizationResponse> => {
    const response = await api.post("/api/v1/organizations", data);
    return response.data;
  },

  // Update organization
  updateOrganization: async (id: string, data: UpdateOrganizationData): Promise<Organization> => {
    const response = await api.patch(`/api/v1/organizations/${id}`, data);
    return response.data;
  },

  // Delete organization
  deleteOrganization: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/organizations/${id}`);
  },

  // Get organization info by custom domain (public endpoint)
  getOrganizationByDomain: async (customDomain: string): Promise<OrganizationBrandingInfo> => {
    const response = await api.get(`/public/organizations/info?customDomain=${customDomain}`);
    console.log("Raw API Response:", response.data);
    
    // Handle different possible response structures
    const data = response.data.data || response.data;
    
    // Ensure we return a valid object even if API returns unexpected structure
    if (!data || typeof data !== 'object') {
      throw new Error("Invalid API response structure");
    }
    
    return data;
  },
};

export interface OrganizationBrandingInfo {
  organizationName: string;
  subdomain: string;
  customDomain: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  faviconUrl: string;
  tagline: string;
  description: string;
}

export default organizationService;
