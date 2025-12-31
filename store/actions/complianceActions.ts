// Compliance Action Types
export const COMPLIANCE_ACTIONS = {
  // Fetch compliance list
  FETCH_COMPLIANCE_REQUEST: "FETCH_COMPLIANCE_REQUEST",
  FETCH_COMPLIANCE_SUCCESS: "FETCH_COMPLIANCE_SUCCESS",
  FETCH_COMPLIANCE_FAILURE: "FETCH_COMPLIANCE_FAILURE",

  // Fetch single compliance
  FETCH_COMPLIANCE_BY_ID_REQUEST: "FETCH_COMPLIANCE_BY_ID_REQUEST",
  FETCH_COMPLIANCE_BY_ID_SUCCESS: "FETCH_COMPLIANCE_BY_ID_SUCCESS",
  FETCH_COMPLIANCE_BY_ID_FAILURE: "FETCH_COMPLIANCE_BY_ID_FAILURE",

  // Create compliance
  CREATE_COMPLIANCE_REQUEST: "CREATE_COMPLIANCE_REQUEST",
  CREATE_COMPLIANCE_SUCCESS: "CREATE_COMPLIANCE_SUCCESS",
  CREATE_COMPLIANCE_FAILURE: "CREATE_COMPLIANCE_FAILURE",

  // Update compliance
  UPDATE_COMPLIANCE_REQUEST: "UPDATE_COMPLIANCE_REQUEST",
  UPDATE_COMPLIANCE_SUCCESS: "UPDATE_COMPLIANCE_SUCCESS",
  UPDATE_COMPLIANCE_FAILURE: "UPDATE_COMPLIANCE_FAILURE",

  // Delete compliance
  DELETE_COMPLIANCE_REQUEST: "DELETE_COMPLIANCE_REQUEST",
  DELETE_COMPLIANCE_SUCCESS: "DELETE_COMPLIANCE_SUCCESS",
  DELETE_COMPLIANCE_FAILURE: "DELETE_COMPLIANCE_FAILURE",

  // Fetch version history
  FETCH_VERSION_HISTORY_REQUEST: "FETCH_VERSION_HISTORY_REQUEST",
  FETCH_VERSION_HISTORY_SUCCESS: "FETCH_VERSION_HISTORY_SUCCESS",
  FETCH_VERSION_HISTORY_FAILURE: "FETCH_VERSION_HISTORY_FAILURE",

  // Publish compliance
  PUBLISH_COMPLIANCE_REQUEST: "PUBLISH_COMPLIANCE_REQUEST",
  PUBLISH_COMPLIANCE_SUCCESS: "PUBLISH_COMPLIANCE_SUCCESS",
  PUBLISH_COMPLIANCE_FAILURE: "PUBLISH_COMPLIANCE_FAILURE",

  // Clear messages
  CLEAR_COMPLIANCE_MESSAGES: "CLEAR_COMPLIANCE_MESSAGES",

  // Set selected compliance
  SET_SELECTED_COMPLIANCE: "SET_SELECTED_COMPLIANCE",
} as const;

// Compliance Term Interface
export interface ComplianceTerm {
  id: string;
  compliance_type: string;
  version: string;
  title: string;
  description: string;
  key_points: string[];
  reference_url?: string;
  effective_date: string;
  status: "active" | "archived" | "pending";
  created_at: string;
  updated_at: string;
  modified_by: string;
}

// Version History Interface
export interface ComplianceVersion {
  id: string;
  compliance_id: string;
  compliance_type: string;
  title: string;
  version: string;
  effective_date: string;
  status: string;
  created_at: string;
  updated_at: string;
  modified_by: string;
  description: string;
  reference_url?: string;
  created_by?: string;
}

// Create/Update Compliance Payload
export interface CompliancePayload {
  compliance_type: string;
  title: string;
  description: string;
  key_points: string[];
  reference_url?: string;
  effective_date?: string;
  status?: string;
}

// Pagination params
export interface PaginationParams {
  page?: number;
  limit?: number;
}

// Action Interfaces
interface FetchComplianceRequestAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_REQUEST;
}

interface FetchComplianceSuccessAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_SUCCESS;
  payload: {
    items: ComplianceTerm[];
    total: number;
    page: number;
    limit: number;
    statistics?: {
      total_compliance: number;
      active_compliance: number;
      archived_compliance: number;
      acceptance_rate: number;
    };
  };
}

interface FetchComplianceFailureAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_FAILURE;
  payload: string;
}

interface FetchComplianceByIdRequestAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_REQUEST;
}

interface FetchComplianceByIdSuccessAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_SUCCESS;
  payload: ComplianceTerm;
}

interface FetchComplianceByIdFailureAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_FAILURE;
  payload: string;
}

interface CreateComplianceRequestAction {
  type: typeof COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_REQUEST;
}

interface CreateComplianceSuccessAction {
  type: typeof COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_SUCCESS;
  payload: ComplianceTerm;
}

interface CreateComplianceFailureAction {
  type: typeof COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_FAILURE;
  payload: string;
}

interface UpdateComplianceRequestAction {
  type: typeof COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_REQUEST;
}

interface UpdateComplianceSuccessAction {
  type: typeof COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_SUCCESS;
  payload: ComplianceTerm;
}

interface UpdateComplianceFailureAction {
  type: typeof COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_FAILURE;
  payload: string;
}

interface DeleteComplianceRequestAction {
  type: typeof COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_REQUEST;
}

