import {
  UserComplianceTerm,
  AcceptedTerm,
  AcceptanceHistoryItem,
} from "@/services/userComplianceService";

// User Compliance Action Types
export const USER_COMPLIANCE_ACTIONS = {
  // Fetch user compliance status
  FETCH_STATUS_REQUEST: "USER_COMPLIANCE/FETCH_STATUS_REQUEST",
  FETCH_STATUS_SUCCESS: "USER_COMPLIANCE/FETCH_STATUS_SUCCESS",
  FETCH_STATUS_FAILURE: "USER_COMPLIANCE/FETCH_STATUS_FAILURE",

  // Accept terms
  ACCEPT_TERMS_REQUEST: "USER_COMPLIANCE/ACCEPT_TERMS_REQUEST",
  ACCEPT_TERMS_SUCCESS: "USER_COMPLIANCE/ACCEPT_TERMS_SUCCESS",
  ACCEPT_TERMS_FAILURE: "USER_COMPLIANCE/ACCEPT_TERMS_FAILURE",

  // Fetch acceptance history
  FETCH_HISTORY_REQUEST: "USER_COMPLIANCE/FETCH_HISTORY_REQUEST",
  FETCH_HISTORY_SUCCESS: "USER_COMPLIANCE/FETCH_HISTORY_SUCCESS",
  FETCH_HISTORY_FAILURE: "USER_COMPLIANCE/FETCH_HISTORY_FAILURE",

  // Clear messages
  CLEAR_MESSAGES: "USER_COMPLIANCE/CLEAR_MESSAGES",

  // Reset state
  RESET_STATE: "USER_COMPLIANCE/RESET_STATE",
} as const;

// State Interface
export interface UserComplianceState {
  // Status
  userAcceptedAllTerms: boolean;
  pendingTermsCount: number;
  terms: UserComplianceTerm[];

  // History
  history: AcceptanceHistoryItem[];
  historyPagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };

  // UI State
  loading: boolean;
  accepting: boolean;
  error: string | null;
  successMessage: string | null;
}

// Initial State
export const initialUserComplianceState: UserComplianceState = {
  userAcceptedAllTerms: true,
  pendingTermsCount: 0,
  terms: [],
  history: [],
  historyPagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  loading: false,
  accepting: false,
  error: null,
  successMessage: null,
};

// Action Interfaces
interface FetchStatusRequestAction {
  type: typeof USER_COMPLIANCE_ACTIONS.FETCH_STATUS_REQUEST;
}

interface FetchStatusSuccessAction {
  type: typeof USER_COMPLIANCE_ACTIONS.FETCH_STATUS_SUCCESS;
  payload: {
    userAcceptedAllTerms: boolean;
    pendingTermsCount: number;
    terms: UserComplianceTerm[];
  };
}

interface FetchStatusFailureAction {
  type: typeof USER_COMPLIANCE_ACTIONS.FETCH_STATUS_FAILURE;
  payload: string;
}

interface AcceptTermsRequestAction {
  type: typeof USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_REQUEST;
}

interface AcceptTermsSuccessAction {
  type: typeof USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_SUCCESS;
  payload: {
    acceptedCount: number;
    acceptedTerms: AcceptedTerm[];
    message: string;
  };
}

interface AcceptTermsFailureAction {
  type: typeof USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_FAILURE;
  payload: string;
}

interface FetchHistoryRequestAction {
  type: typeof USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_REQUEST;
}

interface FetchHistorySuccessAction {
  type: typeof USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_SUCCESS;
  payload: {
    history: AcceptanceHistoryItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

interface FetchHistoryFailureAction {
  type: typeof USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_FAILURE;
  payload: string;
}

interface ClearMessagesAction {
  type: typeof USER_COMPLIANCE_ACTIONS.CLEAR_MESSAGES;
}

interface ResetStateAction {
  type: typeof USER_COMPLIANCE_ACTIONS.RESET_STATE;
}

export type UserComplianceActionTypes =
  | FetchStatusRequestAction
  | FetchStatusSuccessAction
  | FetchStatusFailureAction
  | AcceptTermsRequestAction
  | AcceptTermsSuccessAction
  | AcceptTermsFailureAction
  | FetchHistoryRequestAction
  | FetchHistorySuccessAction
  | FetchHistoryFailureAction
  | ClearMessagesAction
  | ResetStateAction;

// Action Creators
export const fetchStatusRequest = (): FetchStatusRequestAction => ({
  type: USER_COMPLIANCE_ACTIONS.FETCH_STATUS_REQUEST,
});

export const fetchStatusSuccess = (data: {
  userAcceptedAllTerms: boolean;
  pendingTermsCount: number;
  terms: UserComplianceTerm[];
}): FetchStatusSuccessAction => ({
  type: USER_COMPLIANCE_ACTIONS.FETCH_STATUS_SUCCESS,
  payload: data,
});

export const fetchStatusFailure = (error: string): FetchStatusFailureAction => ({
  type: USER_COMPLIANCE_ACTIONS.FETCH_STATUS_FAILURE,
  payload: error,
});

export const acceptTermsRequest = (): AcceptTermsRequestAction => ({
  type: USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_REQUEST,
});

export const acceptTermsSuccess = (data: {
  acceptedCount: number;
  acceptedTerms: AcceptedTerm[];
  message: string;
}): AcceptTermsSuccessAction => ({
  type: USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_SUCCESS,
  payload: data,
});

export const acceptTermsFailure = (error: string): AcceptTermsFailureAction => ({
  type: USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_FAILURE,
  payload: error,
});

export const fetchHistoryRequest = (): FetchHistoryRequestAction => ({
  type: USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_REQUEST,
});

export const fetchHistorySuccess = (data: {
  history: AcceptanceHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}): FetchHistorySuccessAction => ({
  type: USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_SUCCESS,
  payload: data,
});

export const fetchHistoryFailure = (error: string): FetchHistoryFailureAction => ({
  type: USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_FAILURE,
  payload: error,
});

export const clearUserComplianceMessages = (): ClearMessagesAction => ({
  type: USER_COMPLIANCE_ACTIONS.CLEAR_MESSAGES,
});

export const resetUserComplianceState = (): ResetStateAction => ({
  type: USER_COMPLIANCE_ACTIONS.RESET_STATE,
});
