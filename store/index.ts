import { createStore, combineReducers, applyMiddleware, Store, Dispatch, AnyAction } from "redux";
import { tenantReducer, TenantState } from "./reducers/tenantReducer";
import { authReducer, AuthState } from "./reducers/authReducer";
import { settingsReducer, SettingsState } from "./reducers/settingsReducer";
import { adminReducer, AdminState } from "../redux/reducers/adminReducer";
import organizationReducer from "./reducers/organizationReducer";
import dashboardReducer from "./reducers/dashboardReducer";
import agentReducer, { AgentState } from "./reducers/agentReducer";
import { complianceReducer, ComplianceState } from "./reducers/complianceReducer";
import userComplianceReducer from "./reducers/userComplianceReducer";
import { UserComplianceState } from "./actions/userComplianceActions";

export interface RootState {
  tenant: TenantState;
  auth: AuthState;
  settings: SettingsState;
  admin: AdminState;
  organizations: ReturnType<typeof organizationReducer>;
  dashboard: ReturnType<typeof dashboardReducer>;
  agents: AgentState;
  compliance: ComplianceState;
  userCompliance: UserComplianceState;
}

const rootReducer = combineReducers<RootState>({
  tenant: tenantReducer,
  auth: authReducer,
  settings: settingsReducer,
  admin: adminReducer,
  organizations: organizationReducer,
  dashboard: dashboardReducer,
  agents: agentReducer,
  compliance: complianceReducer,
  userCompliance: userComplianceReducer,
});

// Thunk middleware to handle async actions
const thunk = (store: Store) => (next: any) => (action: any) => {
  if (typeof action === "function") {
    return action(store.dispatch, store.getState);
  }
  return next(action);
};

// Simple logger middleware for development
const logger = (store: Store) => (next: any) => (action: any) => {
  if (process.env.NODE_ENV === "development") {
    console.log("dispatching", action);
  }
  const result = next(action);
  if (process.env.NODE_ENV === "development") {
    console.log("next state", store.getState());
  }
  return result;
};

export function configureStore(preloadedState?: Partial<RootState>) {
  return createStore(
    rootReducer,
    preloadedState as any,
    applyMiddleware(thunk as any, logger as any)
  );
}

export const store = configureStore();
export default store;

// Enhanced AppDispatch type that supports thunk actions
export type AppDispatch = typeof store.dispatch & {
  <T>(action: T): T;
  <R>(asyncAction: (dispatch: Dispatch<AnyAction>, getState: () => RootState) => R): R;
};
