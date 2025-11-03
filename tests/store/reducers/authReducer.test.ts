import { describe, it, expect } from "vitest";
import { authReducer, AuthState } from "@/store/reducers/authReducer";
import {
  loginSuccess,
  logout,
  setUser,
  setAuthLoading,
  setAuthError,
  User,
} from "@/store/actions/authActions";

describe("authReducer", () => {
  const initialState: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  };

  const mockUser: User = {
    id: "user_1",
    email: "test@example.com",
    name: "Test User",
    role: "admin",
    tenant_id: "tenant_1",
  };

  it("should return initial state", () => {
    expect(authReducer(undefined, { type: "UNKNOWN" } as any)).toEqual(
      initialState
    );
  });

  it("should handle LOGIN_SUCCESS", () => {
    const action = loginSuccess(mockUser, "test-token");
    const state = authReducer(initialState, action);

    expect(state.user).toEqual(mockUser);
    expect(state.token).toBe("test-token");
    expect(state.isAuthenticated).toBe(true);
    expect(state.loading).toBe(false);
    expect(state.error).toBe(null);
  });

  it("should handle LOGOUT", () => {
    const stateWithUser: AuthState = {
      user: mockUser,
      token: "test-token",
      isAuthenticated: true,
      loading: false,
      error: null,
    };

    const action = logout();
    const state = authReducer(stateWithUser, action);

    expect(state).toEqual(initialState);
  });

  it("should handle SET_USER", () => {
    const action = setUser(mockUser);
    const state = authReducer(initialState, action);

    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it("should handle SET_AUTH_LOADING", () => {
    const action = setAuthLoading(true);
    const state = authReducer(initialState, action);

    expect(state.loading).toBe(true);
  });

  it("should handle SET_AUTH_ERROR", () => {
    const action = setAuthError("Authentication failed");
    const state = authReducer(initialState, action);

    expect(state.error).toBe("Authentication failed");
    expect(state.loading).toBe(false);
  });
});