interface DeleteComplianceSuccessAction {
  type: typeof COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_SUCCESS;
  payload: string; // compliance id
}

interface DeleteComplianceFailureAction {
  type: typeof COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_FAILURE;
  payload: string;
}

interface FetchVersionHistoryRequestAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_REQUEST;
}

interface FetchVersionHistorySuccessAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_SUCCESS;
  payload: {
    versions: ComplianceVersion[];
    total: number;
  };
}

interface FetchVersionHistoryFailureAction {
  type: typeof COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_FAILURE;
  payload: string;
}

interface PublishComplianceRequestAction {
  type: typeof COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_REQUEST;
}

interface PublishComplianceSuccessAction {
  type: typeof COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_SUCCESS;
  payload: ComplianceTerm;
}

interface PublishComplianceFailureAction {
  type: typeof COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_FAILURE;
  payload: string;
}

interface ClearComplianceMessagesAction {
  type: typeof COMPLIANCE_ACTIONS.CLEAR_COMPLIANCE_MESSAGES;
}

interface SetSelectedComplianceAction {
  type: typeof COMPLIANCE_ACTIONS.SET_SELECTED_COMPLIANCE;
  payload: ComplianceTerm | null;
}

export type ComplianceActionTypes =
  | FetchComplianceRequestAction
  | FetchComplianceSuccessAction
  | FetchComplianceFailureAction
  | FetchComplianceByIdRequestAction
  | FetchComplianceByIdSuccessAction
  | FetchComplianceByIdFailureAction
  | CreateComplianceRequestAction
  | CreateComplianceSuccessAction
  | CreateComplianceFailureAction
  | UpdateComplianceRequestAction
  | UpdateComplianceSuccessAction
  | UpdateComplianceFailureAction
  | DeleteComplianceRequestAction
  | DeleteComplianceSuccessAction
  | DeleteComplianceFailureAction
  | FetchVersionHistoryRequestAction
  | FetchVersionHistorySuccessAction
  | FetchVersionHistoryFailureAction
  | PublishComplianceRequestAction
  | PublishComplianceSuccessAction
  | PublishComplianceFailureAction
  | ClearComplianceMessagesAction
  | SetSelectedComplianceAction;

// Action Creators
export const fetchComplianceRequest = (): FetchComplianceRequestAction => ({
  type: COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_REQUEST,
});

export const fetchComplianceSuccess = (data: {
  items: ComplianceTerm[];
  total: number;
  page: number;
  limit: number;
  statistics?: {
    total_compliance: number;
    active_compliance: number;
    archived_compliance: number;
    acceptance_rate: number;
  };
}): FetchComplianceSuccessAction => ({
  type: COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_SUCCESS,
  payload: data,
});

export const fetchComplianceFailure = (error: string): FetchComplianceFailureAction => ({
  type: COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_FAILURE,
  payload: error,
});

export const fetchComplianceByIdSuccess = (compliance: ComplianceTerm): FetchComplianceByIdSuccessAction => ({
  type: COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_SUCCESS,
  payload: compliance,
});

export const createComplianceRequest = (): CreateComplianceRequestAction => ({
  type: COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_REQUEST,
});

export const createComplianceSuccess = (compliance: ComplianceTerm): CreateComplianceSuccessAction => ({
  type: COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_SUCCESS,
  payload: compliance,
});

export const createComplianceFailure = (error: string): CreateComplianceFailureAction => ({
  type: COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_FAILURE,
  payload: error,
});

export const updateComplianceRequest = (): UpdateComplianceRequestAction => ({
  type: COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_REQUEST,
});

export const updateComplianceSuccess = (compliance: ComplianceTerm): UpdateComplianceSuccessAction => ({
  type: COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_SUCCESS,
  payload: compliance,
});

export const updateComplianceFailure = (error: string): UpdateComplianceFailureAction => ({
  type: COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_FAILURE,
  payload: error,
});

export const deleteComplianceRequest = (): DeleteComplianceRequestAction => ({
  type: COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_REQUEST,
});

export const deleteComplianceSuccess = (id: string): DeleteComplianceSuccessAction => ({
  type: COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_SUCCESS,
  payload: id,
});

export const deleteComplianceFailure = (error: string): DeleteComplianceFailureAction => ({
  type: COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_FAILURE,
  payload: error,
});

export const fetchVersionHistorySuccess = (data: {
  versions: ComplianceVersion[];
  total: number;
}): FetchVersionHistorySuccessAction => ({
  type: COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_SUCCESS,
  payload: data,
});

export const fetchVersionHistoryFailure = (error: string): FetchVersionHistoryFailureAction => ({
  type: COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_FAILURE,
  payload: error,
});

export const publishComplianceRequest = (): PublishComplianceRequestAction => ({
  type: COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_REQUEST,
});

export const publishComplianceSuccess = (compliance: ComplianceTerm): PublishComplianceSuccessAction => ({
  type: COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_SUCCESS,
  payload: compliance,
});

export const publishComplianceFailure = (error: string): PublishComplianceFailureAction => ({
  type: COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_FAILURE,
  payload: error,
});

export const clearComplianceMessages = (): ClearComplianceMessagesAction => ({
  type: COMPLIANCE_ACTIONS.CLEAR_COMPLIANCE_MESSAGES,
});

export const setSelectedCompliance = (compliance: ComplianceTerm | null): SetSelectedComplianceAction => ({
  type: COMPLIANCE_ACTIONS.SET_SELECTED_COMPLIANCE,
  payload: compliance,
});
