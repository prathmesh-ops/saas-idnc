# Multi-Tenant SaaS Architecture Documentation

## Overview

This application implements a **Multi-Tenant SaaS architecture** with the following key features:

- **Multi-domain tenant resolution** via Next.js middleware
- **Dynamic theming** using CSS variables per tenant
- **Classic Redux** state management (no Redux Toolkit)
- **Tenant-scoped data isolation**
- **SEO optimization** per tenant
- **Unit testing** with Vitest

## Architecture Components

### 1. Tenant Resolution (`middleware.ts`)

The middleware intercepts all requests and resolves the tenant based on the `Host` header:

```typescript
// Detects tenant from domain
const hostname = request.headers.get("host");
const tenantId = await resolveTenantFromDomain(hostname);

// Sets tenant_id cookie for server components
response.cookies.set("tenant_id", tenantId);
```

**Flow:**
1. Request arrives → Middleware extracts domain
2. Domain mapped to `tenant_id` (via API or local mapping)
3. `tenant_id` stored in cookie
4. Request proceeds with tenant context

### 2. Tenant Context (`app/tenant/TenantContext.tsx`)

Client-side context that provides tenant data to all components:

```typescript
const { tenant, loading, error } = useTenant();
```

**Features:**
- Fetches tenant data from `/api/tenant/resolve`
- Applies dynamic theme CSS variables
- Provides tenant metadata (name, logo, colors)
- Handles loading and error states

**Theme Application:**
```typescript
// Tenant theme colors are applied as CSS variables
root.style.setProperty('--primary', hexToHSL(tenant.theme.primary));
```

### 3. Redux Store (Classic Pattern)

**Store Structure:**
```typescript
{
  tenant: {
    tenant_id: string | null,
    name: string | null,
    domain: string | null,
    loading: boolean,
    error: string | null,
    data: Record<string, any>
  },
  auth: {
    user: User | null,
    token: string | null,
    isAuthenticated: boolean,
    loading: boolean,
    error: string | null
  },
  settings: {
    settings: Settings,
    loading: boolean
  }
}
```

**Key Files:**
- `store/index.ts` - Store configuration with `createStore()` and `combineReducers()`
- `store/actions/` - Action creators (pure functions)
- `store/reducers/` - Pure reducers
- `store/ReduxProvider.tsx` - Client component wrapper

**Usage:**
```typescript
import { useSelector, useDispatch } from 'react-redux';
import { setTenantData } from '@/store/actions/tenantActions';

const dispatch = useDispatch();
const tenant = useSelector((state: RootState) => state.tenant);

dispatch(setTenantData({ tenant_id: 'tenant_1', name: 'Acme' }));
```

### 4. Tenant API Route (`app/api/tenant/resolve/route.ts`)

Resolves tenant data based on `domain` or `tenant_id`:

```typescript
GET /api/tenant/resolve?domain=acme.com
GET /api/tenant/resolve?tenant_id=tenant_1
```

**Response:**
```json
{
  "tenant_id": "tenant_1",
  "name": "Acme Corporation",
  "domain": "acme.com",
  "logo": "/logos/acme.svg",
  "theme": {
    "primary": "#ef4444",
    "secondary": "#f97316",
    "accent": "#fbbf24",
    "background": "#ffffff",
    "foreground": "#0f172a",
    "muted": "#fef2f2",
    "border": "#fee2e2"
  },
  "metadata": {
    "title": "Acme Corporation",
    "description": "Leading the way",
    "favicon": "/favicons/acme.ico"
  }
}
```

## Security & Data Isolation

### 1. Tenant-Scoped API Requests

**All API requests MUST include tenant_id:**

```typescript
// ✅ CORRECT
const response = await fetch(`/api/data?tenant_id=${tenant.tenant_id}`);

// ❌ WRONG - No tenant isolation
const response = await fetch('/api/data');
```

### 2. Server-Side Validation

```typescript
// API route example
export async function GET(request: NextRequest) {
  const tenantId = request.cookies.get('tenant_id')?.value;
  
  if (!tenantId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Verify data belongs to tenant
  const data = await db.query('SELECT * FROM data WHERE tenant_id = ?', [tenantId]);
  
  return NextResponse.json(data);
}
```

### 3. Client-Side Validation

```typescript
// Component example
function DataDisplay() {
  const { tenant } = useTenant();
  const data = useSelector((state: RootState) => state.data);
  
  // Verify data belongs to current tenant
  if (data.tenant_id !== tenant?.tenant_id) {
    return <Error message="Data mismatch" />;
  }
  
  return <div>{data.content}</div>;
}
```

