export const AUTH_ACTIONS = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGOUT: "LOGOUT",
  SET_USER: "SET_USER",
  SET_AUTH_LOADING: "SET_AUTH_LOADING",
  SET_AUTH_ERROR: "SET_AUTH_ERROR",
} as const;

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  tenant_id: string;
}

export interface LoginSuccessAction {
  type: typeof AUTH_ACTIONS.LOGIN_SUCCESS;
  payload: {
    user: User;
    token: string;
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
export function loginSuccess(user: User, token: string): LoginSuccessAction {
  return {
    type: AUTH_ACTIONS.LOGIN_SUCCESS,
    payload: { user, token },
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
