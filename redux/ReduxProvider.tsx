"use client";

import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { store, RootState, AppDispatch } from '../store';

interface ReduxProviderProps {
  children: ReactNode;
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  return <Provider store={store}>{children}</Provider>;
}

// Export types for use throughout the application
export type { RootState, AppDispatch };
