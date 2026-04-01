import { Dispatch } from "redux";
import { RootState } from "../index";
import {
  COMPLIANCE_ACTIONS,
  CompliancePayload,
  PaginationParams,
  fetchComplianceRequest,
  fetchComplianceSuccess,
  fetchComplianceFailure,
  createComplianceRequest,
  createComplianceSuccess,
  createComplianceFailure,
  updateComplianceRequest,
  updateComplianceSuccess,
  updateComplianceFailure,
  deleteComplianceRequest,
  deleteComplianceSuccess,
  deleteComplianceFailure,
  fetchVersionHistorySuccess,
  publishComplianceSuccess,
  fetchComplianceByIdSuccess,
} from "../actions/complianceActions";
import complianceService from "@/services/complianceService";

// Fetch all compliance terms
export const fetchComplianceTerms = (params?: PaginationParams) => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch(fetchComplianceRequest());
    try {
      const data = await complianceService.getAll(params);
      dispatch(fetchComplianceSuccess(data));
      return data;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to fetch compliance terms";
      dispatch(fetchComplianceFailure(message));
      throw error;
    }
  };
};

// Fetch compliance by ID
export const fetchComplianceById = (id: string) => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch({ type: COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_REQUEST });
    try {
      const data = await complianceService.getById(id);
      dispatch(fetchComplianceByIdSuccess(data));
      return data;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to fetch compliance details";
      dispatch({ type: COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_FAILURE, payload: message });
      throw error;
    }
  };
};

// Create new compliance term
export const createComplianceTerm = (data: CompliancePayload) => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch(createComplianceRequest());
    try {
      const result = await complianceService.create(data);
      //@ts-ignore
      dispatch(createComplianceSuccess(result.data));
      return result;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to create compliance term";
      dispatch(createComplianceFailure(message));
      throw error;
    }
  };
};

// Update compliance term
export const updateComplianceTerm = (id: string, data: CompliancePayload) => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch(updateComplianceRequest());
    try {
      const result = await complianceService.update(id, data);
      dispatch(updateComplianceSuccess(result));
      return result;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to update compliance term";
      dispatch(updateComplianceFailure(message));
      throw error;
    }
  };
};

// Delete compliance term
export const deleteComplianceTerm = (id: string) => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch(deleteComplianceRequest());
    try {
      await complianceService.delete(id);
      dispatch(deleteComplianceSuccess(id));
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to delete compliance term";
      dispatch(deleteComplianceFailure(message));
      throw error;
    }
  };
};

// Fetch version history
export const fetchVersionHistory = (id: string, params?: PaginationParams) => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch({ type: COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_REQUEST });
    try {
      const data = await complianceService.getVersionHistory(id, params);
      dispatch(fetchVersionHistorySuccess(data));
      return data;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to fetch version history";
      dispatch({ type: COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_FAILURE, payload: message });
      throw error;
    }
  };
};

// Publish compliance term
export const publishComplianceTerm = (id: string, status: "active" | "pending") => {
  return async (dispatch: Dispatch, getState: () => RootState) => {
    dispatch({ type: COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_REQUEST });
    try {
      const result = await complianceService.publish(id, status);
      dispatch(publishComplianceSuccess(result));
      return result;
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to publish compliance term";
      dispatch({ type: COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_FAILURE, payload: message });
      throw error;
    }
  };
};
