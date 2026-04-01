import api from './api';
import { normalizePhoneNumber, isPhoneNumberSearch } from '@/lib/utils/phoneNormalization';

export interface DNCEntry {
  id: number;
  consumer_name?: string;
  first_name?: string;
  last_name?: string;
  phone_number: string;
  email?: string;
  added_by: string;
  agent_id?: number;
  date_added: string;
  status: "active" | "removed";
  removed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DNCEntriesListResponse {
  data: DNCEntry[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateDNCEntryRequest {
  consumer_first_name?: string;
  consumer_last_name?: string;
  phone_1: string;
  phone_2: string;
  created_by_name?: string;
  created_by_email?: string;
  remarks?: string;
}

export interface UpdateDNCEntryRequest {
  consumer_first_name?: string;
  consumer_last_name?: string;
  phone_1?: string;
  phone_2?: string;
  created_by_name?: string;
  created_by_email?: string;
  remarks?: string;
  status?: "active" | "removed";
}

export interface BulkUploadRequest {
  entries: Array<{
    first_name?: string;
    last_name?: string;
    phone_number: string;
    email?: string;
  }>;
}

class DNCInternalService {
  /**
   * Get all DNC entries
   */
  async getEntries(page: number = 1, limit: number = 50, search?: string, agentId?: string, status?: string, dateRange?: string, startDate?: string, endDate?: string): Promise<DNCEntriesListResponse> {
    try {
      let url = `/dnc/entries?page=${page}&limit=${limit}`;

      // Handle search - could be name or phone
      if (search) {
        // Normalize phone number search queries for format-agnostic searching
        let processedSearch = search;
        if (isPhoneNumberSearch(search)) {
          processedSearch = normalizePhoneNumber(search);
          url += `&search=${encodeURIComponent(processedSearch)}`;
        } else {
          url += `&search=${encodeURIComponent(search)}`;
        }
      }

      if (agentId && agentId !== 'all') url += `&agentId=${agentId}`;
      if (status && status !== 'all') url += `&status=${status}`;
      if (dateRange && dateRange !== 'all') url += `&dateRange=${dateRange}`;
      if (startDate) url += `&startDate=${startDate}`;
      if (endDate) url += `&endDate=${endDate}`;

      const response = await api.get<DNCEntriesListResponse>(url);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch DNC entries');
    }
  }

  /**
   * Get single DNC entry by ID
   */
  async getEntryById(id: number): Promise<DNCEntry> {
    try {
      const response = await api.get<{ success: boolean; data: DNCEntry }>(`/dnc/entries/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch DNC entry');
    }
  }

  /**
   * Verify if a phone number is in DNC
   */
  async checkNumber(phoneNumber: string): Promise<{
    success: boolean;
    data: {
      isDnc: boolean;
      entry?: any;
    };
  }> {
    try {
      const response = await api.get<{
        success: boolean;
        data: { isDnc: boolean; entry?: any };
      }>(`/dnc/check/${phoneNumber}`);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to check number');
    }
  }

  /**
   * Create new DNC entry
   */
  async createEntry(data: CreateDNCEntryRequest): Promise<DNCEntry> {
    try {
      const response = await api.post<{ success: boolean; message: string; data: DNCEntry }>('/dnc/entries', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create DNC entry');
    }
  }

  /**
   * Update DNC entry
   */
  async updateEntry(id: number, data: UpdateDNCEntryRequest): Promise<DNCEntry> {
    try {
      const response = await api.patch<{ success: boolean; message: string; data: DNCEntry }>(`/dnc/entries/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update DNC entry');
    }
  }

  /**
   * Delete/Remove DNC entry
   */
  async deleteEntry(id: number): Promise<void> {
    try {
      await api.delete(`/dnc/entries/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete DNC entry');
    }
  }

  /**
   * Bulk upload DNC entries
   */
  async bulkUpload(data: BulkUploadRequest): Promise<{
    success: number;
    failed: number;
    errors?: Array<{ row: number; error: string }>;
  }> {
    try {
      const response = await api.post<{
        success: number;
        failed: number;
        errors?: Array<{ row: number; error: string }>;
      }>('/dnc-entries/bulk-upload', data);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to bulk upload');
    }
  }

  /**
   * Get DNC statistics
   */
  async getDNCStats(): Promise<{
    total: number;
    active: number;
    removed: number;
    recentAdditions: number;
    thisWeekCount: number;
    thisMonthCount: number;
  }> {
    try {
      const response = await api.get<{
        success: boolean;
        data: {
          totalEntries: number;
          active: number;
          removed: number;
          addedToday: number;
          addedThisWeek: number;
          addedThisMonth: number;
        };
      }>('/dnc/stats');

      return {
        total: response.data.totalEntries,
        active: response.data.active,
        removed: response.data.removed,
        recentAdditions: response.data.addedToday,
        thisWeekCount: response.data.addedThisWeek,
        thisMonthCount: response.data.addedThisMonth,
      };
    } catch (error: any) {
      // Fallback to calculating from entries if stats endpoint fails
      try {
        const response = await this.getEntries();
        const entries = response.data || [];

        const total = entries.length;
        const active = entries.filter((e) => e.status === "active").length;
        const removed = entries.filter((e) => e.status === "removed").length;
        const oneDayAgo = new Date(Date.now() - 86400000);
        const oneWeekAgo = new Date(Date.now() - 7 * 86400000);
        const oneMonthAgo = new Date(Date.now() - 30 * 86400000);
        const recentAdditions = entries.filter((e) => new Date(e.created_at) > oneDayAgo).length;
        const thisWeekCount = entries.filter((e) => new Date(e.created_at) > oneWeekAgo).length;
        const thisMonthCount = entries.filter((e) => new Date(e.created_at) > oneMonthAgo).length;

        return {
          total,
          active,
          removed,
          recentAdditions,
          thisWeekCount,
          thisMonthCount,
        };
      } catch (fallbackError: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch DNC stats');
      }
    }
  }

  /**
   * Export DNC entries to CSV
   */
  async exportToCSV(agentId?: string, status?: string, startDate?: string, endDate?: string): Promise<Blob> {
    try {
      let url = '/dnc/export?';
      const params = [];
      if (agentId && agentId !== 'all') params.push(`agentId=${agentId}`);
      if (status && status !== 'all') params.push(`status=${status}`);
      if (startDate) params.push(`startDate=${startDate}`);
      if (endDate) params.push(`endDate=${endDate}`);
      url += params.join('&');

      const response = await api.get(url, {
        responseType: 'blob',
      });
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to export DNC entries');
    }
  }

  /**
   * Submit a deactivation request for a DNC entry
   */
  async createDeactivationRequest(data: {
    internal_dnc_id: number;
    reason: string;
    agent_notes: string;
    proof_files?: Array<{ name: string; size: number; type: string; url: string }>;
  }): Promise<any> {
    try {
      const response = await api.post('/deactivation-requests', data);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to submit deactivation request');
    }
  }

  /**
   * Get all deactivation requests (admin only)
   */
  async getDeactivationRequests(filters?: { status?: string; search?: string; searchType?: string; startDate?: string; endDate?: string }): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (filters?.status && filters.status !== 'all') {
        params.append('status', filters.status);
      }
      if (filters?.search) {
        params.append('search', filters.search);
      }
      if (filters?.searchType) {
        params.append('searchType', filters.searchType);
      }
      if (filters?.startDate) {
        params.append('startDate', filters.startDate);
      }
      if (filters?.endDate) {
        params.append('endDate', filters.endDate);
      }

      const queryString = params.toString();
      const url = queryString ? `/deactivation-requests?${queryString}` : '/deactivation-requests';
      const response = await api.get(url);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch deactivation requests');
    }
  }

  /**
   * Get my deactivation requests (agent only)
   */
  async getMyDeactivationRequests(filters?: { status?: string; search?: string; searchType?: string; startDate?: string; endDate?: string }): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (filters?.status && filters.status !== 'all') {
        params.append('status', filters.status);
      }
      if (filters?.search) {
        params.append('search', filters.search);
      }
      if (filters?.searchType) {
        params.append('searchType', filters.searchType);
      }
      if (filters?.startDate) {
        params.append('startDate', filters.startDate);
      }
      if (filters?.endDate) {
        params.append('endDate', filters.endDate);
      }

      const queryString = params.toString();
      const url = queryString ? `/deactivation-requests/my-requests?${queryString}` : '/deactivation-requests/my-requests';
      const response = await api.get(url);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch my deactivation requests');
    }
  }

  /**
   * Review a deactivation request (admin only)
   */
  async reviewDeactivationRequest(id: number, status: 'approved' | 'rejected', admin_notes?: string): Promise<any> {
    try {
      const response = await api.patch(`/deactivation-requests/${id}/review`, { status, admin_notes });
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to review deactivation request');
    }
  }
}

export default new DNCInternalService();
