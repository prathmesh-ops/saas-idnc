import { TENANT_ACTIONS, TenantActionTypes } from "../actions/tenantActions";

export interface TenantState {
  tenant_id: string | null;
  name: string | null;
  domain: string | null;
  loading: boolean;
  error: string | null;
  data: Record<string, any>;
}

const initialState: TenantState = {
  tenant_id: null,
  name: null,
  domain: null,
  loading: false,
  error: null,
  data: {},
};

export function tenantReducer(
  state = initialState,
  action: TenantActionTypes
): TenantState {
  switch (action.type) {
    case TENANT_ACTIONS.SET_TENANT_DATA:
      return {
        ...state,
        tenant_id: action.payload.tenant_id,
        name: action.payload.name,
        domain: action.payload.domain,
        data: action.payload,
        loading: false,
        error: null,
      };

    case TENANT_ACTIONS.CLEAR_TENANT_DATA:
      return initialState;

    case TENANT_ACTIONS.SET_TENANT_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case TENANT_ACTIONS.SET_TENANT_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    default:
      return state;
  }
}
