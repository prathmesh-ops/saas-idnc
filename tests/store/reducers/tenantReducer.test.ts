import { describe, it, expect } from "vitest";
import { tenantReducer, TenantState } from "@/store/reducers/tenantReducer";
import {
  setTenantData,
  clearTenantData,
  setTenantLoading,
  setTenantError,
} from "@/store/actions/tenantActions";

describe("tenantReducer", () => {
  const initialState: TenantState = {
    tenant_id: null,
    name: null,
    domain: null,
    loading: false,
    error: null,
    data: {},
  };

  it("should return initial state", () => {
    expect(tenantReducer(undefined, { type: "UNKNOWN" } as any)).toEqual(
      initialState
    );
  });

  it("should handle SET_TENANT_DATA", () => {
    const tenantData = {
      tenant_id: "tenant_1",
      name: "Acme Corp",
      domain: "acme.com",
    };

    const action = setTenantData(tenantData);
    const state = tenantReducer(initialState, action);

    expect(state.tenant_id).toBe("tenant_1");
    expect(state.name).toBe("Acme Corp");
    expect(state.domain).toBe("acme.com");
    expect(state.loading).toBe(false);
    expect(state.error).toBe(null);
  });

  it("should handle CLEAR_TENANT_DATA", () => {
    const stateWithData: TenantState = {
      tenant_id: "tenant_1",
      name: "Acme Corp",
      domain: "acme.com",
      loading: false,
      error: null,
      data: { tenant_id: "tenant_1", name: "Acme Corp", domain: "acme.com" },
    };

    const action = clearTenantData();
    const state = tenantReducer(stateWithData, action);

    expect(state).toEqual(initialState);
  });

  it("should handle SET_TENANT_LOADING", () => {
    const action = setTenantLoading(true);
    const state = tenantReducer(initialState, action);

    expect(state.loading).toBe(true);
  });

  it("should handle SET_TENANT_ERROR", () => {
    const action = setTenantError("Failed to load tenant");
    const state = tenantReducer(initialState, action);

    expect(state.error).toBe("Failed to load tenant");
    expect(state.loading).toBe(false);
  });
});
