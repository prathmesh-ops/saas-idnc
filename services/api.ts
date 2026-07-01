import axios, { AxiosInstance, AxiosError } from "axios";
import { handleApiError } from "./apiErrorHandler";
import { getApiBaseUrl } from "../lib/config";

// API Base URL
export const API_BASE_URL = getApiBaseUrl();

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    accept: "*/*",
  },
  timeout: 30000, // 30 seconds for regular API calls
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;
    
    // Don't handle 401 errors on login page - let login component handle them
    const isLoginPage = window.location.pathname.includes('/login');
    const isChangePasswordPage = window.location.pathname.includes('/change-password');
    
    // Handle 401 Unauthorized - Token expired (but not on login or change-password pages)
    if (error.response?.status === 401 && !originalRequest._retry && !isLoginPage && !isChangePasswordPage) {
      originalRequest._retry = true;

      try {
        // Try to refresh token
        const refreshToken = localStorage.getItem("refresh_token");
        if (refreshToken) {
          const response = await axios.post(
            `${API_BASE_URL}/api/v1/auth/refresh`,
            { refreshToken: refreshToken }
          );

          const { access_token } = response.data;
          localStorage.setItem("access_token", access_token);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        localStorage.removeItem("remember_me");
        localStorage.removeItem("user_accepted_all_terms");
        localStorage.removeItem("pending_terms_count");
        sessionStorage.clear();
        
        // Dispatch custom event for session timeout
        window.dispatchEvent(new CustomEvent("sessionExpired"));
        
        // Redirect to login page
        window.location.href = "/dnc/login";
        
        return Promise.reject(refreshError);
      }
    }

    // Handle 403 Forbidden - Session timeout or insufficient permissions (but not on login page)
    if (error.response?.status === 403 && !isLoginPage && !isChangePasswordPage) {
      const errorData = error.response?.data as any;

      // Password reset takes priority — never trigger compliance UI during forced reset
      let resetRequired = false;
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          resetRequired = JSON.parse(userStr).reset_password_required === true;
        }
      } catch {
        resetRequired = false;
      }

      // Check if this is a COMPLIANCE_PENDING error - show popup without notification
      if (!resetRequired && errorData?.error === 'COMPLIANCE_PENDING' && errorData?.showPopup) {
        
        // Call the global handler for compliance pending error
        if (typeof window !== 'undefined' && (window as any).handleCompliancePendingError) {
          (window as any).handleCompliancePendingError(errorData);
        }
        
        return Promise.reject(error);
      }
      
      // Check if this is a compliance-related session invalidated error
      if (errorData?.error === 'SESSION_INVALIDATED' && errorData?.showPopup) {
        // Handle compliance session invalidated - show popup instead of immediate logout
        handleApiError({
          statusCode: 403,
          timestamp: errorData.timestamp || new Date().toISOString(),
          path: errorData.path || originalRequest.url,
          method: originalRequest.method || 'GET',
          error: errorData.error,
          message: errorData.message || 'Your session has been invalidated due to compliance terms update.',
          title: errorData.title || 'Session Expired',
          showPopup: errorData.showPopup,
          data: errorData.data
        });
        
        // Don't clear tokens immediately - let user choose action in popup
        return Promise.reject(error);
      }

      // Regular 403 error - don't clear tokens, don't dispatch event
      // Let the NotificationHandler handle the compliance popup if needed
    }

    return Promise.reject(error);
  }
);

// API wrapper with proper typing
const api = {
  get: async <T = any>(url: string, config?: any) => {
    const response = await apiClient.get<T>(`/api/v1${url}`, config);
    return response.data;
  },
  post: async <T = any>(url: string, data?: any, config?: any) => {
    const response = await apiClient.post<T>(`/api/v1${url}`, data, config);
    return response.data;
  },
  put: async <T = any>(url: string, data?: any, config?: any) => {
    const response = await apiClient.put<T>(`/api/v1${url}`, data, config);
    return response.data;
  },
  patch: async <T = any>(url: string, data?: any, config?: any) => {
    const response = await apiClient.patch<T>(`/api/v1${url}`, data, config);
    return response.data;
  },
  delete: async <T = any>(url: string, config?: any) => {
    const response = await apiClient.delete<T>(`/api/v1${url}`, config);
    return response.data;
  },
  logout: async () => {
    const response = await apiClient.post('/api/v1/auth/logout', {});
    return response.data;
  },
};

export default api;
