# DNC Shield Pro - Multi-Tenant Implementation Guide

## Overview

This document describes the complete implementation of the **DNC Shield Pro** system integrated into a multi-tenant Next.js SaaS application. Each tenant gets their own branded DNC (Do Not Call) registry with custom domain support.

## Architecture

### Multi-Tenant Structure

```
┌─────────────────────────────────────────────────────────┐
│                    Custom Domains                        │
│  acme.com  │  techstart.com  │  westusa-idnc.com        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Next.js Middleware (middleware.ts)          │
│         Resolves Tenant from Domain → Sets Cookie       │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  Tenant Context Provider                 │
│        Fetches Tenant Data + Applies Theme              │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              DNC Application (Tenant-Scoped)            │
│  Dashboard │ Verify │ Add Entry │ Admin Panel           │
└─────────────────────────────────────────────────────────┘
```

## Key Features

### 1. **Custom Domain Support**
- Each tenant can have their own custom domain (e.g., `acme.com`, `techstart.com`)
- Automatic tenant resolution via middleware
- Branded UI with tenant-specific colors, logos, and metadata

### 2. **Tenant Isolation**
- Complete data isolation between tenants
- All API requests include `tenant_id` validation
- Row-level security in database queries

### 3. **Dynamic Theming**
- CSS variables applied per tenant
- Automatic color scheme application
- Consistent branding across all pages

### 4. **DNC Functionality**
- Phone number verification against DNC registries
- Internal DNC list management
- Compliance tracking and reporting
- Agent management
- TCPA compliance tools

## File Structure

```
saas-idnc/
├── app/
│   ├── api/
│   │   ├── tenant/
│   │   │   └── resolve/
│   │   │       └── route.ts          # Tenant resolution API
│   │   └── dnc/
│   │       ├── entries/
│   │       │   └── route.ts          # DNC entries CRUD
│   │       ├── verify/
│   │       │   └── route.ts          # Phone verification
│   │       ├── compliance/
│   │       │   └── route.ts          # Compliance records
│   │       └── agents/
│   │           └── route.ts          # Agent management
│   ├── dnc/
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Main DNC dashboard
│   │   ├── verify/
│   │   │   └── page.tsx              # Phone verification page
│   │   ├── add-entry/
│   │   │   └── page.tsx              # Add DNC entry page
│   │   └── my-entries/
│   │       └── page.tsx              # User's DNC entries
│   ├── tenant/
│   │   └── TenantContext.tsx         # Tenant context provider
│   └── layout.tsx                     # Root layout with providers
├── middleware.ts                      # Domain-based tenant resolution
├── store/                             # Redux store (classic pattern)
└── components/                        # Shared components
```

## Implementation Details

### 1. Tenant Resolution Flow

#### Step 1: Middleware (middleware.ts)
```typescript
// Intercepts all requests
const hostname = request.headers.get("host");
const tenantId = await resolveTenantFromDomain(hostname);

// Sets tenant_id cookie
response.cookies.set("tenant_id", tenantId);
```

#### Step 2: Tenant Context (app/tenant/TenantContext.tsx)
```typescript
// Reads tenant_id from cookie
const tenantId = document.cookie.find(row => row.startsWith("tenant_id="));

// Fetches tenant data from API
const response = await fetch(`/api/tenant/resolve?tenant_id=${tenantId}`);

// Applies theme CSS variables
applyTheme(tenant.theme);
```

#### Step 3: API Routes (app/api/dnc/*/route.ts)
```typescript
// Validates tenant context
const tenantId = cookies().get("tenant_id")?.value;

// Filters data by tenant
const entries = DNC_ENTRIES[tenantId];
```

### 2. Tenant Configuration

Each tenant has the following configuration:

```typescript
{
  tenant_id: "tenant_1",
  name: "Acme Corporation",
  domain: "acme.com",
  logo: "/logos/acme.svg",
  
  // Theme colors (applied as CSS variables)
  theme: {
    primary: "#ef4444",
    secondary: "#f97316",
    accent: "#fbbf24",
    background: "#ffffff",
    foreground: "#0f172a",
    muted: "#fef2f2",
    border: "#fee2e2"
  },
  
  // SEO metadata
  metadata: {
    title: "Acme Corporation - DNC Registry",
    description: "Acme Corporation Internal DNC Management",
    favicon: "/favicons/acme.ico"
  },
  
  // DNC-specific configuration
  dnc_config: {
    enable_national_dnc_check: true,
    enable_internal_dnc: true,
    auto_compliance_check: true,
    retention_days: 1825  // 5 years
  }
}
```

