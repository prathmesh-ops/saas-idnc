import { createStore, combineReducers, applyMiddleware, Store } from "redux";
import { tenantReducer, TenantState } from "./reducers/tenantReducer";
import { authReducer, AuthState } from "./reducers/authReducer";
import { settingsReducer, SettingsState } from "./reducers/settingsReducer";
import { adminReducer, AdminState } from "./reducers/adminReducer";

export interface RootState {
  tenant: TenantState;
  auth: AuthState;
  settings: SettingsState;
  admin: AdminState;
}

const rootReducer = combineReducers<RootState>({
  tenant: tenantReducer,
  auth: authReducer,
  settings: settingsReducer,
  admin: adminReducer,
});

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
    applyMiddleware(logger as any)
  );
}

export const store = configureStore();

export type AppDispatch = typeof store.dispatch;
