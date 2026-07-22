"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, memo } from "react";

export interface TenantData {
  tenant_id: string;
  name: string;
  domain: string;
  logo?: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
    muted: string;
    border: string;
  };
  metadata?: {
    title?: string;
    description?: string;
    favicon?: string;
    ogImage?: string;
  };
}

interface TenantContextType {
  tenant: TenantData | null;
  loading: boolean;
  error: string | null;
  refetchTenant: () => Promise<void>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return context;
}

interface TenantProviderProps {
  children: React.ReactNode;
  initialTenant?: TenantData | null;
}

function TenantProviderInternal({ children, initialTenant }: TenantProviderProps) {
  const [tenant, setTenant] = useState<TenantData | null>(initialTenant || null);
  const [loading, setLoading] = useState(!initialTenant);
  const [error, setError] = useState<string | null>(null);

  const fetchTenant = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get tenant_id from cookie
      const tenantId = document.cookie
        .split("; ")
        .find((row) => row.startsWith("tenant_id="))
        ?.split("=")[1];

      if (!tenantId) {
        throw new Error("No tenant_id found in cookies");
      }

      // Check localStorage first (24 hour cache)
      const cacheKey = `tenant_data_${tenantId}`;
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        const cacheAge = Date.now() - timestamp;
        // Use cached data if less than 24 hours old
        if (cacheAge < 24 * 60 * 60 * 1000) {
          setTenant(data);
          applyTheme(data.theme);
          setLoading(false);
          return;
        }
      }

      // Fetch tenant data from API
      const response = await fetch(`/api/tenant/resolve?tenant_id=${tenantId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch tenant data");
      }

      const data: TenantData = await response.json();
      setTenant(data);

      // Cache the data in localStorage for 24 hours
      localStorage.setItem(cacheKey, JSON.stringify({
        data,
        timestamp: Date.now()
      }));

      // Apply theme CSS variables dynamically
      applyTheme(data.theme);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // If initial tenant data is provided, use it and skip fetch
    if (initialTenant) {
      applyTheme(initialTenant.theme);
      setLoading(false);
      return;
    }
    
    // Defer tenant fetch to not block initial render
    const fetchTimeout = setTimeout(() => {
      fetchTenant();
    }, 100); // Small delay to allow initial paint

    return () => clearTimeout(fetchTimeout);
  }, [initialTenant, fetchTenant]);

  const refetchTenant = useCallback(async () => {
    await fetchTenant();
  }, [fetchTenant]);

  return (
    <TenantContext.Provider value={{ tenant, loading, error, refetchTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

// Memoize TenantProvider to prevent unnecessary re-renders
export const TenantProvider = memo(TenantProviderInternal);

function applyTheme(theme: TenantData["theme"]) {
  const root = document.documentElement;

  // Convert hex to HSL and apply to CSS variables
  Object.entries(theme).forEach(([key, value]) => {
    const hsl = hexToHSL(value);
    root.style.setProperty(`--${key}`, hsl);
  });
}

function hexToHSL(hex: string): string {
  // Remove # if present
  hex = hex.replace(/^#/, "");

  // Parse hex values
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  h = Math.round(h * 360);
  s = Math.round(s * 100);
  const lPercent = Math.round(l * 100);

  return `${h} ${s}% ${lPercent}%`;
}
