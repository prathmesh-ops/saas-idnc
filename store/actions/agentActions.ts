import { Dispatch } from "redux";
import api from "@/services/api";

// Action Types
export const FETCH_AGENT_REQUEST = "FETCH_AGENT_REQUEST";
export const FETCH_AGENT_SUCCESS = "FETCH_AGENT_SUCCESS";
export const FETCH_AGENT_FAILURE = "FETCH_AGENT_FAILURE";
export const FETCH_AGENT_STATS_REQUEST = "FETCH_AGENT_STATS_REQUEST";
export const FETCH_AGENT_STATS_SUCCESS = "FETCH_AGENT_STATS_SUCCESS";
export const FETCH_AGENT_STATS_FAILURE = "FETCH_AGENT_STATS_FAILURE";

// Interfaces for Agent Stats API Response
export interface Agent {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  role_name: string;
  role_code: string;
  name?: string;
}

export interface ActivityLog {
  id: string;
  agent_id: string;
  action: string;
  description: string;
  module: string;
  status: "success" | "failure";
  timestamp: string;
  created_at: string;
}

export interface DNCEntry {
  id: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2: string;
  address?: string;
  created_by_name: string;
  created_by_email: string;
  remarks: string;
  created_at: string;
  status: "active" | "inactive" | "removed";
  removed_at?: string;
}

export interface AgentStats {
  totalEntries: number;
  activeEntries: number;
  inactiveEntries: number;
  removedEntries: number;
  lastActivity: string;
  thisWeekCount: number;
  thisMonthCount: number;
  todayCount: number;
}

export interface AgentData {
  agent: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    status: "active" | "inactive";
    is_active: boolean;
    compliance_accepted: boolean;
    created_at: string;
    updated_at: string;
    dnc_count: number;
  };
  stats: AgentStats;
  recentActivityLogs: ActivityLog[];
  recentIdncEntries: DNCEntry[];
}

// Action Interfaces
interface FetchAgentRequestAction {
  type: typeof FETCH_AGENT_REQUEST;
  payload: string; // agentId
}

interface FetchAgentSuccessAction {
  type: typeof FETCH_AGENT_SUCCESS;
  payload: { agentId: string; data: Agent };
}

interface FetchAgentFailureAction {
  type: typeof FETCH_AGENT_FAILURE;
  payload: { agentId: string; error: string };
}

interface FetchAgentStatsRequestAction {
  type: typeof FETCH_AGENT_STATS_REQUEST;
  payload: string; // agentId
}

interface FetchAgentStatsSuccessAction {
  type: typeof FETCH_AGENT_STATS_SUCCESS;
  payload: { agentId: string; data: AgentData };
}

interface FetchAgentStatsFailureAction {
  type: typeof FETCH_AGENT_STATS_FAILURE;
  payload: { agentId: string; error: string };
}

export type AgentActionTypes =
  | FetchAgentRequestAction
  | FetchAgentSuccessAction
  | FetchAgentFailureAction
  | FetchAgentStatsRequestAction
  | FetchAgentStatsSuccessAction
  | FetchAgentStatsFailureAction;

// Action Creators
export const fetchAgent = (agentId: string | any) => {
  return async (dispatch: Dispatch<AgentActionTypes>) => {
    dispatch({ type: FETCH_AGENT_REQUEST, payload: agentId });

    try {
      const response = await api.get(`/agents/${agentId}`);
      
      console.log("Basic API Response:", response);
      
      // Handle different response structures
      let agentData = response.data;
      if (response.data && response.data) {
        agentData = response.data;
      }
      
      console.log("Processed Agent Data:", agentData);
      
      if (agentData) {
        dispatch({
          type: FETCH_AGENT_SUCCESS,
          payload: { agentId, data: agentData },
        });
        return agentData;
      } else {
        throw new Error("Failed to fetch agent");
      }
    } catch (error) {
      console.error("Basic API Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch agent";
      dispatch({
        type: FETCH_AGENT_FAILURE,
        payload: { agentId, error: errorMessage },
      });
      throw error;
    }
  };
};

export const fetchAgentStats = (agentId: string | any) => {
  return async (dispatch: Dispatch<AgentActionTypes>) => {
    dispatch({ type: FETCH_AGENT_STATS_REQUEST, payload: agentId });

    try {
      const response = await api.get(`/agents/stats/${agentId}`);
      
      console.log("Stats API Response:", response);
      
      if (response.data && response.data) {
        console.log("Processed Stats Data:", response.data);
        dispatch({
          type: FETCH_AGENT_STATS_SUCCESS,
          payload: { agentId, data: response.data },
        });
        return response.data;
      } else {
        throw new Error("Failed to fetch agent stats");
      }
    } catch (error) {
      console.error("Stats API Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch agent stats";
      dispatch({
        type: FETCH_AGENT_STATS_FAILURE,
        payload: { agentId, error: errorMessage },
      });
      throw error;
    }
  };
};