### 4. CSS Sanitization

```typescript
// Sanitize user-provided CSS before applying
function sanitizeCSS(css: string): string {
  // Remove dangerous properties
  const dangerous = ['expression', 'behavior', 'javascript:', 'vbscript:'];
  let safe = css;
  
  dangerous.forEach(term => {
    safe = safe.replace(new RegExp(term, 'gi'), '');
  });
  
  return safe;
}
```

## Theming System

### Dynamic CSS Variables

All components use Tailwind classes mapped to CSS variables:

```tsx
// ✅ CORRECT - Uses theme tokens
<Button className="bg-primary text-primary-foreground">
  Click Me
</Button>

// ❌ WRONG - Hardcoded colors
<Button className="bg-blue-500 text-white">
  Don't do this
</Button>
```

### Theme Application Flow

1. Tenant data fetched in `TenantProvider`
2. Theme colors converted from HEX to HSL
3. CSS variables updated on `:root`
4. Tailwind classes automatically reflect new colors

### Adding Custom Theme Properties

```typescript
// 1. Add to tenant theme object
interface TenantTheme {
  primary: string;
  secondary: string;
  accent: string;
  custom: string; // New property
}

// 2. Update applyTheme function
function applyTheme(theme: TenantTheme) {
  root.style.setProperty('--custom', hexToHSL(theme.custom));
}

// 3. Map to Tailwind in tailwind.config.ts
colors: {
  custom: "hsl(var(--custom))"
}

// 4. Use in components
<div className="bg-custom">Custom themed</div>
```

## Redux State Management Rules

### ❌ DON'T Store in Redux:
- Tenant UI theme (use TenantContext)
- Ephemeral UI state (modals, dropdowns)
- Form input values (use local state)

### ✅ DO Store in Redux:
- Tenant business data (tenant_id, name, domain)
- User authentication state
- Application settings
- Cached API responses
- Multi-step form data

### Action Creator Pattern

```typescript
// actions/dataActions.ts
export const DATA_ACTIONS = {
  FETCH_DATA_SUCCESS: 'FETCH_DATA_SUCCESS',
  FETCH_DATA_ERROR: 'FETCH_DATA_ERROR',
} as const;

export function fetchDataSuccess(data: any) {
  return {
    type: DATA_ACTIONS.FETCH_DATA_SUCCESS,
    payload: data,
  };
}
```

### Reducer Pattern

```typescript
// reducers/dataReducer.ts
export function dataReducer(state = initialState, action: DataActionTypes) {
  switch (action.type) {
    case DATA_ACTIONS.FETCH_DATA_SUCCESS:
      return {
        ...state,
        data: action.payload,
        loading: false,
      };
    default:
      return state;
  }
}
```

## Testing

### Running Tests

```bash
npm test              # Run tests in watch mode
npm run test:ui       # Run tests with UI
```

### Test Structure

```
tests/
├── setup.ts                          # Test setup
└── store/
    └── reducers/
        ├── tenantReducer.test.ts     # Tenant reducer tests
        └── authReducer.test.ts       # Auth reducer tests
```

### Writing Tests

```typescript
import { describe, it, expect } from 'vitest';
import { tenantReducer } from '@/store/reducers/tenantReducer';
import { setTenantData } from '@/store/actions/tenantActions';

describe('tenantReducer', () => {
  it('should handle SET_TENANT_DATA', () => {
    const action = setTenantData({
      tenant_id: 'tenant_1',
      name: 'Acme',
      domain: 'acme.com',
    });
    
    const state = tenantReducer(undefined, action);
    
    expect(state.tenant_id).toBe('tenant_1');
    expect(state.name).toBe('Acme');
  });
});
```

### Testing Components with Tenant Context

```typescript
import { render } from '@testing-library/react';
import { TenantProvider } from '@/app/tenant/TenantContext';

const mockTenant = {
  tenant_id: 'tenant_1',
  name: 'Test Tenant',
  // ... other properties
};

// Mock fetch for tenant data
global.fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(mockTenant),
  })
);

render(
  <TenantProvider>
    <YourComponent />
  </TenantProvider>
);
```

## SEO Best Practices

### Dynamic Metadata

