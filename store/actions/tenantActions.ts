export const TENANT_ACTIONS = {
  SET_TENANT_DATA: "SET_TENANT_DATA",
  CLEAR_TENANT_DATA: "CLEAR_TENANT_DATA",
  SET_TENANT_LOADING: "SET_TENANT_LOADING",
  SET_TENANT_ERROR: "SET_TENANT_ERROR",
} as const;

export interface SetTenantDataAction {
  type: typeof TENANT_ACTIONS.SET_TENANT_DATA;
  payload: {
    tenant_id: string;
    name: string;
    domain: string;
    [key: string]: any;
  };
}

export interface ClearTenantDataAction {
  type: typeof TENANT_ACTIONS.CLEAR_TENANT_DATA;
}

export interface SetTenantLoadingAction {
  type: typeof TENANT_ACTIONS.SET_TENANT_LOADING;
  payload: boolean;
}

export interface SetTenantErrorAction {
  type: typeof TENANT_ACTIONS.SET_TENANT_ERROR;
  payload: string | null;
}

export type TenantActionTypes =
  | SetTenantDataAction
  | ClearTenantDataAction
  | SetTenantLoadingAction
  | SetTenantErrorAction;

// Action Creators
export function setTenantData(data: SetTenantDataAction["payload"]): SetTenantDataAction {
  return {
    type: TENANT_ACTIONS.SET_TENANT_DATA,
    payload: data,
  };
}

export function clearTenantData(): ClearTenantDataAction {
  return {
    type: TENANT_ACTIONS.CLEAR_TENANT_DATA,
  };
}

export function setTenantLoading(loading: boolean): SetTenantLoadingAction {
  return {
    type: TENANT_ACTIONS.SET_TENANT_LOADING,
    payload: loading,
  };
}

export function setTenantError(error: string | null): SetTenantErrorAction {
  return {
    type: TENANT_ACTIONS.SET_TENANT_ERROR,
    payload: error,
  };
}
