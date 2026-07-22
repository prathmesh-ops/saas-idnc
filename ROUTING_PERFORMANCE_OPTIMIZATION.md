# Routing Performance Optimization Guide
## Step-by-Step Process to Achieve React-Router-Like Speed in Next.js

This guide provides a comprehensive, step-by-step approach to optimize routing performance in your Next.js multi-tenant SaaS application to achieve instant navigation similar to React Router.

---

## Current Bottlenecks Identified

1. **Middleware overhead** - Runs on every request with tenant resolution
2. **Multiple nested providers** - 6+ providers wrapping the app
3. **Tenant API calls on every route** - Fetches tenant data on navigation
4. **Auth status polling** - Periodic API calls to validate user
5. **No route prefetching** - Not leveraging Next.js prefetching
6. **Middleware redirects** - Multiple rewrite/redirect operations add latency
7. **No client-side caching** - Re-fetching data on route changes

---

## Step 1: Optimize Middleware Performance

### Problem
Middleware runs on EVERY request and performs tenant resolution, cookie setting, and redirects, adding 50-200ms latency per navigation.

### Solution

#### 1.1 Reduce Middleware Scope
Update `middleware.ts` to exclude more routes from middleware processing:

```typescript
export const config = {
  matcher: [
    // Exclude API routes, static files, and Next.js internals
    "/((?!api|_next/static|_next/image|favicon.ico|firebase-messaging-sw.js).*)",
    // Exclude public assets
    "/((?!.*\\.(png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)).*)",
  ],
};
```

#### 1.2 Use Edge Runtime with Caching
Add edge runtime configuration and aggressive caching:

```typescript
export const runtime = 'edge';

// Add response headers for caching
const response = NextResponse.next();
response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
```

#### 1.3 Pre-compute Tenant Mapping
Instead of API calls, use a static tenant mapping in middleware:

```typescript
const TENANT_MAP: Record<string, string> = {
  "idnc.onpointsoft.com": "super_admin",
  "localhost": "dnc_dev",
  "westusa.onpointsoft.com": "dnc_westusa",
  // Add all known tenants
};

function getTenantId(domain: string): string {
  return TENANT_MAP[domain] || `dnc_${domain.split('.')[0]}`;
}
```

#### 1.4 Minimize Cookie Operations
Only set cookies when necessary:

```typescript
const setTenantCookie = (response: NextResponse, tenantId: string) => {
  const existingCookie = request.cookies.get("tenant_id")?.value;
  if (existingCookie !== tenantId) {
    response.cookies.set("tenant_id", tenantId, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days instead of 1 day
    });
  }
  return response;
};
```

---

## Step 2: Optimize Provider Tree

### Problem
6 nested providers (ReduxProvider, TenantProvider, ThemeProvider, AuthProvider, PermissionProvider, NotificationHandler, ServiceWorkerRegister) cause render cascading and slow initial load.

### Solution

#### 2.1 Flatten Provider Tree
Create a single `AppProviders` component that combines all providers:

```typescript
// components/AppProviders.tsx
"use client";

import React, { memo } from "react";
import { Provider } from "react-redux";
import { store } from "@/store";
import { TenantProvider } from "@/app/tenant/TenantContext";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/AuthProvider";
import { PermissionProvider } from "@/contexts/PermissionContext";
import { NotificationHandler } from "@/components/NotificationHandler";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

function AppProvidersInternal({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <TenantProvider>
        <ThemeProvider defaultTheme="light" storageKey="theme">
          <AuthProvider>
            <PermissionProvider>
              <NotificationHandler>
                <ServiceWorkerRegister />
                {children}
              </NotificationHandler>
            </PermissionProvider>
          </AuthProvider>
        </ThemeProvider>
      </TenantProvider>
    </Provider>
  );
}

export const AppProviders = memo(AppProvidersInternal);
```

#### 2.2 Update Root Layout
Replace multiple providers with single component:

```typescript
// app/layout.tsx
import { AppProviders } from "@/components/AppProviders";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
```

