import {
  COMPLIANCE_ACTIONS,
  ComplianceActionTypes,
  ComplianceTerm,
  ComplianceVersion,
} from "../actions/complianceActions";

export interface ComplianceState {
  items: any;
  selectedCompliance: ComplianceTerm | null;
  versionHistory: ComplianceVersion[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  statistics?: {
    total_compliance: number;
    active_compliance: number;
    archived_compliance: number;
    acceptance_rate: number;
  };
}

const initialState: ComplianceState = {
  items: [],
  selectedCompliance: null,
  versionHistory: [],
  total: 0,
  page: 1,
  limit: 10,
  loading: false,
  error: null,
  successMessage: null,
};

export function complianceReducer(
  state = initialState,
  action: ComplianceActionTypes
): ComplianceState {
  switch (action.type) {
    // Fetch compliance list
    case COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_SUCCESS:
      return {
        ...state,
        items: action.payload.data || action.payload.items || [],
        total: action.payload.total || 0,
        page: action.payload.page || 1,
        limit: action.payload.limit || 10,
        loading: false,
        error: null,
      };

    case COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Fetch single compliance
    case COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_SUCCESS:
      return {
        ...state,
        selectedCompliance: action.payload,
        loading: false,
        error: null,
      };

    case COMPLIANCE_ACTIONS.FETCH_COMPLIANCE_BY_ID_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Create compliance
    case COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        successMessage: null,
      };

    case COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_SUCCESS:
      return {
        ...state,
        items: Array.isArray(state.items) 
          ? [action.payload, ...state.items]
          : [action.payload],
        total: state.total + 1,
        loading: false,
        error: null,
        successMessage: "Compliance created successfully",
      };

    case COMPLIANCE_ACTIONS.CREATE_COMPLIANCE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
        successMessage: null,
      };

    // Update compliance
    case COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        successMessage: null,
      };

    case COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_SUCCESS:
      return {
        ...state,
        items: Array.isArray(state.items) 
          ? state.items.map((item:any) =>
              item.id === action.payload.id ? action.payload : item
            )
          : [],
        selectedCompliance:
          state.selectedCompliance?.id === action.payload.id
            ? action.payload
            : state.selectedCompliance,
        loading: false,
        error: null,
        successMessage: "Compliance updated successfully",
      };

    case COMPLIANCE_ACTIONS.UPDATE_COMPLIANCE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
        successMessage: null,
      };

    // Delete compliance
    case COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        successMessage: null,
      };

    case COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_SUCCESS:
      return {
        ...state,
        items: Array.isArray(state.items) 
          ? state.items.filter((item:any) => item.id !== action.payload)
          : [],
        total: state.total - 1,
        selectedCompliance:
          state.selectedCompliance?.id === action.payload
            ? null
            : state.selectedCompliance,
        loading: false,
        error: null,
        successMessage: "Compliance deleted successfully",
      };

    case COMPLIANCE_ACTIONS.DELETE_COMPLIANCE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
        successMessage: null,
      };

    // Version history
    case COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_SUCCESS:
      return {
        ...state,
        versionHistory: action.payload.versions,
        loading: false,
        error: null,
      };

    case COMPLIANCE_ACTIONS.FETCH_VERSION_HISTORY_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Publish compliance
    case COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        successMessage: null,
      };

    case COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_SUCCESS:
      return {
        ...state,
        items: Array.isArray(state.items)
          ? state.items.map((item:any) =>
              item.id === action.payload.id ? action.payload : item
            )
          : [],
        selectedCompliance:
          state.selectedCompliance?.id === action.payload.id
            ? action.payload
            : state.selectedCompliance,
        loading: false,
        error: null,
        successMessage: "Compliance published successfully",
      };

    case COMPLIANCE_ACTIONS.PUBLISH_COMPLIANCE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
        successMessage: null,
      };

    // Clear messages
    case COMPLIANCE_ACTIONS.CLEAR_COMPLIANCE_MESSAGES:
      return {
        ...state,
        error: null,
        successMessage: null,
      };

    // Set selected compliance
    case COMPLIANCE_ACTIONS.SET_SELECTED_COMPLIANCE:
      return {
        ...state,
        selectedCompliance: action.payload,
      };

    default:
      return state;
  }
}
