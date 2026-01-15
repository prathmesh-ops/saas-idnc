import api from "./api";

// Interfaces for User Compliance
export interface UserComplianceTerm {
  id: string;
  compliance_type: string;
  title: string;
  version: string;
  description: string;
  key_points: string[] | any;
  reference_url: string | null;
  effective_date: string;
  is_accepted: boolean;
  accepted_version: string | null;
  accepted_at: string | null;
  needs_reacceptance: boolean;
}

export interface UserComplianceStatusResponse {
  success: boolean;
  data: {
    user_accepted_all_terms: boolean;
    pending_terms_count: number;
    terms: UserComplianceTerm[];
  };
}

export interface AcceptTermsRequest {
  compliance_term_ids: number[];
  ip_address?: string;
  device_info?: string;
}

export interface AcceptedTerm {
  id: number;
  title: string;
  version: string;
}

export interface AcceptTermsResponse {
  success: boolean;
  message: string;
  data: {
    accepted_count: number;
    accepted_terms: AcceptedTerm[];
  };
}

export interface AcceptanceHistoryItem {
  id: number;
  compliance_term_id: number;
  compliance_type: string;
  title: string;
  version_accepted: string;
  current_version: string;
  is_current: boolean;
  term_status: string;
  accepted_at: string;
  ip_address: string;
  device_info: string;
}

export interface AcceptanceHistoryResponse {
  success: boolean;
  data: AcceptanceHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Constants
// Hardcoded org_id as specified
const currentDomain = window.location.hostname;
let ORGANIZATION_ID: string;

if (
  currentDomain === "idnc-staging.westusadnc.com" ||
  currentDomain.startsWith("idnc-staging.")
) {
  ORGANIZATION_ID = "1"; // Staging environment
} else {
  ORGANIZATION_ID = "41"; // All other domains
}
// Get auth headers with organization ID
const getAuthHeaders = () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
    "x-organization-id": ORGANIZATION_ID.toString(),
  };
};

// Get user's IP address (fallback to client-side method)
const getClientIP = async (): Promise<string> => {
  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();
    return data.ip || "unknown";
  } catch {
    return "unknown";
  }
};

// Get device info from user agent
const getDeviceInfo = (): string => {
  return typeof window !== "undefined" ? navigator.userAgent : "unknown";
};

// User Compliance API Service
export const userComplianceService = {
  /**
   * Get user's compliance status
   * Returns all active terms with acceptance status
   */
  async getStatus(): Promise<UserComplianceStatusResponse> {
    const response = await api.get<UserComplianceStatusResponse>(
      "/compliance/user/status",
      {
        headers: getAuthHeaders(),
      }
    );
    return response;
  },

  /**
   * Accept one or more compliance terms
   * @param termIds Array of compliance term IDs to accept
   */
  async acceptTerms(termIds: number[]): Promise<AcceptTermsResponse> {
    const ipAddress = await getClientIP();
    const deviceInfo = getDeviceInfo();

    const payload: AcceptTermsRequest = {
      compliance_term_ids: termIds,
      ip_address: ipAddress,
      device_info: deviceInfo,
    };

    const response = await api.post<AcceptTermsResponse>(
      "/compliance/user/accept",
      payload,
      {
        headers: getAuthHeaders(),
      }
    );
    return response;
  },

  /**
   * Get user's acceptance history with pagination
   * @param page Page number (default: 1)
   * @param limit Items per page (default: 20)
   */
  async getHistory(page = 1, limit = 20): Promise<AcceptanceHistoryResponse> {
    const response = await api.get<AcceptanceHistoryResponse>(
      `/compliance/user/history`,
      {
        headers: getAuthHeaders(),
        params: { page, limit },
      }
    );
    return response;
  },

  /**
   * Get pending terms that need acceptance
   * Filters terms where needs_reacceptance is true
   */
  async getPendingTerms(): Promise<UserComplianceTerm[]> {
    const response = await this.getStatus();
    if (response.success && response.data.terms) {
      return response.data.terms.filter((term) => term.needs_reacceptance);
    }
    return [];
  },

  /**
   * Check if user has accepted all terms
   */
  async hasAcceptedAllTerms(): Promise<boolean> {
    const response = await this.getStatus();
    return response.success && response.data.user_accepted_all_terms;
  },

  /**
   * Accept all pending terms at once
   */
  async acceptAllPendingTerms(): Promise<AcceptTermsResponse> {
    const pendingTerms = await this.getPendingTerms();
    if (pendingTerms.length === 0) {
      return {
        success: true,
        message: "No pending terms to accept",
        data: {
          accepted_count: 0,
          accepted_terms: [],
        },
      };
    }

    const termIds = pendingTerms.map((term) => parseInt(term.id, 10));
    return this.acceptTerms(termIds);
  },
};

export default userComplianceService;