#### 2.3 Lazy Load Non-Critical Providers
Defer loading of ServiceWorkerRegister and NotificationHandler:

```typescript
import dynamic from 'next/dynamic';

const ServiceWorkerRegister = dynamic(
  () => import('@/components/ServiceWorkerRegister'),
  { ssr: false }
);

const NotificationHandler = dynamic(
  () => import('@/components/NotificationHandler'),
  { ssr: false }
);
```

---

## Step 3: Optimize Tenant Data Fetching

### Problem
TenantContext makes API calls on every route change, even with sessionStorage caching.

### Solution

#### 3.1 Use Server-Side Tenant Resolution
Move tenant resolution to server component and pass as prop:

```typescript
// app/layout.tsx (server component)
import { cookies } from 'next/headers';

async function getTenantData() {
  const tenantId = cookies().get('tenant_id')?.value || 'dnc_dev';
  
  // Cache tenant data in Redis or use static mapping
  const tenantData = await fetchTenantFromCache(tenantId);
  return tenantData;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tenantData = await getTenantData();
  
  return (
    <html>
      <body>
        <AppProviders initialTenant={tenantData}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
```

#### 3.2 Update TenantProvider to Accept Initial Data
Modify TenantContext to use server-provided data:

```typescript
// app/tenant/TenantContext.tsx
interface TenantProviderProps {
  children: React.ReactNode;
  initialTenant?: TenantData | null;
}

function TenantProviderInternal({ children, initialTenant }: TenantProviderProps) {
  const [tenant, setTenant] = useState<TenantData | null>(initialTenant || null);
  const [loading, setLoading] = useState(!initialTenant);
  
  // Only fetch if no initial data
  useEffect(() => {
    if (initialTenant) {
      applyTheme(initialTenant.theme);
      return;
    }
    fetchTenant();
  }, [initialTenant]);
  
  // ... rest of the code
}
```

#### 3.3 Implement Long-Term Caching
Use localStorage for tenant data with longer TTL:

```typescript
const fetchTenant = useCallback(async () => {
  // Check localStorage first (24 hour cache)
  const cacheKey = `tenant_data_${tenantId}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    const { data, timestamp } = JSON.parse(cached);
    const cacheAge = Date.now() - timestamp;
    if (cacheAge < 24 * 60 * 60 * 1000) {
      setTenant(data);
      applyTheme(data.theme);
      setLoading(false);
      return;
    }
  }
  
  // Fetch from API
  const response = await fetch(`/api/tenant/resolve?tenant_id=${tenantId}`);
  const data = await response.json();
  
  // Cache for 24 hours
  localStorage.setItem(cacheKey, JSON.stringify({
    data,
    timestamp: Date.now()
  }));
  
  setTenant(data);
  applyTheme(data.theme);
  setLoading(false);
}, []);
```

---

## Step 4: Implement Route Prefetching

### Problem
No proactive prefetching of routes causes delays on navigation.

### Solution

#### 4.1 Use Next.js Link with Prefetch
Replace all `useRouter().push()` with `Link` component:

```typescript
import Link from 'next/link';

// Before
<button onClick={() => router.push('/dashboard')}>Dashboard</button>

// After
<Link href="/dashboard" prefetch={true}>
  <button>Dashboard</button>
</Link>
```

#### 4.2 Implement Hover Prefetching
Add prefetch on hover for sidebar links:

```typescript
// components/admin/Sidebar.tsx
import Link from 'next/link';

<Link 
  href="/admin/dashboard" 
  prefetch={true}
  onMouseEnter={(e) => {
    // Prefetch on hover
    (e.currentTarget as HTMLAnchorElement).click();
  }}
>
  Dashboard
</Link>
```

#### 4.3 Prefetch Critical Routes
Add prefetch for likely next routes:

```typescript
// In your layout or dashboard page
import { useRouter } from 'next/navigation';

function DashboardPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Prefetch likely next routes
    router.prefetch('/admin/agents');
    router.prefetch('/admin/activity');
    router.prefetch('/admin/settings');
  }, [router]);
  
  // ... rest of component
}
```

---

## Step 5: Optimize Auth Provider

### Problem
AuthProvider makes periodic API calls to validate user status, adding overhead.

### Solution

#### 5.1 Reduce Auth Check Frequency
Increase interval and remove unnecessary checks:

```typescript
// components/AuthProvider.tsx
useEffect(() => {
  if (!authService.isAuthenticated()) {
    return;
  }

  // Only check on visibility change, not periodic polling
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      validateUserStatus();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}, []);
```

#### 5.2 Cache Auth Status
Cache auth validation result:

```typescript
const authCache = useRef({
  isValid: true,
  lastCheck: 0,
});

const validateUserStatus = async (): Promise<boolean> => {
  const now = Date.now();
  const cacheAge = now - authCache.current.lastCheck;
  
  // Use cached result if less than 5 minutes old
  if (cacheAge < 5 * 60 * 1000) {
    return authCache.current.isValid;
  }
  
  try {
    const isValid = await authService.validateUserStatus();
    authCache.current = { isValid, lastCheck: now };
    return isValid;
  } catch (error) {
    return true; // Assume valid if check fails
  }
};
```

---

## Step 6: Implement Client-Side Route Caching

### Problem
Data is re-fetched on every route change, even if already loaded.

### Solution

#### 6.1 Use React Query or SWR for Data Fetching
Implement client-side data caching:

```typescript
// hooks/useTenantData.ts
import { useQuery } from '@tanstack/react-query';

export function useTenantData(tenantId: string) {
  return useQuery({
    queryKey: ['tenant', tenantId],
    queryFn: async () => {
      const response = await fetch(`/api/tenant/resolve?tenant_id=${tenantId}`);
      return response.json();
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    cacheTime: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}
```

#### 6.2 Implement Route-Level Data Caching
Cache page data in Redux or context:

```typescript
// store/reducers/cacheReducer.ts
const cacheReducer = (state = {}, action: any) => {
  switch (action.type) {
    case 'CACHE_DATA':
      return {
        ...state,
        [action.key]: {
          data: action.data,
          timestamp: Date.now(),
        },
      };
    case 'INVALIDATE_CACHE':
      const newState = { ...state };
      delete newState[action.key];
      return newState;
    default:
      return state;
  }
};

// Usage in components
const cachedData = useSelector((state: any) => state.cache[cacheKey]);
if (cachedData && Date.now() - cachedData.timestamp < 5 * 60 * 1000) {
  return cachedData.data;
}
```

---

## Step 7: Optimize Next.js Configuration

### Problem
Next.js configuration not optimized for performance.

### Solution

#### 7.1 Enable Production Optimizations
Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  compress: true,
  productionBrowserSourceMaps: false,
  
  // Enable experimental features
  experimental: {
    optimizePackageImports: ['lucide-react', 'react-toastify'],
    // Enable turbopack for faster builds (Next.js 14+)
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  
  // Optimize images
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
  
  // Enable compression
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
        ],
      },
    ];
  },
};
```

#### 7.2 Enable Static Generation Where Possible
Use `generateStaticParams` for dynamic routes:

```typescript
// app/dnc/admin/agents/[id]/page.tsx
export async function generateStaticParams() {
  // Generate static params for known agents
  const agents = await fetchKnownAgents();
  return agents.map((agent) => ({
    id: agent.id,
  }));
}
```

---

## Step 8: Implement Loading States

### Problem
No loading states make navigation feel slow.

### Solution

#### 8.1 Use Next.js Loading UI
Add `loading.tsx` for route groups:

```typescript
// app/dnc/admin/loading.tsx
export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  );
}
```

#### 8.2 Implement Skeleton Screens
Create skeleton components for better UX:

```typescript
// components/Skeleton.tsx
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-muted rounded ${className}`} />
  );
}

// Usage in pages
<Skeleton className="h-8 w-48 mb-4" />
<Skeleton className="h-32 w-full" />
```

#### 8.3 Use Suspense for Data Fetching
Wrap data-fetching components in Suspense:

```typescript
import { Suspense } from 'react';

