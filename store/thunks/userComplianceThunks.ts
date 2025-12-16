import { Dispatch } from "redux";
import userComplianceService from "@/services/userComplianceService";
import {
  fetchStatusRequest,
  fetchStatusSuccess,
  fetchStatusFailure,
  acceptTermsRequest,
  acceptTermsSuccess,
  acceptTermsFailure,
  fetchHistoryRequest,
  fetchHistorySuccess,
  fetchHistoryFailure,
} from "../actions/userComplianceActions";

/**
 * Fetch user's compliance status
 * Gets all terms and their acceptance status
 */
export const fetchUserComplianceStatus = () => {
  return async (dispatch: Dispatch) => {
    dispatch(fetchStatusRequest());

    try {
      const response = await userComplianceService.getStatus();

      if (response.success) {
        dispatch(
          fetchStatusSuccess({
            userAcceptedAllTerms: response.data.user_accepted_all_terms,
            pendingTermsCount: response.data.pending_terms_count,
            terms: response.data.terms,
          })
        );
      } else {
        dispatch(fetchStatusFailure("Failed to fetch compliance status"));
      }

      return response;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch compliance status";
      dispatch(fetchStatusFailure(errorMessage));
      throw error;
    }
  };
};

/**
 * Accept compliance terms
 * @param termIds Array of term IDs to accept
 */
export const acceptComplianceTerms = (termIds: number[]) => {
  return async (dispatch: Dispatch) => {
    dispatch(acceptTermsRequest());

    try {
      const response = await userComplianceService.acceptTerms(termIds);

      if (response.success) {
        dispatch(
          acceptTermsSuccess({
            acceptedCount: response.data.accepted_count,
            acceptedTerms: response.data.accepted_terms,
            message: response.message,
          })
        );
      } else {
        dispatch(acceptTermsFailure("Failed to accept terms"));
      }

      return response;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to accept terms";
      dispatch(acceptTermsFailure(errorMessage));
      throw error;
    }
  };
};

/**
 * Accept all pending terms at once
 */
export const acceptAllPendingTerms = () => {
  return async (dispatch: Dispatch) => {
    dispatch(acceptTermsRequest());

    try {
      const response = await userComplianceService.acceptAllPendingTerms();

      if (response.success) {
        dispatch(
          acceptTermsSuccess({
            acceptedCount: response.data.accepted_count,
            acceptedTerms: response.data.accepted_terms,
            message: response.message,
          })
        );
      } else {
        dispatch(acceptTermsFailure("Failed to accept terms"));
      }

      return response;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to accept terms";
      dispatch(acceptTermsFailure(errorMessage));
      throw error;
    }
  };
};

/**
 * Fetch user's acceptance history
 * @param page Page number (default: 1)
 * @param limit Items per page (default: 20)
 */
export const fetchAcceptanceHistory = (page = 1, limit = 20) => {
  return async (dispatch: Dispatch) => {
    dispatch(fetchHistoryRequest());

    try {
      const response = await userComplianceService.getHistory(page, limit);

      if (response.success) {
        dispatch(
          fetchHistorySuccess({
            history: response.data,
            pagination: response.pagination,
          })
        );
      } else {
        dispatch(fetchHistoryFailure("Failed to fetch acceptance history"));
      }

      return response;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch acceptance history";
      dispatch(fetchHistoryFailure(errorMessage));
      throw error;
    }
  };
};

/**
 * Check if user needs to accept terms (for route guards)
 * Returns true if user needs to accept terms
 */
export const checkTermsAcceptanceRequired = async (): Promise<boolean> => {
  try {
    const response = await userComplianceService.getStatus();
    return !response.data.user_accepted_all_terms;
  } catch {
    // If there's an error, assume no terms needed to prevent blocking user
    return false;
  }
};
