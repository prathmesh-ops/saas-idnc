import { createStore, combineReducers, applyMiddleware, compose } from 'redux';
import thunk from 'redux-thunk';
import { adminReducer } from './reducers/adminReducer';

// Import other reducers as they are created
// import { tenantReducer } from './reducers/tenantReducer';
// import { authReducer } from './reducers/authReducer';

const rootReducer = combineReducers({
  admin: adminReducer,
  // tenant: tenantReducer,
  // auth: authReducer,
  // Add other reducers here
});

// Type definitions for the store
export interface RootState {
  admin: ReturnType<typeof adminReducer>;
  // tenant: ReturnType<typeof tenantReducer>;
  // auth: ReturnType<typeof authReducer>;
}

export interface AppDispatch {
  (dispatch: any): any;
}

// Middleware configuration
const middleware = [thunk];

// Enable Redux DevTools in development
declare global {
  interface Window {
    __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof compose;
  }
}

const composeEnhancers =
  (typeof window !== 'undefined' &&
    window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) ||
  compose;

// Create store
const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(...middleware))
);

export default store;
