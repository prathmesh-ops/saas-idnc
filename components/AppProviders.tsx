"use client";

import React, { memo } from "react";
import dynamic from "next/dynamic";
import { Provider } from "react-redux";
import { store } from "@/store";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ThemeProvider } from "@/components/theme-provider";
import AuthProvider from "@/components/AuthProvider";
import { PasswordResetGuard } from "@/components/PasswordResetGuard";
import { PermissionProvider } from "@/contexts/PermissionContext";

// Only lazy-load heavy components that import Firebase SDK
// AuthProvider and PermissionProvider are tiny — import them statically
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
          <AuthProvider>
            <PermissionProvider>
              <PasswordResetGuard>
                {children}
              </PasswordResetGuard>
              {/* Render Firebase/notification handlers as siblings so they NEVER block page render */}
              <NotificationHandlerLazy />
              <ServiceWorkerRegisterLazy />
            </PermissionProvider>
          </AuthProvider>
        </ThemeProvider>
      </TenantProvider>
    </Provider>
  );
}

export const AppProviders = memo(AppProvidersInternal);