### 3. Database Schema

For production, implement these tables in your database (Supabase, PostgreSQL, etc.):

#### Tenants Table
```sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  slug VARCHAR(100) UNIQUE,
  custom_domain VARCHAR(255) UNIQUE,
  subdomain VARCHAR(100) UNIQUE,
  logo_url TEXT,
  primary_color VARCHAR(7),
  secondary_color VARCHAR(7),
  accent_color VARCHAR(7),
  settings JSONB,
  status VARCHAR(20),
  created_at TIMESTAMP
);
```

#### DNC Entries Table
```sql
CREATE TABLE dnc_entries (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  user_id UUID,
  phone_number VARCHAR(20),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(2),
  zip VARCHAR(10),
  status VARCHAR(20),
  created_at TIMESTAMP
);

CREATE INDEX idx_dnc_entries_tenant_id ON dnc_entries(tenant_id);
CREATE INDEX idx_dnc_entries_phone ON dnc_entries(phone_number);
```

#### Agents Table
```sql
CREATE TABLE agents (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  agent_id VARCHAR(100),
  name VARCHAR(255),
  email VARCHAR(255),
  role VARCHAR(50),
  status VARCHAR(20),
  compliance_accepted BOOLEAN,
  last_login TIMESTAMP,
  created_at TIMESTAMP
);

CREATE INDEX idx_agents_tenant_id ON agents(tenant_id);
```

#### Compliance Records Table
```sql
CREATE TABLE compliance_records (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  title VARCHAR(255),
  type VARCHAR(50),
  version VARCHAR(20),
  description TEXT,
  key_points JSONB,
  reference_url TEXT,
  effective_date DATE,
  status VARCHAR(20),
  created_at TIMESTAMP
);

CREATE INDEX idx_compliance_tenant_id ON compliance_records(tenant_id);
```

## API Endpoints

### Tenant Resolution
```
GET /api/tenant/resolve?tenant_id=tenant_1
GET /api/tenant/resolve?domain=acme.com
```

### DNC Entries
```
GET    /api/dnc/entries?user_id=user_1&status=active
POST   /api/dnc/entries
DELETE /api/dnc/entries?id=entry_1
```

### Phone Verification
```
POST /api/dnc/verify
Body: { phone_number: "5551234567" }
```

### Compliance Records
```
GET  /api/dnc/compliance?status=Active&type=TCPA
POST /api/dnc/compliance
```

### Agents
```
GET  /api/dnc/agents?status=active
POST /api/dnc/agents
```

## Pages & Routes

### Public Pages
- `/` - Landing page
- `/login` - Authentication
- `/dnc/verify` - Public phone verification

### Agent Pages
- `/dnc/dashboard` - Main dashboard with stats
- `/dnc/add-entry` - Add phone to DNC
- `/dnc/my-entries` - View personal entries

### Admin Pages
- `/dnc/admin/agents` - Manage agents
- `/dnc/admin/compliance` - Compliance management
- `/dnc/admin/reports` - Analytics and reports
- `/dnc/admin/settings` - Tenant settings

## Security Considerations

### 1. Tenant Isolation
```typescript
// ✅ CORRECT - Always validate tenant_id
const tenantId = cookies().get("tenant_id")?.value;
if (!tenantId) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

// Verify data belongs to tenant
if (entry.tenant_id !== tenantId) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

### 2. Input Validation
```typescript
// Validate phone numbers
const normalizedPhone = phone_number.replace(/\D/g, "");
if (normalizedPhone.length !== 10 && normalizedPhone.length !== 11) {
  return NextResponse.json({ error: "Invalid phone" }, { status: 400 });
}
```

### 3. Row-Level Security
```sql
-- Enable RLS on all tenant tables
ALTER TABLE dnc_entries ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their tenant's data
CREATE POLICY "tenant_isolation" ON dnc_entries
  FOR SELECT
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
```

## Local Development

### 1. Setup Hosts File

Add to `/etc/hosts` (Mac/Linux) or `C:\Windows\System32\drivers\etc\hosts` (Windows):

```
127.0.0.1 localhost
127.0.0.1 tenant1.localhost
127.0.0.1 tenant2.localhost
```

### 2. Run Development Server

```bash
npm install
npm run dev
```

### 3. Access Tenants

- `http://localhost:3000` → Default tenant (West USA IDNC)
- `http://tenant1.localhost:3000` → Acme Corporation
- `http://tenant2.localhost:3000` → TechStart Inc

