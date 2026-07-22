import {
  FETCH_ADMIN_STATS_REQUEST,
  FETCH_ADMIN_STATS_SUCCESS,
  FETCH_ADMIN_STATS_FAILURE,
  CLEAR_ADMIN_DATA,
  FETCH_ACTIVITY_LOGS_REQUEST,
  FETCH_ACTIVITY_LOGS_SUCCESS,
  FETCH_ACTIVITY_LOGS_FAILURE,
  EXPORT_ACTIVITY_LOGS_REQUEST,
  EXPORT_ACTIVITY_LOGS_SUCCESS,
  EXPORT_ACTIVITY_LOGS_FAILURE,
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
} from "../constants/adminConstants";
import api from "@/services/api";
import { toast } from "react-toastify";

// Fetch Admin Dashboard Statistics
export const fetchAdminStats =
  (filters?: { startDate?: string; endDate?: string; search?: string }) =>
  async (dispatch: any) => {
    try {
      dispatch({ type: FETCH_ADMIN_STATS_REQUEST });

      // Build query parameters
      const params = new URLSearchParams();
      if (filters?.startDate) params.append("startDate", filters.startDate);
      if (filters?.endDate) params.append("endDate", filters.endDate);
      if (filters?.search) params.append("search", filters.search);

      const url =
        // params.toString()
        // ? `/organizations/dashboard/admin?${params.toString()}`
        // :
        "/organizations/dashboard/admin";

      const response = await api.get(url);
      if (response.success && response.data) {
        // Process the data for charts
        let dncTrendData = [];
        let agentActivityData = [];
        console.log(response.data, "response.data");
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
        const agentActivityChart = response?.data?.charts?.agentActivity;

        if (agentActivityChart) {
          const { labels = [], datasets = [], weeks = [] } = agentActivityChart;

          agentActivityData = labels.map((label: string, index: number) => {
            const weekInfo = weeks[index] || {};

            const dataPoint: Record<string, any> = {
              week: label,
              startDate: weekInfo.startDate ?? null,
              endDate: weekInfo.endDate ?? null,
            };

            datasets.forEach((dataset: any) => {
              // Sanitize agent name for object key
              const key = dataset?.label
                ?.trim()
                .replace(/\s+/g, "_")
                .toLowerCase();

              if (key) {
                dataPoint[key] = dataset?.data?.[index] ?? 0;
              }
            });

            return dataPoint;
          });
        }

        dispatch({
          type: FETCH_ADMIN_STATS_SUCCESS,
          payload: {
            statistics: {
              totalAgents: response.data.statistics?.totalAgents || {
                count: 0,
                percentChange: 0,
                trend: "stable",
              },
              dncEntries: response.data.statistics?.dncEntries || {
                count: 0,
                percentChange: 0,
                trend: "stable",
                activeCount: 0,
                removedCount: 0,
              },
              activeToday: response.data.statistics?.activeToday || {
                count: 0,
                percentChange: 0,
                trend: "stable",
              },
              complianceRate: response.data.statistics?.complianceRate || "0%",
            },
            recentActivity: response.data.recentActivity || [],
            agentPerformance: response.data.agentPerformance || [],
            dncTrendData,
            agentActivityData,
          },
        });
      } else {
        throw new Error(response.message || "Failed to fetch dashboard data");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to load dashboard data";
      dispatch({
        type: FETCH_ADMIN_STATS_FAILURE,
        payload: errorMessage,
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
        payload: response.data,
      });
    } else {
      throw new Error(response.message || "Failed to fetch agents");
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message || error.message || "Failed to load agents";
    dispatch({
      type: FETCH_AGENTS_FAILURE,
      payload: errorMessage,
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
        payload: response.data,
      });
      toast.success("Agent created successfully!");
      return response.data;
    } else {
      throw new Error(response.message || "Failed to create agent");
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Failed to create agent";
    dispatch({
      type: CREATE_AGENT_FAILURE,
      payload: errorMessage,
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Update Agent
export const updateAgent =
  (id: string, agentData: any) => async (dispatch: any) => {
    try {
      dispatch({ type: UPDATE_AGENT_REQUEST });

      const response = await api.put(`/organizations/agents/${id}`, agentData);

      if (response.success && response.data) {
        dispatch({
          type: UPDATE_AGENT_SUCCESS,
          payload: response.data,
        });
        toast.success("Agent updated successfully!");
        return response.data;
      } else {
        throw new Error(response.message || "Failed to update agent");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update agent";
      dispatch({
        type: UPDATE_AGENT_FAILURE,
        payload: errorMessage,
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
        payload: id,
      });
      toast.success("Agent deleted successfully!");
    } else {
      throw new Error(response.message || "Failed to delete agent");
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Failed to delete agent";
    dispatch({
      type: DELETE_AGENT_FAILURE,
      payload: errorMessage,
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Toggle Agent Status
export const toggleAgentStatus =
  (id: string, status: string) => async (dispatch: any) => {
    try {
      dispatch({ type: TOGGLE_AGENT_STATUS_REQUEST });

      const response = await api.patch(`/organizations/agents/${id}/status`, {
        status,
      });

      if (response.success && response.data) {
        dispatch({
          type: TOGGLE_AGENT_STATUS_SUCCESS,
          payload: response.data,
        });
        toast.success(
          `Agent ${
            status === "active" ? "activated" : "deactivated"
          } successfully!`
        );
      } else {
        throw new Error(response.message || "Failed to update agent status");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update agent status";
      dispatch({
        type: TOGGLE_AGENT_STATUS_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  };

// Bulk Import Agents
export const bulkImportAgents = (agents: any[]) => async (dispatch: any) => {
  try {
    dispatch({ type: BULK_IMPORT_AGENTS_REQUEST });

    const response = await api.post(
      "/organizations/agents/bulk-import",
      agents
    );

    if (response.success && response.data) {
      dispatch({
        type: BULK_IMPORT_AGENTS_SUCCESS,
        payload: response.data,
      });
      toast.success("Agents imported successfully!");
      return response.data;
    } else {
      throw new Error(response.message || "Failed to import agents");
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Failed to import agents";
    dispatch({
      type: BULK_IMPORT_AGENTS_FAILURE,
      payload: errorMessage,
    });
    toast.error(errorMessage);
    throw error;
  }
};

// Fetch Activity Logs
export const fetchActivityLogs =
  (filters?: {
    search?: string;
    startDate?: string;
    endDate?: string;
    activityType?: string;
    page?: number;
    limit?: number;
  }) =>
  async (dispatch: any) => {
    try {
      dispatch({ type: FETCH_ACTIVITY_LOGS_REQUEST });

      // Build query parameters
      const params = new URLSearchParams();
      if (filters?.search) params.append("search", filters.search);
      if (filters?.startDate) params.append("startDate", filters.startDate);
      if (filters?.endDate) params.append("endDate", filters.endDate);
      if (filters?.activityType)
        params.append("activityType", filters.activityType);
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.limit) params.append("limit", filters.limit.toString());

      const url = params.toString()
        ? `/activity-logs?${params.toString()}`
        : "/activity-logs";

      const response = await api.get(url);

      if (response.success && response.data) {
        dispatch({
          type: FETCH_ACTIVITY_LOGS_SUCCESS,
          payload: response.data,
        });
        return response.data;
      } else {
        throw new Error(response.message || "Failed to fetch activity logs");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch activity logs";
      dispatch({
        type: FETCH_ACTIVITY_LOGS_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  };

// Export Activity Logs
export const exportActivityLogs =
  (filters?: {
    search?: string;
    dateRange?: string;
    agentFilter?: string;
    statusFilter?: string;
    activityType?: string;
  }) =>
  async (dispatch: any) => {
    try {
      dispatch({ type: EXPORT_ACTIVITY_LOGS_REQUEST });

      // Build query parameters - use same endpoint as fetchActivityLogs
      const params = new URLSearchParams();
      if (filters?.search) params.append("search", filters.search);
      if (filters?.dateRange) params.append("dateRange", filters.dateRange);
      if (filters?.agentFilter)
        params.append("agentFilter", filters.agentFilter);
      if (filters?.statusFilter)
        params.append("statusFilter", filters.statusFilter);
      if (filters?.activityType)
        params.append("activityType", filters.activityType);

      const url = params.toString()
        ? `/activity-logs/export?${params.toString()}`
        : "/activity-logs/export";

      const response = await api.get(url);

      if (response.success && response.data) {
        const logs = response.data.activities || response.data || [];

        // Generate CSV with same columns as table
        const headers = ["Time", "User", "Email", "Activity", "Module", "Status", "Type"];
        const csvRows: string[] = [headers.join(",")];

        logs.forEach((log: any) => {
          const timestamp = new Date(log.createdAt);
          const time = timestamp.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
          const date = timestamp.toLocaleDateString("en-US", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          });

          // Escape CSV values (wrap in quotes if contains comma or quote)
          const escapeCsv = (value: string) => {
            if (!value) return '""';
            const strValue = String(value);
            if (strValue.includes(",") || strValue.includes('"') || strValue.includes("\n")) {
              return `"${strValue.replace(/"/g, '""')}"`;
            }
            return strValue;
          };

          const row = [
            escapeCsv(`${date} ${time}`),
            escapeCsv(log.userName || ""),
            escapeCsv(log.userEmail || ""),
            escapeCsv(log.description || ""),
            escapeCsv(log.module || ""),
            escapeCsv(log.status || ""),
            escapeCsv(log.activityType || ""),
          ];
          csvRows.push(row.join(","));
        });

        const csvContent = csvRows.join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

        dispatch({
          type: EXPORT_ACTIVITY_LOGS_SUCCESS,
          payload: null,
        });

        // Create download link and trigger download
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `activity-logs-${
          new Date().toISOString().split("T")[0]
        }.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);

        toast.success("Activity logs exported successfully");
        return csvContent;
      } else {
        throw new Error(response.message || "Failed to export activity logs");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to export activity logs";
      dispatch({
        type: EXPORT_ACTIVITY_LOGS_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
      throw error;
    }
  };
