import api from "./api";
import { User } from "@/store/actions/authActions";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: User;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface VerifyEmailRequest {
  token: string;
}

class AuthService {
  /**
   * Login user with email and password
   */
  async login(credentials: LoginRequest): Promise<any> {
    try {
      const response = await api.post<any>(
        "/auth/login",
        credentials
      );

      // Store tokens in localStorage
      const { access_token, refresh_token, user } = response;
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      localStorage.setItem("user", JSON.stringify(user));

      return response;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || "Login failed. Please try again."
      );
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Call logout API endpoint
      await api.logout();
    } catch (error) {
      // Continue with logout even if API call fails
      console.error("Logout API error:", error);
    } finally {
      // Clear all authentication data
      this.clearAuthData();
    }
  }

  /**
   * Clear all authentication data from local storage
   */
  clearAuthData(): void {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    localStorage.removeItem("user_permissions");
    localStorage.removeItem("remember_me");
    localStorage.removeItem("user_accepted_all_terms");
    localStorage.removeItem("pending_terms_count");
    sessionStorage.removeItem("was_authenticated");
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const response = await api.post<any>(
        "/auth/refresh",
        { refresh_token: refreshToken }
      );

      // Update tokens in localStorage
      const { access_token, refresh_token: newRefreshToken } = response;
      localStorage.setItem("access_token", access_token);
      if (newRefreshToken) {
        localStorage.setItem("refresh_token", newRefreshToken);
      }

      return response;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || "Token refresh failed."
      );
    }
  }

  /**
   * Get current user from localStorage
   */
  getCurrentUser(): User | null {
    try {
      const userStr = localStorage.getItem("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error parsing user from localStorage:", error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem("access_token");
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  /**
   * Get access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem("access_token");
  }

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem("refresh_token");
  }

  /**
   * Check if user needs terms acceptance
   */
  needsTermsAcceptance(): boolean {
    // Check role first - ONLY AGENTS need terms acceptance
    const user = this.getCurrentUser();
    const role = user?.role_code || user?.role_name;
    if (role && role.toLowerCase() !== "agent") {
      return false;
    }

    const accepted = localStorage.getItem("user_accepted_all_terms");
    const pending = parseInt(localStorage.getItem("pending_terms_count") || "0", 10);

    if (accepted === "true") return false;
    // If explicitly set to false, always redirect to terms acceptance
    if (accepted === "false") return true;
    // If not set or null, check if there are pending terms
    return pending > 0;
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<any> {
    try {
      const response = await api.post<any>(
        "/public/agents/verify-email",
        { token }
      );
      return response;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || "Email verification failed. Please try again."
      );
    }
  }

  /**
   * Validate current user status and logout if deactivated
   */
  async validateUserStatus(): Promise<boolean> {
    try {
      const currentUser = this.getCurrentUser();
      if (!currentUser) return false;

      // In a real implementation, this would call an API to check user status
      // For now, we'll simulate checking the user status
      const response = await api.get(`/auth/user/${currentUser.id}/status`);

      if (response.status === 'inactive' || response.status === 'suspended') {
        // User is deactivated, force logout
        await this.forceLogout("Your account has been deactivated. Please contact your admin.");
        return false;
      }

      return true;
    } catch (error: any) {
      // If we can't validate status, assume user is still valid
      // but log the error for debugging
      console.error("Error validating user status:", error);
      return true;
    }
  }

  /**
   * Force logout with custom message
   */
  async forceLogout(message: string): Promise<void> {
    try {
      // Show message to user before logout
      if (typeof window !== 'undefined') {
        alert(message);
      }
    } catch (error) {
      console.error("Error showing logout message:", error);
    } finally {
      // Clear authentication data
      this.clearAuthData();

      // Redirect to login page
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }
}

export default new AuthService();
