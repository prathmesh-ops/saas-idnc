import {
  ADMIN_ACTIONS,
  AdminActionTypes,
  Organization,
  Role,
  ActivityLog,
} from "../actions/adminActions";

export interface AdminState {
  organizations: Organization[];
  selectedOrganization: Organization | null;
  filters: {
    status: string;
    search: string;
  };
  pagination: {
    page: number;
    perPage: number;
    total: number;
  };
  roles: Role[];
  activityLogs: ActivityLog[];
  loading: boolean;
  error: string | null;
  
  // Dashboard statistics
  statistics?: any;
  recentActivity?: any;
  agentPerformance?: any;
  dncTrendData?: any;
  agentActivityData?: any;
  statsError?: string | null;
  
  // Agents data
  agents?: any[];
  agentsLoading?: boolean;
  agentsError?: string | null;
  createAgentLoading?: boolean;
  updateAgentLoading?: boolean;
  deleteAgentLoading?: boolean;
  toggleStatusLoading?: boolean;
  bulkImportLoading?: boolean;
  createAgentError?: string | null;
  updateAgentError?: string | null;
  deleteAgentError?: string | null;
  toggleStatusError?: string | null;
  bulkImportError?: string | null;
}

const initialState: AdminState = {
  organizations: [],
  selectedOrganization: null,
  filters: {
    status: 'all',
    search: '',
  },
  pagination: {
    page: 1,
    perPage: 20,
    total: 0,
  },
  roles: [],
  activityLogs: [],
  loading: false,
  error: null,
};

export function adminReducer(state = initialState, action: AdminActionTypes): AdminState {
  switch (action.type) {
    case ADMIN_ACTIONS.SET_ORGANIZATIONS:
      return {
        ...state,
        organizations: action.payload,
        loading: false,
      };

    case ADMIN_ACTIONS.ADD_ORGANIZATION:
      return {
        ...state,
        organizations: [...state.organizations, action.payload],
      };

    case ADMIN_ACTIONS.UPDATE_ORGANIZATION:
      return {
        ...state,
        organizations: state.organizations.map((org) =>
          org.id === action.payload.id ? action.payload : org
        ),
      };

    case ADMIN_ACTIONS.DELETE_ORGANIZATION:
      return {
        ...state,
        organizations: state.organizations.filter((org) => org.id !== action.payload),
      };

    case ADMIN_ACTIONS.SUSPEND_ORGANIZATION:
      return {
        ...state,
        organizations: state.organizations.map((org) =>
          org.id === action.payload ? { ...org, status: 'suspended' as const } : org
        ),
      };

    case ADMIN_ACTIONS.ACTIVATE_ORGANIZATION:
      return {
        ...state,
        organizations: state.organizations.map((org) =>
          org.id === action.payload ? { ...org, status: 'active' as const } : org
        ),
      };

    case ADMIN_ACTIONS.SET_SELECTED_ORGANIZATION:
      return {
        ...state,
        selectedOrganization: action.payload,
      };

    case ADMIN_ACTIONS.SET_FILTERS:
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };

    case ADMIN_ACTIONS.SET_PAGINATION:
      return {
        ...state,
        pagination: { ...state.pagination, ...action.payload },
      };

    case ADMIN_ACTIONS.SET_ROLES:
      return {
        ...state,
        roles: action.payload,
        loading: false,
      };

    case ADMIN_ACTIONS.ADD_ROLE:
      return {
        ...state,
        roles: [...state.roles, action.payload],
      };

    case ADMIN_ACTIONS.UPDATE_ROLE:
      return {
        ...state,
        roles: state.roles.map((role) =>
          role.id === action.payload.id ? action.payload : role
        ),
      };

    case ADMIN_ACTIONS.DELETE_ROLE:
      return {
        ...state,
        roles: state.roles.filter((role) => role.id !== action.payload),
      };

    case ADMIN_ACTIONS.SET_ACTIVITY_LOGS:
      return {
        ...state,
        activityLogs: action.payload,
        loading: false,
      };

    case ADMIN_ACTIONS.SET_ADMIN_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case ADMIN_ACTIONS.SET_ADMIN_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    default:
      return state;
  }
}
