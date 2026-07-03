export const AUTH_ACTIONS = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGOUT: "LOGOUT",
  SET_USER: "SET_USER",
  SET_AUTH_LOADING: "SET_AUTH_LOADING",
  SET_AUTH_ERROR: "SET_AUTH_ERROR",
} as const;

export interface User {
  id: string;
  organization_id: string | null;
  role_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  is_verified: boolean;
  is_active: boolean;
  compliance_completed: boolean;
  last_login_at: string;
  last_login_ip: string | null;
  failed_login_attempts: number;
  account_locked_until: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  role_name: string;
  role_code: string;
  reset_password_required?: boolean;
  profile_picture?: string | null;
}

export interface LoginSuccessAction {
  type: typeof AUTH_ACTIONS.LOGIN_SUCCESS;
  payload: {
    user: User;
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };
}

export interface LogoutAction {
  type: typeof AUTH_ACTIONS.LOGOUT;
}

export interface SetUserAction {
  type: typeof AUTH_ACTIONS.SET_USER;
  payload: User | null;
}

export interface SetAuthLoadingAction {
  type: typeof AUTH_ACTIONS.SET_AUTH_LOADING;
  payload: boolean;
}

export interface SetAuthErrorAction {
  type: typeof AUTH_ACTIONS.SET_AUTH_ERROR;
  payload: string | null;
}

export type AuthActionTypes =
  | LoginSuccessAction
  | LogoutAction
  | SetUserAction
  | SetAuthLoadingAction
  | SetAuthErrorAction;

// Action Creators
export function loginSuccess(
  user: User,
  access_token: string,
  refresh_token: string,
  expires_in: number
): LoginSuccessAction {
  return {
    type: AUTH_ACTIONS.LOGIN_SUCCESS,
    payload: { user, access_token, refresh_token, expires_in },
  };
}

export function logout(): LogoutAction {
  return {
    type: AUTH_ACTIONS.LOGOUT,
  };
}

export function setUser(user: User | null): SetUserAction {
  return {
    type: AUTH_ACTIONS.SET_USER,
    payload: user,
  };
}

export function setAuthLoading(loading: boolean): SetAuthLoadingAction {
  return {
    type: AUTH_ACTIONS.SET_AUTH_LOADING,
    payload: loading,
  };
}

export function setAuthError(error: string | null): SetAuthErrorAction {
  return {
    type: AUTH_ACTIONS.SET_AUTH_ERROR,
    payload: error,
  };
}
