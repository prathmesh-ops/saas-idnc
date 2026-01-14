import api from './api';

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
  private getOrganizationId(): number {
    const currentDomain = typeof window !== 'undefined' ? window.location.hostname : '';
    
    if (currentDomain === "idnc-staging.westusadnc.com" || currentDomain.startsWith("idnc-staging.")) {
      return 1; // Staging environment
    } else {
      return 41; // All other domains
    }
  }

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
      const response = await api.get(`/organizations/${this.getOrganizationId()}/whitelist-domains?status=active`, {
        headers: {
          'Content-Type': 'application/json',
          // Skip auth header for public endpoint
        },
      });
      
      return response.data || [];
    } catch (error: any) {
      console.warn('Failed to fetch whitelist domains from API, using fallback:', error.message);
      
      // Fallback to hardcoded domains based on the API response structure
      const orgId = this.getOrganizationId().toString();
      return [
        {
          id: "4",
          organization_id: orgId,
          domain: "westusa.com",
          status: "active" as const,
          created_by: null,
          created_at: "2024-01-15T10:30:00Z",
          updated_at: "2024-01-15T10:30:00Z",
        },
        {
          id: "3",
          organization_id: orgId,
          domain: "yopmail.com",
          status: "active" as const,
          created_by: null,
          created_at: "2024-01-14T09:15:00Z",
          updated_at: "2024-01-14T09:15:00Z",
        },
        {
          id: "2",
          organization_id: orgId,
          domain: "gmail.com",
          status: "active" as const,
          created_by: null,
          created_at: "2024-01-13T08:00:00Z",
          updated_at: "2024-01-13T08:00:00Z",
        },
        {
          id: "1",
          organization_id: orgId,
          domain: "abcd.com",
          status: "active" as const,
          created_by: null,
          created_at: "2024-01-12T07:45:00Z",
          updated_at: "2024-01-12T07:45:00Z",
        },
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
      const result = await api.post<any>('/auth/resend-verification', {
        email: email,
      });

      return { 
        success: true, 
        message: result.message || 'Verification email sent successfully' 
      };
    } catch (error: any) {
      console.error('Resend verification error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to send verification email' 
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
