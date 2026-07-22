import {
  FETCH_ORGANIZATIONS_REQUEST,
  FETCH_ORGANIZATIONS_SUCCESS,
  FETCH_ORGANIZATIONS_FAILURE,
  FETCH_ORGANIZATION_REQUEST,
  FETCH_ORGANIZATION_SUCCESS,
  FETCH_ORGANIZATION_FAILURE,
  CREATE_ORGANIZATION_REQUEST,
  CREATE_ORGANIZATION_SUCCESS,
  CREATE_ORGANIZATION_FAILURE,
  UPDATE_ORGANIZATION_REQUEST,
  UPDATE_ORGANIZATION_SUCCESS,
  UPDATE_ORGANIZATION_FAILURE,
  DELETE_ORGANIZATION_REQUEST,
  DELETE_ORGANIZATION_SUCCESS,
  DELETE_ORGANIZATION_FAILURE,
  Organization,
  Pagination,
} from "../actions/organizationActions";

interface OrganizationState {
  organizations: Organization[];
  currentOrganization: Organization | null;
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  createLoading: boolean;
  createError: string | null;
  updateLoading: boolean;
  updateError: string | null;
  deleteLoading: boolean;
  deleteError: string | null;
}

const initialState: OrganizationState = {
  organizations: [],
  currentOrganization: null,
  pagination: null,
  loading: false,
  error: null,
  createLoading: false,
  createError: null,
  updateLoading: false,
  updateError: null,
  deleteLoading: false,
  deleteError: null,
};

const organizationReducer = (state = initialState, action: any): OrganizationState => {
  switch (action.type) {
    // Fetch Organizations
    case FETCH_ORGANIZATIONS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case FETCH_ORGANIZATIONS_SUCCESS:
      return {
        ...state,
        loading: false,
        organizations: action.payload.organizations,
        pagination: action.payload.pagination,
        error: null,
      };
    case FETCH_ORGANIZATIONS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Fetch Single Organization
    case FETCH_ORGANIZATION_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case FETCH_ORGANIZATION_SUCCESS:
      return {
        ...state,
        loading: false,
        currentOrganization: action.payload,
        error: null,
      };
    case FETCH_ORGANIZATION_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Create Organization
    case CREATE_ORGANIZATION_REQUEST:
      return {
        ...state,
        createLoading: true,
        createError: null,
      };
    case CREATE_ORGANIZATION_SUCCESS:
      return {
        ...state,
        createLoading: false,
        organizations: [action.payload.organization, ...state.organizations],
        createError: null,
      };
    case CREATE_ORGANIZATION_FAILURE:
      return {
        ...state,
        createLoading: false,
        createError: action.payload,
      };

    // Update Organization
    case UPDATE_ORGANIZATION_REQUEST:
      return {
        ...state,
        updateLoading: true,
        updateError: null,
      };
    case UPDATE_ORGANIZATION_SUCCESS:
      return {
        ...state,
        updateLoading: false,
        organizations: state.organizations.map((org) =>
          org.id === action.payload.id ? action.payload : org
        ),
        currentOrganization:
          state.currentOrganization?.id === action.payload.id
            ? action.payload
            : state.currentOrganization,
        updateError: null,
      };
    case UPDATE_ORGANIZATION_FAILURE:
      return {
        ...state,
        updateLoading: false,
        updateError: action.payload,
      };

    // Delete Organization
    case DELETE_ORGANIZATION_REQUEST:
      return {
        ...state,
        deleteLoading: true,
        deleteError: null,
      };
    case DELETE_ORGANIZATION_SUCCESS:
      return {
        ...state,
        deleteLoading: false,
        organizations: state.organizations.filter((org) => org.id !== action.payload),
        currentOrganization:
          state.currentOrganization?.id === action.payload ? null : state.currentOrganization,
        deleteError: null,
      };
    case DELETE_ORGANIZATION_FAILURE:
      return {
        ...state,
        deleteLoading: false,
        deleteError: action.payload,
      };

    default:
      return state;
  }
};

export default organizationReducer;
