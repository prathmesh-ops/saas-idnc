# Domain-Based Routing Configuration

This document explains the domain-based routing setup for the SaaS IDNC platform.

## Overview

The application supports two separate domains with different routing and branding:

1. **Super Admin Domain**: `https://idnc.onpointsoft.com/`
2. **DNC Tenant Domain**: `https://vinuu.onpointsoft.com/`

## Domain Configuration

### 1. Super Admin Domain (idnc.onpointsoft.com)

**Purpose**: Super admin panel for managing organizations, roles, and platform settings

**Routes**:
- `/admin/dashboard` - Main dashboard
- `/admin/organizations` - Organization management
- `/admin/roles` - Role management
- `/admin/activity` - Activity logs
- `/login` - Admin login

**Branding**:
- Title: "SaaS IDNC - Multi-Tenant Platform"
- Favicon: `/favicon.ico`
- Logo: `/logo.png`
- Theme Color: Default

**Behavior**:
- Root URL (`/`) shows landing page (no redirect)
- Any `/dnc/*` routes redirect to `/admin/dashboard`
- Sets cookie: `tenant_id=super_admin`
- Works on localhost, localhost:8000, 127.0.0.1

### 2. DNC Tenant Domain (*.onpointsoft.com)

**Purpose**: DNC (Do Not Call) management for specific tenant

**Supported Domains**: Any subdomain except `idnc` (e.g., vinuu.onpointsoft.com, tenant1.onpointsoft.com, etc.)

**Routes**:
- `/dnc` - DNC homepage
- `/dnc/login` - DNC login
- `/dnc/dashboard` - DNC dashboard
- `/dnc/verify` - Number verification
- `/dnc/my-entries` - User entries
- `/dnc/add-entry` - Add new entry
- `/dnc/admin` - DNC admin panel
- `/dnc/agent` - Agent portal

**Branding**:
- Title: "DNC Shield - Do Not Call Management"
- Favicon: `/dnc-favicon.ico`
- Logo: `/dnc-logo.png`
- Theme Color: #FF5722 (Orange/Red)

**Behavior**:
- Root URL (`/`) rewrites to `/dnc` (URL stays clean without /dnc)
- Any `/admin/*` routes rewrite to `/dnc`
- Sets cookie: `tenant_id=dnc_{subdomain}` (e.g., `dnc_vinuu`, `dnc_tenant1`)
- Automatically detects any subdomain except `idnc`
- **Important**: Uses URL rewriting, not redirects, so browser shows clean URL

## Implementation Details

### Middleware (`middleware.ts`)

The middleware handles domain detection and routing:

```typescript
// Check if it's the super admin domain
const isSuperAdminDomain = domain === "idnc.onpointsoft.com" || 
                           domain === "localhost" || 
                           domain === "127.0.0.1";

// Check if it's a DNC tenant domain (any subdomain except idnc)
const isDNCTenantDomain = domain.endsWith(".onpointsoft.com") && 
                          !domain.startsWith("idnc.");

// Super Admin Domain
if (isSuperAdminDomain) {
  // Allow root path "/" to work normally (landing page)
  
  // Block DNC routes
  if (url.pathname.startsWith("/dnc")) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }
  
  // Set super admin tenant
  response.cookies.set("tenant_id", "super_admin", {...});
}

// DNC Tenant Domain (any subdomain except idnc)
if (isDNCTenantDomain) {
  const subdomain = domain.split(".")[0];
  
  // Rewrite root path to /dnc without changing the URL
  if (url.pathname === "/") {
    url.pathname = "/dnc";
    const response = NextResponse.rewrite(url);
    response.cookies.set("tenant_id", `dnc_${subdomain}`, {...});
    return response;
  }
  
  // Block admin routes on DNC domain
  if (url.pathname.startsWith("/admin")) {
    url.pathname = "/dnc";
    return NextResponse.rewrite(url);
  }
  
  // For other routes, set cookie
  response.cookies.set("tenant_id", `dnc_${subdomain}`, {...});
}
```

### Layouts

#### Main Layout (`app/layout.tsx`)
Used for Super Admin routes:
- Meta title: "SaaS IDNC - Multi-Tenant Platform"
- Favicon: `/favicon.ico`
- Logo: `/logo.png`

#### DNC Layout (`app/dnc/layout.tsx`)
Used for DNC routes:
- Meta title: "DNC Shield - Do Not Call Management"
- Favicon: `/dnc-favicon.ico`
- Logo: `/dnc-logo.png`
- Custom Open Graph tags
- Custom Twitter Card tags
- SEO keywords for DNC

## Meta Tags Comparison

### Super Admin Meta Tags
```html
<title>SaaS IDNC - Multi-Tenant Platform</title>
<meta name="description" content="Built with Next.js, TypeScript, Tailwind CSS, and Redux" />
<link rel="icon" href="/favicon.ico" />
<meta property="og:image" content="/logo.png" />
```

### DNC Meta Tags
```html
<title>DNC Shield - Do Not Call Management</title>
<meta name="description" content="Comprehensive DNC (Do Not Call) management and compliance solution" />
<link rel="icon" href="/dnc-favicon.ico" />
<meta property="og:image" content="/dnc-logo.png" />
<meta name="keywords" content="DNC, Do Not Call, TCPA Compliance, Call Compliance" />
<meta name="theme-color" content="#FF5722" />
```

