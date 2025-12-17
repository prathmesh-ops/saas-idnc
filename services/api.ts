import axios, { AxiosInstance, AxiosError } from "axios";

// API Base URL
export const API_BASE_URL = "https://api-idnc.onpointsoft.com";

// export const API_BASE_URL = "http://localhost:3000";

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    accept: "*/*",
  },
  timeout: 30000, // 30 seconds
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
    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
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

    // Handle 403 Forbidden - Session timeout or insufficient permissions
    if (error.response?.status === 403) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("remember_me");
      localStorage.removeItem("user_accepted_all_terms");
      localStorage.removeItem("pending_terms_count");
      sessionStorage.clear();
      
      // Dispatch custom event for session timeout
      window.dispatchEvent(new CustomEvent("sessionExpired"));
      
      // Redirect to login page
      window.location.href = "/dnc/login";
    }
     if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("remember_me");
      localStorage.removeItem("user_accepted_all_terms");
      localStorage.removeItem("pending_terms_count");
      sessionStorage.clear();
      
      // Dispatch custom event for session timeout
      window.dispatchEvent(new CustomEvent("sessionExpired"));
      
      // Redirect to login page
      window.location.href = "/dnc/login";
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
    const response = await apiClient.post('/api/v1//auth/logout', {});
    return response.data;
  },
};

export default api;
