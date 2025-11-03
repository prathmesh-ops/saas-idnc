# DNC Shield Pro - Architecture Diagrams

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CUSTOM DOMAINS                            │
│                                                                  │
│  acme.com          techstart.com         westusa-idnc.com       │
│  (Tenant 1)        (Tenant 2)            (Default Tenant)       │
└────────────┬───────────────┬──────────────────┬─────────────────┘
             │               │                  │
             └───────────────┴──────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS MIDDLEWARE                            │
│                    (middleware.ts)                               │
│                                                                  │
│  1. Extract hostname from request                               │
│  2. Map domain → tenant_id                                      │
│  3. Set tenant_id cookie                                        │
│  4. Forward request                                             │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    TENANT PROVIDER                               │
│                (app/tenant/TenantContext.tsx)                    │
│                                                                  │
│  1. Read tenant_id from cookie                                  │
│  2. Fetch tenant data from API                                  │
│  3. Apply theme CSS variables                                   │
│  4. Provide tenant context to app                               │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                             │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Dashboard  │  │    Verify    │  │  Add Entry   │          │
│  │              │  │    Phone     │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  All pages use tenant context for branding and data             │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API LAYER                                     │
│                  (app/api/dnc/*)                                 │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Entries    │  │    Verify    │  │  Compliance  │          │
│  │     API      │  │     API      │  │     API      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  All APIs validate tenant_id and filter data                    │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                                │
│                   (PostgreSQL/Supabase)                          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Tenants    │  │ DNC Entries  │  │   Agents     │          │
│  │              │  │              │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  Row-Level Security ensures tenant isolation                    │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER REQUEST                                  │
│                                                                  │
│  User visits: https://acme.com/dnc/dashboard                    │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1: MIDDLEWARE                                             │
│                                                                  │
│  • Extract hostname: "acme.com"                                 │
│  • Lookup tenant_id: "tenant_1"                                 │
│  • Set cookie: tenant_id=tenant_1                               │
│  • Continue to page                                             │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: TENANT CONTEXT                                         │
│                                                                  │
│  • Read cookie: tenant_id=tenant_1                              │
│  • API call: GET /api/tenant/resolve?tenant_id=tenant_1         │
│  • Receive tenant data:                                         │
│    - name: "Acme Corporation"                                   │
│    - theme: { primary: "#ef4444", ... }                         │
│    - dnc_config: { ... }                                        │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: THEME APPLICATION                                      │
│                                                                  │
│  • Convert colors: HEX → HSL                                    │
│  • Set CSS variables on :root:                                  │
│    --primary: 0 84% 60%                                         │
│    --secondary: 25 95% 53%                                      │
│  • UI automatically updates                                     │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 4: PAGE RENDER                                            │
│                                                                  │
│  • Dashboard page renders                                       │
│  • Uses tenant context for branding                             │
│  • Shows "Acme Corporation - DNC Registry"                      │
│  • Applies red theme colors                                     │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 5: DATA FETCHING                                          │
│                                                                  │
│  • Component calls: GET /api/dnc/entries                        │
│  • API reads cookie: tenant_id=tenant_1                         │
│  • Filters data: WHERE tenant_id = 'tenant_1'                   │
│  • Returns only Acme's data                                     │
└────────────┬────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 6: DISPLAY                                                │
│                                                                  │
│  • Dashboard shows Acme-specific data                           │
│  • Red theme applied throughout                                 │
│  • Acme logo displayed                                          │
│  • Complete tenant isolation                                    │
└─────────────────────────────────────────────────────────────────┘
```

## Data Isolation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    TENANT ISOLATION                              │
└─────────────────────────────────────────────────────────────────┘

Tenant 1 (Acme)                    Tenant 2 (TechStart)
     │                                    │
     ▼                                    ▼
┌──────────┐                         ┌──────────┐
│ Domain:  │                         │ Domain:  │
│ acme.com │                         │techstart │
└────┬─────┘                         └────┬─────┘
     │                                    │
     ▼                                    ▼
┌──────────┐                         ┌──────────┐
│tenant_id:│                         │tenant_id:│
│ tenant_1 │                         │ tenant_2 │
└────┬─────┘                         └────┬─────┘
     │                                    │
     ▼                                    ▼
┌──────────────────┐              ┌──────────────────┐
│ DNC Entries:     │              │ DNC Entries:     │
│ - Entry 1 (Acme) │              │ - Entry 1 (Tech) │
│ - Entry 2 (Acme) │              │ - Entry 2 (Tech) │
│ - Entry 3 (Acme) │              │ - Entry 3 (Tech) │
└──────────────────┘              └──────────────────┘
     │                                    │
     ▼                                    ▼
┌──────────────────┐              ┌──────────────────┐
│ Agents:          │              │ Agents:          │
│ - Agent A (Acme) │              │ - Agent X (Tech) │
│ - Agent B (Acme) │              │ - Agent Y (Tech) │
└──────────────────┘              └──────────────────┘

     ❌ NO CROSS-TENANT ACCESS ❌
```

## Theme Application Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    THEME SYSTEM                                  │
└─────────────────────────────────────────────────────────────────┘

1. TENANT DATA
   ┌──────────────────────────────────────┐
   │ theme: {                             │
   │   primary: "#ef4444",    (Red)       │
   │   secondary: "#f97316",  (Orange)    │
   │   accent: "#fbbf24"      (Yellow)    │
   │ }                                    │
   └──────────────┬───────────────────────┘
                  │
                  ▼
2. COLOR CONVERSION (hexToHSL)
   ┌──────────────────────────────────────┐
   │ primary: "#ef4444"                   │
   │    ↓                                 │
   │ HSL: "0 84% 60%"                     │
   └──────────────┬───────────────────────┘
                  │
                  ▼
3. CSS VARIABLE INJECTION
   ┌──────────────────────────────────────┐
   │ :root {                              │
   │   --primary: 0 84% 60%;              │
   │   --secondary: 25 95% 53%;           │
   │   --accent: 45 93% 58%;              │
   │ }                                    │
   └──────────────┬───────────────────────┘
                  │
                  ▼
4. TAILWIND CLASSES
   ┌──────────────────────────────────────┐
   │ <button className="bg-primary">     │
   │    ↓                                 │
   │ background: hsl(var(--primary))      │
   │    ↓                                 │
   │ background: hsl(0 84% 60%)           │
   │    ↓                                 │
   │ background: #ef4444 ✅               │
   └──────────────────────────────────────┘
```

## API Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    API REQUEST SECURITY                          │
└─────────────────────────────────────────────────────────────────┘

Client Request
     │
     ▼
┌──────────────────────────────────────┐
│ POST /api/dnc/entries                │
│ Cookie: tenant_id=tenant_1           │
│ Body: { phone_number: "555..." }     │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│ STEP 1: Read Cookie                  │
│                                      │
│ const tenantId = cookies()           │
│   .get("tenant_id")?.value;          │
│                                      │
│ Result: "tenant_1"                   │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│ STEP 2: Validate Tenant              │
│                                      │
│ if (!tenantId) {                     │
│   return 401 Unauthorized            │
│ }                                    │
│                                      │
│ ✅ tenant_id exists                  │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│ STEP 3: Create Entry                 │
│                                      │
│ const entry = {                      │
│   id: "entry_123",                   │
│   tenant_id: "tenant_1", ✅          │
│   phone_number: "555...",            │
│   ...                                │
│ }                                    │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│ STEP 4: Store in Database            │
│                                      │
│ DNC_ENTRIES["tenant_1"].push(entry)  │
│                                      │
│ ✅ Data isolated to tenant_1         │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│ STEP 5: Return Response              │
│                                      │
│ {                                    │
│   message: "Success",                │
│   entry: { ... }                     │
│ }                                    │
└──────────────────────────────────────┘
```

## Database Schema Relationships

```
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE SCHEMA                               │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│     TENANTS      │
│                  │
│ • id (PK)        │
│ • name           │
│ • slug           │
│ • custom_domain  │
│ • theme          │
│ • settings       │
└────────┬─────────┘
         │
         │ 1:N
         │
    ┌────┴────┬────────┬────────────┐
    │         │        │            │
    ▼         ▼        ▼            ▼
┌────────┐ ┌────────┐ ┌──────────┐ ┌──────────┐
│ USERS  │ │  DNC   │ │COMPLIANCE│ │ AGENTS   │
│        │ │ENTRIES │ │ RECORDS  │ │          │
│        │ │        │ │          │ │          │
│tenant_id│ │tenant_id│ │tenant_id │ │tenant_id │
│  (FK)  │ │  (FK)  │ │   (FK)   │ │   (FK)   │
└────────┘ └────────┘ └──────────┘ └──────────┘

All child tables have:
• tenant_id foreign key
• Index on tenant_id
• RLS policies for isolation
```

## Component Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                    COMPONENT TREE                                │
└─────────────────────────────────────────────────────────────────┘

RootLayout
  │
  ├─ ReduxProvider
  │   │
  │   └─ TenantProvider ← Fetches tenant data
  │       │
  │       └─ ThemeProvider
  │           │
  │           └─ Page Components
  │               │
  │               ├─ /dnc/dashboard
  │               │   ├─ StatCard
  │               │   ├─ ActionCard
  │               │   └─ AdminLink
  │               │
  │               ├─ /dnc/verify
  │               │   ├─ VerificationForm
  │               │   └─ ResultDisplay
  │               │
  │               └─ /dnc/add-entry
  │                   └─ EntryForm

All components have access to:
• useTenant() hook → tenant data
• useSelector() hook → Redux state
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRODUCTION DEPLOYMENT                         │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│   DNS RECORDS    │
│                  │
│ acme.com         │ ──┐
│ techstart.com    │ ──┤
│ westusa-idnc.com │ ──┤
└──────────────────┘   │
                       │ CNAME
                       ▼
              ┌─────────────────┐
              │  VERCEL/NETLIFY │
              │                 │
              │  Next.js App    │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   MIDDLEWARE    │
              │  Domain → ID    │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   SUPABASE DB   │
              │                 │
              │  • Tenants      │
              │  • DNC Entries  │
              │  • Agents       │
              └─────────────────┘
```

## Legend

```
┌─────────────────────────────────────────────────────────────────┐
│                         SYMBOLS                                  │
└─────────────────────────────────────────────────────────────────┘

│  Vertical flow
▼  Direction of flow
─  Horizontal connection
┌─┐ Box/Container
✅  Success/Correct
❌  Error/Incorrect
(PK) Primary Key
(FK) Foreign Key
1:N  One-to-Many relationship
```

---

**These diagrams illustrate the complete architecture of the DNC Shield Pro multi-tenant system.**
