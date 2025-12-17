import {
  FETCH_ADMIN_STATS_REQUEST,
  FETCH_ADMIN_STATS_SUCCESS,
  FETCH_ADMIN_STATS_FAILURE,
  CLEAR_ADMIN_DATA,
  FETCH_AGENTS_REQUEST,
  FETCH_AGENTS_SUCCESS,
  FETCH_AGENTS_FAILURE,
  CREATE_AGENT_REQUEST,
  CREATE_AGENT_SUCCESS,
  CREATE_AGENT_FAILURE,
  UPDATE_AGENT_REQUEST,
  UPDATE_AGENT_SUCCESS,
  UPDATE_AGENT_FAILURE,
  DELETE_AGENT_REQUEST,
  DELETE_AGENT_SUCCESS,
  DELETE_AGENT_FAILURE,
  TOGGLE_AGENT_STATUS_REQUEST,
  TOGGLE_AGENT_STATUS_SUCCESS,
  TOGGLE_AGENT_STATUS_FAILURE,
  BULK_IMPORT_AGENTS_REQUEST,
  BULK_IMPORT_AGENTS_SUCCESS,
  BULK_IMPORT_AGENTS_FAILURE,
} from '../constants/adminConstants';
import api from '@/services/api';
import { toast } from 'react-toastify';

// Fetch Admin Dashboard Statistics
export const fetchAdminStats = (filters?: { startDate?: string; endDate?: string; search?: string }) => async (dispatch: any) => {
  try {
    dispatch({ type: FETCH_ADMIN_STATS_REQUEST });

    // Build query parameters
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.search) params.append('search', filters.search);

    const url = params.toString() 
      ? `/organizations/dashboard/admin?${params.toString()}`
      : "/organizations/dashboard/admin";

    const response = await api.get(url);
    if (response.success && response.data) {
      // Process the data for charts
      let dncTrendData = [];
      let agentActivityData = [];
      console.log(response.data,"response.data")
      // Process DNC registrations chart data
      if (response.data.charts?.dncRegistrations) {
        const { labels, datasets } = response.data.charts.dncRegistrations;
        dncTrendData = labels.map((label: string, index: number) => ({
          month: label,
          entries: datasets[0]?.data[index] || 0,
          active: datasets[1]?.data[index] || 0,
        }));
      }

      // Process agent activity chart data
      if (response.data.charts?.agentActivity) {
        const { labels, datasets } = response.data.charts.agentActivity;
        agentActivityData = labels.map((label: string, index: number) => {
          const dataPoint: any = { week: label };
          datasets.forEach((dataset: any) => {
            // Use agent name as key, sanitize for object key
            const key = dataset.label.replace(/\s+/g, '_');
            dataPoint[key] = dataset.data[index] || 0;
          });
          return dataPoint;
        });
      }

      dispatch({
        type: FETCH_ADMIN_STATS_SUCCESS,
        payload: {
          statistics: {
            totalAgents: response.data.statistics?.totalAgents || { count: 0, percentChange: 0, trend: 'stable' },
            dncEntries: response.data.statistics?.dncEntries || { count: 0, percentChange: 0, trend: 'stable', activeCount: 0, removedCount: 0 },
            activeToday: response.data.statistics?.activeToday || { count: 0, percentChange: 0, trend: 'stable' },
            complianceRate: response.data.statistics?.complianceRate || "0%",
          },
          recentActivity: response.data.recentActivity || [],
          agentPerformance: response.data.agentPerformance || [],
          dncTrendData,
          agentActivityData,
        }
      });
    } else {
      throw new Error(response.message || 'Failed to fetch dashboard data');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to load dashboard data';
    dispatch({
      type: FETCH_ADMIN_STATS_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
  }
};

// Clear Admin Data
export const clearAdminData = () => (dispatch: any) => {
  dispatch({ type: CLEAR_ADMIN_DATA });
};

// Fetch Agents
export const fetchAgents = (params?: any) => async (dispatch: any) => {
  try {
    dispatch({ type: FETCH_AGENTS_REQUEST });

    const response = await api.get("/organizations/agents", { params });
    
    if (response.success && response.data) {
      dispatch({
        type: FETCH_AGENTS_SUCCESS,
        payload: response.data
      });
    } else {
      throw new Error(response.message || 'Failed to fetch agents');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to load agents';
    dispatch({
      type: FETCH_AGENTS_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
  }
};

// Create Agent
export const createAgent = (agentData: any) => async (dispatch: any) => {
  try {
    dispatch({ type: CREATE_AGENT_REQUEST });

    const response = await api.post("/organizations/agents", agentData);
    
    if (response.success && response.data) {
      dispatch({
        type: CREATE_AGENT_SUCCESS,
        payload: response.data
      });
      toast.success("Agent created successfully!");
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to create agent');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create agent';
    dispatch({
      type: CREATE_AGENT_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Update Agent
export const updateAgent = (id: string, agentData: any) => async (dispatch: any) => {
  try {
    dispatch({ type: UPDATE_AGENT_REQUEST });

    const response = await api.put(`/organizations/agents/${id}`, agentData);
    
    if (response.success && response.data) {
      dispatch({
        type: UPDATE_AGENT_SUCCESS,
        payload: response.data
      });
      toast.success("Agent updated successfully!");
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to update agent');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update agent';
    dispatch({
      type: UPDATE_AGENT_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Delete Agent
export const deleteAgent = (id: string) => async (dispatch: any) => {
  try {
    dispatch({ type: DELETE_AGENT_REQUEST });

    const response = await api.delete(`/organizations/agents/${id}`);
    
    if (response.success) {
      dispatch({
        type: DELETE_AGENT_SUCCESS,
        payload: id
      });
      toast.success("Agent deleted successfully!");
    } else {
      throw new Error(response.message || 'Failed to delete agent');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete agent';
    dispatch({
      type: DELETE_AGENT_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Toggle Agent Status
export const toggleAgentStatus = (id: string, status: string) => async (dispatch: any) => {
  try {
    dispatch({ type: TOGGLE_AGENT_STATUS_REQUEST });

    const response = await api.patch(`/organizations/agents/${id}/status`, { status });
    
    if (response.success && response.data) {
      dispatch({
        type: TOGGLE_AGENT_STATUS_SUCCESS,
        payload: response.data
      });
      toast.success(`Agent ${status === 'active' ? 'activated' : 'deactivated'} successfully!`);
    } else {
      throw new Error(response.message || 'Failed to update agent status');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update agent status';
    dispatch({
      type: TOGGLE_AGENT_STATUS_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Bulk Import Agents
export const bulkImportAgents = (agents: any[]) => async (dispatch: any) => {
  try {
    dispatch({ type: BULK_IMPORT_AGENTS_REQUEST });

    const response = await api.post("/organizations/agents/bulk-import", agents);
    
    if (response.success && response.data) {
      dispatch({
        type: BULK_IMPORT_AGENTS_SUCCESS,
        payload: response.data
      });
      toast.success("Agents imported successfully!");
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to import agents');
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to import agents';
    dispatch({
      type: BULK_IMPORT_AGENTS_FAILURE,
      payload: errorMessage
    });
    toast.error(errorMessage);
    throw error;
  }
};
