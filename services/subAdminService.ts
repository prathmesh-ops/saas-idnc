import axios from 'axios';
import { getApiEndpoint } from '@/lib/config';
import {
  ApiResponse,
  SubAdmin,
  PaginatedSubAdminsResponse,
  SubAdminListParams,
} from '@/types/permissions';

class SubAdminService {
  private getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  // Get paginated list of sub-admins
  async getSubAdmins(params: SubAdminListParams = {}): Promise<PaginatedSubAdminsResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      // Add query parameters
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);
      if (params.status) queryParams.append('status', params.status);
      if (params.role_code) queryParams.append('role_code', params.role_code);
      if (params.sort_by) queryParams.append('sort_by', params.sort_by);
      if (params.sort_order) queryParams.append('sort_order', params.sort_order);

      const response = await axios.get<ApiResponse<PaginatedSubAdminsResponse>>(
        `${getApiEndpoint('/api/v1/users/sub-admins')}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`,
        { headers: this.getAuthHeaders() }
      );
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch sub-admins:', error);
      throw error;
    }
  }

  // Get single sub-admin by ID
  async getSubAdmin(id: number): Promise<SubAdmin> {
    try {
      const response = await axios.get<ApiResponse<SubAdmin>>(
        `${getApiEndpoint(`/api/v1/users/sub-admin/${id}`)}`,
        { headers: this.getAuthHeaders() }
      );
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch sub-admin:', error);
      throw error;
    }
  }

  // Create new sub-admin
  async createSubAdmin(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<SubAdmin> {
    try {
      const response = await axios.post<ApiResponse<SubAdmin>>(
        `${getApiEndpoint('/users/sub-admin')}`,
        data,
        { headers: this.getAuthHeaders() }
      );
      return response.data.data;
    } catch (error) {
      console.error('Failed to create sub-admin:', error);
      throw error;
    }
  }

  // Update sub-admin
  async updateSubAdmin(id: number, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    status?: 'active' | 'inactive' | 'suspended';
  }): Promise<SubAdmin> {
    try {
      const response = await axios.put<ApiResponse<SubAdmin>>(
        `${getApiEndpoint(`/api/v1/users/sub-admin/${id}`)}`,
        data,
        { headers: this.getAuthHeaders() }
      );
      return response.data.data;
    } catch (error) {
      console.error('Failed to update sub-admin:', error);
      throw error;
    }
  }

  // Delete sub-admin
  async deleteSubAdmin(id: number): Promise<void> {
    try {
      await axios.delete(
        `${getApiEndpoint(`/api/v1/users/sub-admin/${id}`)}`,
        { headers: this.getAuthHeaders() }
      );
    } catch (error) {
      console.error('Failed to delete sub-admin:', error);
      throw error;
    }
  }

  // Toggle sub-admin status
  async toggleSubAdminStatus(id: number, status: 'active' | 'inactive' | 'suspended'): Promise<SubAdmin> {
    try {
      const response = await axios.patch<ApiResponse<SubAdmin>>(
        `${getApiEndpoint(`/api/v1/users/sub-admin/${id}/status`)}`,
        { status },
        { headers: this.getAuthHeaders() }
      );
      return response.data.data;
    } catch (error) {
      console.error('Failed to toggle sub-admin status:', error);
      throw error;
    }
  }

  // Reset sub-admin password
  async resetSubAdminPassword(id: number, newPassword: string): Promise<void> {
    try {
      await axios.post(
        `${getApiEndpoint(`/api/v1/users/sub-admin/${id}/reset-password`)}`,
        { password: newPassword },
        { headers: this.getAuthHeaders() }
      );
    } catch (error) {
      console.error('Failed to reset sub-admin password:', error);
      throw error;
    }
  }
}

export const subAdminService = new SubAdminService();
export default subAdminService;