## Production Deployment

### 1. DNS Configuration

Point all tenant domains to your application:

```
acme.com           → CNAME → your-app.vercel.app
techstart.com      → CNAME → your-app.vercel.app
westusa-idnc.com   → CNAME → your-app.vercel.app
```

### 2. Environment Variables

```env
# .env.production
DATABASE_URL=postgresql://...
NEXT_PUBLIC_API_URL=https://api.yourapp.com
NODE_ENV=production
```

### 3. Database Migration

Run the tenant schema migrations:

```bash
# Apply migrations
psql $DATABASE_URL < migrations/create_tenants.sql
```

### 4. Seed Tenant Data

```sql
INSERT INTO tenants (name, slug, custom_domain, primary_color, secondary_color)
VALUES 
  ('Acme Corporation', 'acme', 'acme.com', '#ef4444', '#f97316'),
  ('TechStart Inc', 'techstart', 'techstart.com', '#10b981', '#14b8a6');
```

## Testing

### Unit Tests
```bash
npm test
```

### Test Tenant Resolution
```typescript
// tests/tenant-resolution.test.ts
import { describe, it, expect } from 'vitest';

describe('Tenant Resolution', () => {
  it('should resolve tenant from domain', async () => {
    const response = await fetch('/api/tenant/resolve?domain=acme.com');
    const data = await response.json();
    expect(data.tenant_id).toBe('tenant_1');
  });
});
```

### Test DNC API
```typescript
describe('DNC Entries API', () => {
  it('should create DNC entry with tenant isolation', async () => {
    const response = await fetch('/api/dnc/entries', {
      method: 'POST',
      body: JSON.stringify({
        user_id: 'user_1',
        phone_number: '5551234567'
      })
    });
    const data = await response.json();
    expect(data.entry.tenant_id).toBe('tenant_1');
  });
});
```

## Customization

### Adding New Tenant

1. Add tenant to database or mock data:
```typescript
tenant_3: {
  tenant_id: "tenant_3",
  name: "New Company",
  domain: "newcompany.com",
  theme: { /* colors */ },
  dnc_config: { /* settings */ }
}
```

2. Update middleware domain mapping:
```typescript
const tenantMap = {
  "newcompany.com": "tenant_3"
};
```

### Custom Theme Colors

Update tenant theme in database:
```typescript
theme: {
  primary: "#your-color",
  secondary: "#your-color",
  accent: "#your-color"
}
```

Colors are automatically applied as CSS variables.

## Troubleshooting

### Tenant Not Resolving
1. Check middleware is running
2. Verify cookie is set in browser DevTools
3. Check API route `/api/tenant/resolve`

### Theme Not Applying
1. Verify tenant data includes `theme` object
2. Check CSS variables in DevTools (`:root` element)
3. Ensure components use theme tokens (e.g., `bg-primary`)

### Data Showing from Wrong Tenant
1. Verify `tenant_id` cookie is correct
2. Check API routes validate tenant_id
3. Ensure database queries filter by tenant_id

## Support & Resources

- **Next.js Middleware**: https://nextjs.org/docs/app/building-your-application/routing/middleware
- **Multi-Tenancy Patterns**: https://docs.microsoft.com/en-us/azure/architecture/patterns/multi-tenancy
- **TCPA Compliance**: https://www.fcc.gov/tcpa
- **DNC Registry**: https://www.donotcall.gov/

## License

Proprietary - All rights reserved

---

**Last Updated**: November 3, 2024
**Version**: 1.0.0
