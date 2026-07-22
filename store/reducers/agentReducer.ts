import {
  AgentActionTypes,
  FETCH_AGENT_REQUEST,
  FETCH_AGENT_SUCCESS,
  FETCH_AGENT_FAILURE,
  FETCH_AGENT_STATS_REQUEST,
  FETCH_AGENT_STATS_SUCCESS,
  FETCH_AGENT_STATS_FAILURE,
  Agent,
  AgentData,
  AgentStats,
  ActivityLog,
  DNCEntry,
} from "../actions/agentActions";

export interface AgentState {
  agents: Record<string, {
    basicInfo: Agent | null;
    statsData: AgentData | null;
    loading: boolean;
    statsLoading: boolean;
    error: string | null;
    statsError: string | null;
  }>;
}

const initialState: AgentState = {
  agents: {},
};

export const agentReducer = (
  state = initialState,
  action: AgentActionTypes
): AgentState => {
  switch (action.type) {
    case FETCH_AGENT_REQUEST:
      return {
        ...state,
        agents: {
          ...state.agents,
          [action.payload]: {
            ...state.agents[action.payload],
            basicInfo: null,
            loading: true,
            error: null,
          },
        },
      };

    case FETCH_AGENT_SUCCESS:
      return {
        ...state,
        agents: {
          ...state.agents,
          [action.payload.agentId]: {
            ...state.agents[action.payload.agentId],
            basicInfo: action.payload.data,
            loading: false,
            error: null,
          },
        },
      };

    case FETCH_AGENT_FAILURE:
      return {
        ...state,
        agents: {
          ...state.agents,
          [action.payload.agentId]: {
            ...state.agents[action.payload.agentId],
            basicInfo: null,
            loading: false,
            error: action.payload.error,
          },
        },
      };

    case FETCH_AGENT_STATS_REQUEST:
      return {
        ...state,
        agents: {
          ...state.agents,
          [action.payload]: {
            ...state.agents[action.payload],
            statsData: null,
            statsLoading: true,
            statsError: null,
          },
        },
      };

    case FETCH_AGENT_STATS_SUCCESS:
      return {
        ...state,
        agents: {
          ...state.agents,
          [action.payload.agentId]: {
            ...state.agents[action.payload.agentId],
            statsData: action.payload.data,
            statsLoading: false,
            statsError: null,
          },
        },
      };

    case FETCH_AGENT_STATS_FAILURE:
      return {
        ...state,
        agents: {
          ...state.agents,
          [action.payload.agentId]: {
            ...state.agents[action.payload.agentId],
            statsData: null,
            statsLoading: false,
            statsError: action.payload.error,
          },
        },
      };

    default:
      return state;
  }
};

export default agentReducer;