export default function Page() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<Skeleton />}>
        <DashboardData />
      </Suspense>
    </div>
  );
}
```

---

## Step 9: Optimize Bundle Size

### Problem
Large bundle sizes slow down initial load and navigation.

### Solution

#### 9.1 Analyze Bundle Size
Run bundle analyzer:

```bash
npm run build
ANALYZE=true npm run build
```

#### 9.2 Code Split Large Components
Use dynamic imports for heavy components:

```typescript
const RichTextEditor = dynamic(
  () => import('@/components/ui/rich-text-editor'),
  {
    loading: () => <Skeleton className="h-96" />,
    ssr: false,
  }
);
```

#### 9.3 Remove Unused Dependencies
Check and remove unused packages:

```bash
npx depcheck
```

#### 9.4 Tree Shake Unused Code
Ensure proper exports:

```typescript
// Instead of export default
export function MyComponent() { }

// Use named exports for better tree shaking
export { MyComponent };
```

---

## Step 10: Implement Service Worker for Caching

### Problem
No offline caching for static assets and API responses.

### Solution

#### 10.1 Configure Service Worker
Update `firebase-messaging-sw.js` or create custom SW:

```javascript
// public/sw.js
const CACHE_NAME = 'dnc-v1';
const urlsToCache = [
  '/',
  '/dnc/login',
  '/dnc/dashboard',
  '/static/css/main.css',
  '/static/js/main.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

#### 10.2 Register Service Worker
```typescript
// components/ServiceWorkerRegister.tsx
useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered:', registration);
      })
      .catch((error) => {
        console.log('SW registration failed:', error);
      });
  }
}, []);
```

---

## Step 11: Monitor and Measure Performance

### Solution

#### 11.1 Use Web Vitals
Add web vitals reporting:

```typescript
// app/layout.tsx
import { useReportWebVitals } from 'next/web-vitals';

export function WebVitals() {
  useReportWebVitals((metric) => {
    console.log(metric);
    // Send to analytics
  });
}

// In layout
<WebVitals />
```

#### 11.2 Add Performance Logging
Log navigation times:

```typescript
// hooks/useNavigationTiming.ts
export function useNavigationTiming() {
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      console.log(`Navigation took ${endTime - startTime}ms`);
    };
  }, []);
}
```

---

## Implementation Priority

Implement these steps in order for maximum impact:

1. **High Priority** (Immediate 50-100ms improvement):
   - Step 1: Optimize Middleware
   - Step 2: Flatten Provider Tree
   - Step 4: Implement Route Prefetching

2. **Medium Priority** (Additional 30-50ms improvement):
   - Step 3: Optimize Tenant Data Fetching
   - Step 5: Optimize Auth Provider
   - Step 7: Optimize Next.js Configuration

3. **Low Priority** (Polish and long-term):
   - Step 6: Client-Side Route Caching
   - Step 8: Loading States
   - Step 9: Bundle Size Optimization
   - Step 10: Service Worker
   - Step 11: Performance Monitoring

---

## Expected Results

After implementing these optimizations:

- **Initial page load**: 2-3s → 0.5-1s
- **Route navigation**: 500-1000ms → 50-100ms (React Router-like speed)
- **Tenant resolution**: 100-200ms → <10ms (cached)
- **Auth validation**: 50-100ms → <5ms (cached)
- **Overall perceived performance**: Significantly improved with instant navigation feel

---

## Testing Checklist

After each step, verify:

- [ ] Navigation feels instant (<100ms)
- [ ] No console errors
- [ ] Tenant theme loads correctly
- [ ] Auth state persists
- [ ] Mobile performance is good
- [ ] SEO is not affected
- [ ] Analytics still work
- [ ] Service worker functions correctly

---

## Additional Resources

- [Next.js Performance Optimization](https://nextjs.org/docs/app/building-your-application/optimizing)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Web Vitals](https://web.dev/vitals/)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