## Cookie Management

### tenant_id Cookie

The middleware sets a `tenant_id` cookie based on the domain:

**Super Admin**:
```javascript
{
  name: "tenant_id",
  value: "super_admin",
  httpOnly: false,
  secure: true (in production),
  sameSite: "lax",
  maxAge: 86400 // 24 hours
}
```

**DNC Tenant**:
```javascript
{
  name: "tenant_id",
  value: "dnc_tenant",
  httpOnly: false,
  secure: true (in production),
  sameSite: "lax",
  maxAge: 86400 // 24 hours
}
```

## Local Development

### Testing Super Admin
```bash
# Access via localhost (defaults to super admin)
http://localhost:3000/

# Automatically redirects to:
http://localhost:3000/admin/dashboard
```

### Testing DNC Tenant
```bash
# Access DNC routes directly
http://localhost:3000/dnc

# Or modify hosts file to test domain routing
# Add to C:\Windows\System32\drivers\etc\hosts:
127.0.0.1 vinuu.onpointsoft.com
```

## Production Deployment

### DNS Configuration

Point both domains to your server:

```
A Record: idnc.onpointsoft.com → Your Server IP
A Record: vinuu.onpointsoft.com → Your Server IP
```

### Environment Variables

No additional environment variables needed. The middleware automatically detects the domain from the request headers.

### SSL Certificates

Ensure SSL certificates are configured for both domains:
- `idnc.onpointsoft.com`
- `vinuu.onpointsoft.com`

## Routing Flow Diagrams

### Super Admin Flow
```
User visits: https://idnc.onpointsoft.com/
    ↓
Middleware detects domain
    ↓
Sets tenant_id = "super_admin"
    ↓
Redirects to /admin/dashboard
    ↓
Loads main layout with Super Admin branding
```

### DNC Tenant Flow
```
User visits: https://vinuu.onpointsoft.com/
    ↓
Middleware detects domain
    ↓
Sets tenant_id = "dnc_tenant"
    ↓
Redirects to /dnc
    ↓
Loads DNC layout with DNC Shield branding
```

## File Structure

```
saas-idnc/
├── middleware.ts                    # Domain routing logic
├── app/
│   ├── layout.tsx                   # Super Admin layout
│   ├── admin/                       # Super Admin routes
│   │   ├── dashboard/
│   │   ├── organizations/
│   │   └── roles/
│   └── dnc/                         # DNC Tenant routes
│       ├── layout.tsx               # DNC-specific layout
│       ├── page.tsx                 # DNC homepage
│       ├── login/
│       ├── dashboard/
│       ├── verify/
│       └── ...
└── public/
    ├── favicon.ico                  # Super Admin favicon
    ├── logo.png                     # Super Admin logo
    ├── dnc-favicon.ico              # DNC favicon
    └── dnc-logo.png                 # DNC logo
```

## Testing Checklist

### Super Admin Domain
- [ ] Root URL redirects to `/admin/dashboard`
- [ ] Admin routes are accessible
- [ ] DNC routes redirect to admin
- [ ] Correct favicon appears
- [ ] Correct meta tags in page source
- [ ] tenant_id cookie is set to "super_admin"

### DNC Tenant Domain
- [ ] Root URL redirects to `/dnc`
- [ ] DNC routes are accessible
- [ ] Admin routes redirect to DNC
- [ ] Correct DNC favicon appears
- [ ] Correct DNC meta tags in page source
- [ ] tenant_id cookie is set to "dnc_tenant"

## Troubleshooting

### Issue: Wrong favicon appears
**Solution**: Clear browser cache and hard refresh (Ctrl+F5)

### Issue: Redirects not working
**Solution**: Check middleware.ts configuration and domain detection logic

### Issue: Meta tags not updating
**Solution**: Ensure DNC layout.tsx is being used for /dnc routes

### Issue: Cookie not being set
**Solution**: Check middleware response and cookie settings

## Security Considerations

1. **Cookie Security**: Cookies are set with `secure: true` in production
2. **Domain Isolation**: Each domain has its own tenant_id
3. **Route Protection**: Middleware prevents cross-domain route access
4. **HTTPS**: Both domains should use HTTPS in production

## Future Enhancements

1. **Multi-Tenant Support**: Add more tenant domains dynamically
2. **Custom Branding**: Allow tenants to upload custom logos/favicons
3. **Subdomain Routing**: Support tenant1.idnc.onpointsoft.com
4. **API-Based Tenant Resolution**: Fetch tenant config from API
5. **Theme Customization**: Per-tenant color schemes

## Related Documentation

- [DNC Assets Setup](./DNC_ASSETS_SETUP.md)
- [Meta Tags Setup](./META_TAGS_SETUP.md)
- [Multi-Tenant Setup](./MULTI_TENANT_SETUP.md)

---

**Status**: ✅ Fully Configured
**Last Updated**: November 2024
**Domains**:
- Super Admin: https://idnc.onpointsoft.com/
- DNC Tenant: https://vinuu.onpointsoft.com/
