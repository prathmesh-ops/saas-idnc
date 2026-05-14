"use client";

import React, { memo } from "react";
import dynamic from "next/dynamic";
import { Provider } from "react-redux";
import { store } from "@/store";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ThemeProvider } from "@/components/theme-provider";

// Keep Redux Provider synchronous for instant state access
// Lazy load only non-critical providers
const AuthProviderLazy = dynamic(
  () => import("@/components/AuthProvider").then(mod => ({ default: mod.default })),
  { ssr: false }
);

const PermissionProviderLazy = dynamic(
  () => import("@/contexts/PermissionContext").then(mod => ({ default: mod.PermissionProvider })),
  { ssr: false }
);

const NotificationHandlerLazy = dynamic(
  () => import("@/components/NotificationHandler").then(mod => ({ default: mod.NotificationHandler })),
  { ssr: false }
);

const ServiceWorkerRegisterLazy = dynamic(
  () => import("@/components/ServiceWorkerRegister").then(mod => ({ default: mod.ServiceWorkerRegister })),
  { ssr: false }
);

function AppProvidersInternal({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <TenantProvider>
        <ThemeProvider defaultTheme="light" storageKey="theme">
          <AuthProviderLazy>
            <PermissionProviderLazy>
              <NotificationHandlerLazy>
                <ServiceWorkerRegisterLazy />
                {children}
              </NotificationHandlerLazy>
            </PermissionProviderLazy>
          </AuthProviderLazy>
        </ThemeProvider>
      </TenantProvider>
    </Provider>
  );
}

export const AppProviders = memo(AppProvidersInternal);
