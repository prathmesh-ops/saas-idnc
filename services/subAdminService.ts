import api from './api';
import {
  ApiResponse,
  SubAdmin,
  PaginatedSubAdminsResponse,
  SubAdminListParams,
} from '@/types/permissions';

class SubAdminService {
  // Get paginated list of sub-admins
  async getSubAdmins(params: SubAdminListParams = {}): Promise<PaginatedSubAdminsResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      // Add query parameters based on API image
      if (params.page !== undefined) queryParams.append('page', params.page.toString());
      if (params.limit !== undefined) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);
      if (params.status) queryParams.append('status', params.status);
      // if (params.role_code) queryParams.append('role_code', params.role_code);
      if (params.sort_by) queryParams.append('sortBy', params.sort_by);
      if (params.sort_order) queryParams.append('sortOrder', params.sort_order);

      const response = await api.get<PaginatedSubAdminsResponse>(
        `/users/sub-admins${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch sub-admins:', error);
      throw error;
    }
  }

  // Get single sub-admin by ID
  async getSubAdmin(id: number): Promise<SubAdmin> {
    try {
      const response = await api.get<SubAdmin>(`/users/sub-admins/${id}`);
      return response;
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
      const response = await api.post<SubAdmin>('/users/sub-admins', data);
      return response;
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
      const response = await api.put<SubAdmin>(`/users/sub-admins/${id}`, data);
      return response;
    } catch (error) {
      console.error('Failed to update sub-admin:', error);
      throw error;
    }
  }

  // Delete sub-admin
  async deleteSubAdmin(id: number): Promise<void> {
    try {
      await api.delete(`/users/sub-admins/${id}`);
    } catch (error) {
      console.error('Failed to delete sub-admin:', error);
      throw error;
    }
  }

  // Toggle sub-admin status
  async toggleSubAdminStatus(id: number, status: 'active' | 'inactive' | 'suspended'): Promise<SubAdmin> {
    try {
      const response = await api.put<SubAdmin>(`/users/sub-admins/${id}/status`, { status });
      return response;
    } catch (error) {
      console.error('Failed to toggle sub-admin status:', error);
      throw error;
    }
  }

  // Reset sub-admin password
  async resetSubAdminPassword(id: number, newPassword: string): Promise<void> {
    try {
      await api.post(`/users/sub-admins/${id}/reset-password`, { password: newPassword });
    } catch (error) {
      console.error('Failed to reset sub-admin password:', error);
      throw error;
    }
  }
}

export const subAdminService = new SubAdminService();
export default subAdminService;
