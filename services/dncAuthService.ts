import api from './api';
import permissionService from './permissionService';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  user: {
    id: number;
    email: string;
    role_id?: number;
    role_code?: string;
    role_name?: string;
    organization_id?: number | null;
    organization_name?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
    reset_password_required?: boolean;
  };
  // Terms acceptance fields
  user_accepted_all_terms: boolean;
  pending_terms_count: number;
}

export interface RegisterRequest {
  agentName: string;
  email: string;
  phone: string;
  organizationId: string | number;
}

class DNCAuthService {
  /**
   * Login user
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>('/auth/login', credentials);
      
      // Store tokens in localStorage
      if (response.access_token) {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('refresh_token', response.refresh_token);
        localStorage.setItem('user', JSON.stringify(response.user));
        // Store terms acceptance status
        localStorage.setItem('user_accepted_all_terms', String(response.user_accepted_all_terms ?? true));
        localStorage.setItem('pending_terms_count', String(response.pending_terms_count ?? 0));

        // Suppress compliance UI until forced password reset is complete
        if (response.user?.reset_password_required) {
          localStorage.setItem('compliance_popup_suppressed', 'true');
        }
        
        // Fetch permissions after login — skip during forced password reset
        // (permissions API may return COMPLIANCE_PENDING and flash the terms screen)
        if (!response.user?.reset_password_required) {
          try {
            const permissionsResponse = await permissionService.getCurrentUserPermissions();
            localStorage.setItem('user_permissions', JSON.stringify(permissionsResponse.permissions));
            
            // Trigger permission context update in other components
            window.dispatchEvent(new StorageEvent('storage', {
              key: 'user_permissions',
              newValue: JSON.stringify(permissionsResponse.permissions)
            }));
          } catch (permissionError) {
            // Failed to fetch permissions during login
            // Don't fail login if permissions fetch fails, permissions will be fetched later
          }
        }
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  }

  /**
   * Register new user/organization
   */
  async register(data: RegisterRequest): Promise<LoginResponse> {
    try {
      // Use api service for agent signup
      const result = await api.post<any>('/public/agents/signup', {
        agentName: data.agentName,
        email: data.email,
        organizationId: data.organizationId,
        phone: data.phone,
      });

      if (!result.success) {
        throw new Error(result.message || 'Registration failed');
      }

      // Map API response to expected format
      const registerResponse: LoginResponse = {
        access_token: result.data?.access_token || result.access_token || '',
        refresh_token: result.data?.refresh_token || result.refresh_token || '',
        expires_in: result.data?.expires_in,
        user: result.data?.user || {
          id: result.data?.id || 0,
          email: data.email,
          role_id: result.data?.role_id,
          role_code: result.data?.role_code,
          role_name: result.data?.role_name,
          organization_id: result.data?.organization_id || data.organizationId,
          organization_name: result.data?.organization_name,
          first_name: data.agentName.split(' ')[0],
          last_name: data.agentName.split(' ').slice(1).join(' ') || '',
          phone: data.phone,
          status: result.data?.status || 'pending',
          created_at: result.data?.created_at,
          updated_at: result.data?.updated_at,
        },
        user_accepted_all_terms: false, // Default to false for new users
        pending_terms_count: result.data?.pending_terms_count ?? 0,
      };
      
      // Store tokens in localStorage (optional - depends on business logic)
      if (registerResponse.access_token) {
        localStorage.setItem('access_token', registerResponse.access_token);
        localStorage.setItem('refresh_token', registerResponse.refresh_token);
        localStorage.setItem('user', JSON.stringify(registerResponse.user));
        // Store terms acceptance status
        localStorage.setItem('user_accepted_all_terms', String(registerResponse.user_accepted_all_terms));
        localStorage.setItem('pending_terms_count', String(registerResponse.pending_terms_count));
        
        // Fetch and store user permissions immediately
        try {
          const permissionsResponse = await permissionService.getCurrentUserPermissions();
          localStorage.setItem('user_permissions', JSON.stringify(permissionsResponse.permissions));
          
          // Trigger permission context update in other components
          window.dispatchEvent(new StorageEvent('storage', {
            key: 'user_permissions',
            newValue: JSON.stringify(permissionsResponse.permissions)
          }));
        } catch (permissionError) {
          // Failed to fetch permissions during registration
          // Don't fail registration if permissions fetch fails, permissions will be fetched later
        }
      }
      
      return registerResponse;
    } catch (error: any) {
      // Extract error message from API response
      const apiErrorMessage = error.response?.data?.message || error.message;
      
      // Provide user-friendly error messages
      if (apiErrorMessage?.toLowerCase().includes('email') && 
          (apiErrorMessage?.toLowerCase().includes('exists') || 
           apiErrorMessage?.toLowerCase().includes('already') ||
           apiErrorMessage?.toLowerCase().includes('registered'))) {
        throw new Error('This email is already registered. Please use a different email or try logging in.');
      }
      
      if (apiErrorMessage?.toLowerCase().includes('phone') && 
          (apiErrorMessage?.toLowerCase().includes('exists') || 
           apiErrorMessage?.toLowerCase().includes('already'))) {
        throw new Error('This phone number is already registered. Please use a different phone number.');
      }
      
      // Return the API error message if available, otherwise use generic message
      throw new Error(apiErrorMessage || 'Registration failed. Please try again.');
    }
  }

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    localStorage.removeItem('user_accepted_all_terms');
    localStorage.removeItem('pending_terms_count');
    localStorage.removeItem('remember_me');
    localStorage.removeItem('user_permissions');
    
    // Trigger permission context update
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'user_permissions',
      newValue: null
    }));
  }

  /**
   * Check if user has accepted all terms
   */
  hasAcceptedAllTerms(): boolean {
    const accepted = localStorage.getItem('user_accepted_all_terms');
    return accepted === 'true';
  }

  /**
   * Get pending terms count
   */
  getPendingTermsCount(): number {
    const count = localStorage.getItem('pending_terms_count');
    return count ? parseInt(count, 10) : 0;
  }

  /**
   * Update terms acceptance status in localStorage
   */
  updateTermsAcceptanceStatus(accepted: boolean, pendingCount: number): void {
    localStorage.setItem('user_accepted_all_terms', String(accepted));
    localStorage.setItem('pending_terms_count', String(pendingCount));
  }

  /**
   * Get current user from localStorage
   */
  getCurrentUser(): LoginResponse['user'] | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  /**
   * Get access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<string> {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await api.post<{ access_token: string }>('/auth/refresh', {
        refresh_token: refreshToken,
      });

      localStorage.setItem('access_token', response.access_token);
      return response.access_token;
    } catch (error: any) {
      this.logout();
      throw new Error(error.response?.data?.message || 'Token refresh failed');
    }
  }
}

export default new DNCAuthService();
