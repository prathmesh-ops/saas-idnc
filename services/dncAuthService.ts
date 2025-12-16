import api from './api';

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
  };
  // Terms acceptance fields
  user_accepted_all_terms: boolean;
  pending_terms_count: number;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  organizationName: string;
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
      const response = await api.post<LoginResponse>('/auth/register', {
        email: data.email,
        password: data.password,
        first_name: data.fullName.split(' ')[0],
        last_name: data.fullName.split(' ').slice(1).join(' ') || '',
        organization_name: data.organizationName,
      });
      
      // Store tokens in localStorage
      if (response.access_token) {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('refresh_token', response.refresh_token);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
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
