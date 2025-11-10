import { Dispatch } from "redux";
import api from "@/services/api";

// Action Types
export const FETCH_ORGANIZATIONS_REQUEST = "FETCH_ORGANIZATIONS_REQUEST";
export const FETCH_ORGANIZATIONS_SUCCESS = "FETCH_ORGANIZATIONS_SUCCESS";
export const FETCH_ORGANIZATIONS_FAILURE = "FETCH_ORGANIZATIONS_FAILURE";

export const FETCH_ORGANIZATION_REQUEST = "FETCH_ORGANIZATION_REQUEST";
export const FETCH_ORGANIZATION_SUCCESS = "FETCH_ORGANIZATION_SUCCESS";
export const FETCH_ORGANIZATION_FAILURE = "FETCH_ORGANIZATION_FAILURE";

export const CREATE_ORGANIZATION_REQUEST = "CREATE_ORGANIZATION_REQUEST";
export const CREATE_ORGANIZATION_SUCCESS = "CREATE_ORGANIZATION_SUCCESS";
export const CREATE_ORGANIZATION_FAILURE = "CREATE_ORGANIZATION_FAILURE";

export const UPDATE_ORGANIZATION_REQUEST = "UPDATE_ORGANIZATION_REQUEST";
export const UPDATE_ORGANIZATION_SUCCESS = "UPDATE_ORGANIZATION_SUCCESS";
export const UPDATE_ORGANIZATION_FAILURE = "UPDATE_ORGANIZATION_FAILURE";

export const DELETE_ORGANIZATION_REQUEST = "DELETE_ORGANIZATION_REQUEST";
export const DELETE_ORGANIZATION_SUCCESS = "DELETE_ORGANIZATION_SUCCESS";
export const DELETE_ORGANIZATION_FAILURE = "DELETE_ORGANIZATION_FAILURE";

// Types
export interface OrganizationAdmin {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  role_id: number;
  role_name: string;
}

export interface Organization {
  id: string;
  organization_name: string;
  organization_id: string;
  subdomain: string;
  custom_domain: string;
  contact_number: string;
  address: string;
  country: string;
  timezone: string;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  favicon_url: string | null;
  status: "active" | "pending_activation" | "suspended" | "inactive";
  subscription_plan_id: string;
  trial_ends_at: string | null;
  subscription_starts_at: string | null;
  subscription_ends_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  tagline: string | null;
  description: string | null;
  plan_name?: string;
  plan_code?: string;
  agents_count?: number;
  idnc_numbers_count?: number;
  admins?: OrganizationAdmin[];
}

export interface CreateOrganizationData {
  organizationName: string;
  subdomain: string;
  customDomain: string;
  contactNumber: string;
  address: string;
  country: string;
  timezone: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  faviconUrl: string;
  tagline: string;
  description: string;
  subscriptionPlanId: number;
  adminName: string;
  adminEmail: string;
}

export interface UpdateOrganizationData extends Partial<CreateOrganizationData> {
  status?: "active" | "pending_activation" | "suspended" | "inactive";
}

export interface Pagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

// Fetch all organizations
export const fetchOrganizations = (
  page: number = 1, 
  limit: number = 10,
  search?: string,
  status?: string
) => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: FETCH_ORGANIZATIONS_REQUEST });

    try {
      let url = `/organizations?page=${page}&limit=${limit}`;
      if (search && search.trim()) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      if (status && status !== 'all') {
        url += `&status=${status}`;
      }
      
      const response = await api.get(url);
      console.log(response,"response")
      dispatch({
        type: FETCH_ORGANIZATIONS_SUCCESS,
        payload: {
          organizations: response.data,
          pagination: response.pagination,
        },
      });

      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to fetch organizations";
      
      dispatch({
        type: FETCH_ORGANIZATIONS_FAILURE,
        payload: errorMessage,
      });

      throw error;
    }
  };
};

// Fetch single organization
export const fetchOrganization = (id: string) => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: FETCH_ORGANIZATION_REQUEST });

    try {
      const response = await api.get(`/organizations/${id}`);
      
      dispatch({
        type: FETCH_ORGANIZATION_SUCCESS,
        payload: response,
      });

      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to fetch organization";
      
      dispatch({
        type: FETCH_ORGANIZATION_FAILURE,
        payload: errorMessage,
      });

      throw error;
    }
  };
};

// Create organization
export const createOrganization = (data: CreateOrganizationData| any) => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: CREATE_ORGANIZATION_REQUEST });

    try {
      const response = await api.post("/organizations", data);
      
      dispatch({
        type: CREATE_ORGANIZATION_SUCCESS,
        payload: response.data,
      });

      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to create organization";
      
      dispatch({
        type: CREATE_ORGANIZATION_FAILURE,
        payload: errorMessage,
      });

      throw error;
    }
  };
};

// Update organization
export const updateOrganization = (id: string, data: UpdateOrganizationData) => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: UPDATE_ORGANIZATION_REQUEST });

    try {
      const response = await api.patch(`/organizations/${id}`, data);
      
      dispatch({
        type: UPDATE_ORGANIZATION_SUCCESS,
        payload: response,
      });

      return response;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to update organization";
      
      dispatch({
        type: UPDATE_ORGANIZATION_FAILURE,
        payload: errorMessage,
      });

      throw error;
    }
  };
};

// Delete organization
export const deleteOrganization = (id: string) => {
  return async (dispatch: Dispatch) => {
    dispatch({ type: DELETE_ORGANIZATION_REQUEST });

    try {
      await api.delete(`/organizations/${id}`);
      
      dispatch({
        type: DELETE_ORGANIZATION_SUCCESS,
        payload: id,
      });

      return { success: true };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to delete organization";
      
      dispatch({
        type: DELETE_ORGANIZATION_FAILURE,
        payload: errorMessage,
      });

      throw error;
    }
  };
};
