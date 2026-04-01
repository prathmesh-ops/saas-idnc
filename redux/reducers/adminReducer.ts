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
} from '../constants/adminConstants';

interface Statistics {
  totalAgents: {
    count: number;
    percentChange: number;
    trend: 'up' | 'down' | 'stable';
    activeCount?:any;
  };
  dncEntries: {
    count: number;
    percentChange: number;
    trend: 'up' | 'down' | 'stable';
    activeCount: number;
    removedCount: number;
  };
  activeToday: {
    count: number;
    percentChange: number;
    trend: 'up' | 'down' | 'stable';
  };
  complianceRate: any;
}

interface RecentActivity {
  type: string;
  module: string;
  message: string;
  userName: string;
  timestamp: string;
  source: string;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminState {
  // Dashboard Data
  statistics: Statistics;
  recentActivity: RecentActivity[];
  agentPerformance: any[];
  dncTrendData: any[];
  agentActivityData: any[];
  
  // Loading States
  loading: boolean;
  statsError: string | null;
  
  // Activity Logs
  activityLogs: any[];
  activityLogsLoading: boolean;
  activityLogsError: string | null;
  activityLogsPagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  activityLogsExportLoading: boolean;
  activityLogsExportError: string | null;
  activityLogsSummary: any;
  activityLogsPeakHours: any[];
  activityLogsDailySummary: any[];
  
  // Agents Data
  agents: Agent[];
  agentsLoading: boolean;
  agentsError: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  
  // Action Loading States
  createAgentLoading: boolean;
  updateAgentLoading: boolean;
  deleteAgentLoading: boolean;
  toggleStatusLoading: boolean;
  bulkImportLoading: boolean;
  
  // Action Errors
  createAgentError: string | null;
  updateAgentError: string | null;
  deleteAgentError: string | null;
  toggleStatusError: string | null;
  bulkImportError: string | null;
}

const initialState: AdminState = {
  // Dashboard Data
  statistics: {
    totalAgents: { count: 0, percentChange: 0, trend: 'stable' },
    dncEntries: { count: 0, percentChange: 0, trend: 'stable', activeCount: 0, removedCount: 0 },
    activeToday: { count: 0, percentChange: 0, trend: 'stable' },
    complianceRate: {completedCount:0,percentage:0,rate:"",totalActiveAgents:0},
  },
  recentActivity: [],
  agentPerformance: [],
  dncTrendData: [],
  agentActivityData: [],
  
  // Loading States
  loading: false,
  statsError: null,
  
  // Activity Logs
  activityLogs: [],
  activityLogsLoading: false,
  activityLogsError: null,
  activityLogsPagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  activityLogsExportLoading: false,
  activityLogsExportError: null,
  activityLogsSummary: null,
  activityLogsPeakHours: [],
  activityLogsDailySummary: [],
  
  // Agents Data
  agents: [],
  agentsLoading: false,
  agentsError: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  
  // Action Loading States
  createAgentLoading: false,
  updateAgentLoading: false,
  deleteAgentLoading: false,
  toggleStatusLoading: false,
  bulkImportLoading: false,
  
  // Action Errors
  createAgentError: null,
  updateAgentError: null,
  deleteAgentError: null,
  toggleStatusError: null,
  bulkImportError: null,
};

export const adminReducer = (state = initialState, action: any): AdminState => {
  switch (action.type) {
    // Dashboard Statistics
    case FETCH_ADMIN_STATS_REQUEST:
      return {
        ...state,
        loading: true,
        statsError: null,
      };

    case FETCH_ADMIN_STATS_SUCCESS:
      return {
        ...state,
        loading: false,
        statsError: null,
        statistics: action.payload.statistics,
        recentActivity: action.payload.recentActivity,
        agentPerformance: action.payload.agentPerformance,
        dncTrendData: action.payload.dncTrendData,
        agentActivityData: action.payload.agentActivityData,
      };

    case FETCH_ADMIN_STATS_FAILURE:
      return {
        ...state,
        loading: false,
        statsError: action.payload,
        // Reset to default values on error
        statistics: initialState.statistics,
        recentActivity: [],
        agentPerformance: [],
        dncTrendData: [],
        agentActivityData: [],
      };

    case CLEAR_ADMIN_DATA:
      return {
        ...state,
        statistics: initialState.statistics,
        recentActivity: [],
        agentPerformance: [],
        dncTrendData: [],
        agentActivityData: [],
        statsError: null,
      };

    // Activity Logs
    case FETCH_ACTIVITY_LOGS_REQUEST:
      return {
        ...state,
        activityLogsLoading: true,
        activityLogsError: null,
      };

    case FETCH_ACTIVITY_LOGS_SUCCESS:
      return {
        ...state,
        activityLogsLoading: false,
        activityLogsError: null,
        activityLogs: action.payload.activities || [],
        activityLogsPagination: action.payload.pagination || initialState.activityLogsPagination,
        activityLogsSummary: action.payload.summary || null,
        activityLogsPeakHours: action.payload.peakHours || [],
        activityLogsDailySummary: action.payload.dailySummary || [],
      };

    case FETCH_ACTIVITY_LOGS_FAILURE:
      return {
        ...state,
        activityLogsLoading: false,
        activityLogsError: action.payload,
        activityLogs: [],
      };

    case EXPORT_ACTIVITY_LOGS_REQUEST:
      return {
        ...state,
        activityLogsExportLoading: true,
        activityLogsExportError: null,
      };

    case EXPORT_ACTIVITY_LOGS_SUCCESS:
      return {
        ...state,
        activityLogsExportLoading: false,
        activityLogsExportError: null,
      };

    case EXPORT_ACTIVITY_LOGS_FAILURE:
      return {
        ...state,
        activityLogsExportLoading: false,
        activityLogsExportError: action.payload,
      };

    // Fetch Agents
    case FETCH_AGENTS_REQUEST:
      return {
        ...state,
        agentsLoading: true,
        agentsError: null,
      };

    case FETCH_AGENTS_SUCCESS:
      return {
        ...state,
        agentsLoading: false,
        agentsError: null,
        agents: action.payload.agents || [],
        pagination: action.payload.pagination || initialState.pagination,
      };

    case FETCH_AGENTS_FAILURE:
      return {
        ...state,
        agentsLoading: false,
        agentsError: action.payload,
        agents: [],
      };

    // Create Agent
    case CREATE_AGENT_REQUEST:
      return {
        ...state,
        createAgentLoading: true,
        createAgentError: null,
      };

    case CREATE_AGENT_SUCCESS:
      return {
        ...state,
        createAgentLoading: false,
        createAgentError: null,
        agents: [action.payload, ...state.agents],
      };

    case CREATE_AGENT_FAILURE:
      return {
        ...state,
        createAgentLoading: false,
        createAgentError: action.payload,
      };

    // Update Agent
    case UPDATE_AGENT_REQUEST:
      return {
        ...state,
        updateAgentLoading: true,
        updateAgentError: null,
      };

    case UPDATE_AGENT_SUCCESS:
      return {
        ...state,
        updateAgentLoading: false,
        updateAgentError: null,
        agents: state.agents.map(agent =>
          agent.id === action.payload.id ? action.payload : agent
        ),
      };

    case UPDATE_AGENT_FAILURE:
      return {
        ...state,
        updateAgentLoading: false,
        updateAgentError: action.payload,
      };

    // Delete Agent
    case DELETE_AGENT_REQUEST:
      return {
        ...state,
        deleteAgentLoading: true,
        deleteAgentError: null,
      };

    case DELETE_AGENT_SUCCESS:
      return {
        ...state,
        deleteAgentLoading: false,
        deleteAgentError: null,
        agents: state.agents.filter(agent => agent.id !== action.payload),
      };

    case DELETE_AGENT_FAILURE:
      return {
        ...state,
        deleteAgentLoading: false,
        deleteAgentError: action.payload,
      };

    // Toggle Agent Status
    case TOGGLE_AGENT_STATUS_REQUEST:
      return {
        ...state,
        toggleStatusLoading: true,
        toggleStatusError: null,
      };

    case TOGGLE_AGENT_STATUS_SUCCESS:
      return {
        ...state,
        toggleStatusLoading: false,
        toggleStatusError: null,
        agents: state.agents.map(agent =>
          agent.id === action.payload.id ? action.payload : agent
        ),
      };

    case TOGGLE_AGENT_STATUS_FAILURE:
      return {
        ...state,
        toggleStatusLoading: false,
        toggleStatusError: action.payload,
      };

    // Bulk Import Agents
    case BULK_IMPORT_AGENTS_REQUEST:
      return {
        ...state,
        bulkImportLoading: true,
        bulkImportError: null,
      };

    case BULK_IMPORT_AGENTS_SUCCESS:
      return {
        ...state,
        bulkImportLoading: false,
        bulkImportError: null,
        // Refresh agents list after import
        // This would trigger a fetch agents action
      };

    case BULK_IMPORT_AGENTS_FAILURE:
      return {
        ...state,
        bulkImportLoading: false,
        bulkImportError: action.payload,
      };

    default:
      return state;
  }
};
