import api from './api';
import { getApiEndpoint } from '../lib/config';

interface WhitelistDomain {
  id: string;
  organization_id: string;
  domain: string;
  status: "active" | "inactive";
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

class DomainValidationService {
  private domains: WhitelistDomain[] = [];
  private lastFetch: number = 0;
  private fetchPromise: Promise<WhitelistDomain[]> | null = null;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly ORGANIZATION_ID = 41;

  /**
   * Get whitelisted domains with caching
   */
  async getWhitelistedDomains(): Promise<WhitelistDomain[]> {
    const now = Date.now();
    
    // Return cached data if still valid
    if (this.domains.length > 0 && (now - this.lastFetch) < this.CACHE_DURATION) {
      return this.domains;
    }

    // Return existing promise if fetch is in progress
    if (this.fetchPromise) {
      return this.fetchPromise;
    }

    // Fetch new data
    this.fetchPromise = this.fetchDomains();
    
    try {
      this.domains = await this.fetchPromise;
      this.lastFetch = now;
      return this.domains;
    } finally {
      this.fetchPromise = null;
    }
  }

  /**
   * Fetch domains from API
   */
  private async fetchDomains(): Promise<WhitelistDomain[]> {
    try {
      // Try to get domains from API (without auth for public access)
      const response = await api.get(`/organizations/${this.ORGANIZATION_ID}/whitelist-domains?status=active`, {
        headers: {
          'Content-Type': 'application/json',
          // Skip auth header for public endpoint
        },
      });
      
      return response.data || [];
    } catch (error: any) {
      console.warn('Failed to fetch whitelist domains from API, using fallback:', error.message);
      
      // Fallback to hardcoded domains based on the API response structure
      return [
        {
          id: "4",
          organization_id: "41",
          domain: "westusa.com",
          status: "active" as const,
          created_by: null,
          created_at: "2025-12-22T10:30:26.096Z",
          updated_at: "2025-12-22T10:30:26.096Z"
        },
        {
          id: "3",
          organization_id: "41",
          domain: "yopmail.com",
          status: "active" as const,
          created_by: null,
          created_at: "2025-12-15T12:06:58.629Z",
          updated_at: "2025-12-15T12:06:58.629Z"
        },
        {
          id: "2",
          organization_id: "41",
          domain: "gmail.com",
          status: "active" as const,
          created_by: null,
          created_at: "2025-12-15T12:03:42.085Z",
          updated_at: "2025-12-15T12:03:42.085Z"
        },
        {
          id: "1",
          organization_id: "41",
          domain: "abcd.com",
          status: "active" as const,
          created_by: null,
          created_at: "2025-12-15T12:03:23.233Z",
          updated_at: "2025-12-15T12:03:23.233Z"
        }
      ];
    }
  }

  /**
   * Validate email domain against whitelist
   */
  async validateEmailDomain(email: string): Promise<{ isValid: boolean; error?: string }> {
    if (!email || !email.includes("@")) {
      return { isValid: true }; // Skip validation if email is incomplete
    }
    
    const domain = email.split("@")[1].toLowerCase();
    if (!domain) {
      return { isValid: true };
    }

    try {
      const domains = await this.getWhitelistedDomains();
      const isDomainWhitelisted = domains.some(whitelistDomain => 
        whitelistDomain.domain.toLowerCase() === domain && whitelistDomain.status === "active"
      );
      
      if (!isDomainWhitelisted) {
        return { 
          isValid: false, 
          error: `Domain '${domain}' is not allowed for registration/login` 
        };
      }
      
      return { isValid: true };
    } catch (error: any) {
      console.error("Domain validation error:", error);
      // Don't block validation if service fails
      return { isValid: true };
    }
  }

  /**
   * Resend verification email
   */
  async resendVerificationEmail(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(getApiEndpoint('/api/v1/auth/resend-verification'), {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        return { 
          success: true, 
          message: result.message || 'Verification email sent successfully' 
        };
      } else {
        return { 
          success: false, 
          message: result.message || 'Failed to send verification email' 
        };
      }
    } catch (error: any) {
      console.error('Resend verification error:', error);
      return { 
        success: false, 
        message: error.message || 'Network error. Please try again.' 
      };
    }
  }

  /**
   * Clear cache (useful for testing or forced refresh)
   */
  clearCache(): void {
    this.domains = [];
    this.lastFetch = 0;
    this.fetchPromise = null;
  }

  /**
   * Get cache status
   */
  getCacheStatus(): { isCached: boolean; lastFetch: number; domainsCount: number } {
    const now = Date.now();
    const isCached = this.domains.length > 0 && (now - this.lastFetch) < this.CACHE_DURATION;
    
    return {
      isCached,
      lastFetch: this.lastFetch,
      domainsCount: this.domains.length
    };
  }
}

export default new DomainValidationService();