```typescript
// app/page.tsx
import { Metadata } from 'next';
import { cookies } from 'next/headers';

export async function generateMetadata(): Promise<Metadata> {
  const tenantId = cookies().get('tenant_id')?.value;
  const tenant = await fetchTenantData(tenantId);
  
  return {
    title: tenant.metadata.title,
    description: tenant.metadata.description,
    icons: {
      icon: tenant.metadata.favicon,
    },
    openGraph: {
      title: tenant.metadata.title,
      description: tenant.metadata.description,
      images: [tenant.metadata.ogImage],
    },
  };
}
```

### Per-Tenant Sitemap

```typescript
// app/sitemap.ts
export default async function sitemap() {
  const tenantId = cookies().get('tenant_id')?.value;
  const tenant = await fetchTenantData(tenantId);
  
  return [
    {
      url: `https://${tenant.domain}`,
      lastModified: new Date(),
    },
    // ... more URLs
  ];
}
```

## Performance Optimization

### 1. Server Components

Use Server Components by default for better performance:

```typescript
// app/dashboard/page.tsx (Server Component)
export default async function DashboardPage() {
  const tenantId = cookies().get('tenant_id')?.value;
  const data = await fetchData(tenantId);
  
  return <Dashboard data={data} />;
}
```

### 2. Dynamic Imports

```typescript
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Spinner />,
});
```

### 3. Tenant Data Caching

```typescript
// Cache tenant data with short TTL
export async function GET(request: NextRequest) {
  return NextResponse.json(tenant, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
```

### 4. Memoization

```typescript
import { useMemo, useCallback } from 'react';

function Component() {
  const { tenant } = useTenant();
  
  const expensiveValue = useMemo(() => {
    return computeExpensiveValue(tenant);
  }, [tenant]);
  
  const handleClick = useCallback(() => {
    doSomething(tenant);
  }, [tenant]);
  
  return <div onClick={handleClick}>{expensiveValue}</div>;
}
```

## LLM Integration Guidelines

### Tenant-Aware Prompts

```typescript
async function generateContent(prompt: string) {
  const { tenant } = useTenant();
  
  const response = await fetch('/api/llm/generate', {
    method: 'POST',
    body: JSON.stringify({
      prompt,
      context: {
        tenant_id: tenant.tenant_id,
        tenant_name: tenant.name,
        industry: tenant.industry, // Business context
        // ❌ DO NOT include: API keys, passwords, internal configs
      },
    }),
  });
  
  return response.json();
}
```

### Preventing Data Leakage

```typescript
// ✅ CORRECT - Tenant-scoped LLM context
const context = {
  tenant_id: 'tenant_1',
  user_query: 'Generate report',
  tenant_data: await fetchTenantData('tenant_1'),
};

// ❌ WRONG - Mixing tenant data
const context = {
  all_tenants_data: await fetchAllTenantsData(), // NEVER DO THIS
};
```

## Development Workflow

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

### 3. Test Multi-Tenant Locally

Add entries to your hosts file:

```
127.0.0.1 tenant1.localhost
127.0.0.1 tenant2.localhost
```

Access:
- `http://localhost:3000` → Default tenant
- `http://tenant1.localhost:3000` → Tenant 1
- `http://tenant2.localhost:3000` → Tenant 2

### 4. Run Tests

```bash
npm test
```

## Production Deployment

### Environment Variables

```env
# .env.production
API_URL=https://api.yourplatform.com
NODE_ENV=production
```

### Build

```bash
npm run build
npm run start
```

### DNS Configuration

Point all tenant domains to your application:

```
acme.com → your-app.vercel.app
techstart.com → your-app.vercel.app
```

## Troubleshooting

### Tenant Not Resolving

1. Check middleware is running: `console.log` in `middleware.ts`
2. Verify cookie is set: Check browser DevTools → Application → Cookies
3. Check API route: Visit `/api/tenant/resolve?tenant_id=tenant_1`

### Theme Not Applying

1. Verify tenant data includes `theme` object
2. Check CSS variables in DevTools: Inspect `:root` element
3. Ensure Tailwind classes use theme tokens (not hardcoded colors)

### Redux State Not Updating

1. Check action is dispatched: Use Redux DevTools
2. Verify reducer handles action type
3. Ensure reducer returns new state object (immutability)

## Resources

- [Next.js Middleware Docs](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Redux Core Docs](https://redux.js.org/)
- [Vitest Docs](https://vitest.dev/)
- [Multi-Tenancy Patterns](https://docs.microsoft.com/en-us/azure/architecture/patterns/multi-tenancy)
