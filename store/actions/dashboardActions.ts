import { Dispatch } from "redux";
import dashboardService, { DashboardData } from "@/services/dashboardService";

// Action Types
export const FETCH_DASHBOARD_REQUEST = "FETCH_DASHBOARD_REQUEST";
export const FETCH_DASHBOARD_SUCCESS = "FETCH_DASHBOARD_SUCCESS";
export const FETCH_DASHBOARD_FAILURE = "FETCH_DASHBOARD_FAILURE";

// Action Interfaces
interface FetchDashboardRequestAction {
  type: typeof FETCH_DASHBOARD_REQUEST;
}

interface FetchDashboardSuccessAction {
  type: typeof FETCH_DASHBOARD_SUCCESS;
  payload: DashboardData;
}

interface FetchDashboardFailureAction {
  type: typeof FETCH_DASHBOARD_FAILURE;
  payload: string;
}

export type DashboardActionTypes =
  | FetchDashboardRequestAction
  | FetchDashboardSuccessAction
  | FetchDashboardFailureAction;

// Action Creators
export const fetchDashboardData = () => {
  return async (dispatch: Dispatch<DashboardActionTypes>) => {
    dispatch({ type: FETCH_DASHBOARD_REQUEST });

    try {
      const data = await dashboardService.getSuperAdminDashboard();
      dispatch({
        type: FETCH_DASHBOARD_SUCCESS,
        payload: data,
      });
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch dashboard data";
      dispatch({
        type: FETCH_DASHBOARD_FAILURE,
        payload: errorMessage,
      });
      throw error;
    }
  };
};
