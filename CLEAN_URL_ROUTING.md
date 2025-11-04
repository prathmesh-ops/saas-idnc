# Clean URL Routing for DNC Tenant Domains

## Overview

DNC tenant domains now use **completely clean URLs** without the `/dnc` prefix visible in the browser address bar.

## URL Mapping

### DNC Tenant Domain (e.g., vinuu.onpointsoft.com)

| User Visits (Browser URL) | Server Serves (Internal) | Description |
|---------------------------|--------------------------|-------------|
| `https://vinuu.onpointsoft.com/` | `/dnc` | Homepage |
| `https://vinuu.onpointsoft.com/dashboard` | `/dnc/dashboard` | Dashboard |
| `https://vinuu.onpointsoft.com/login` | `/dnc/login` | Login page |
| `https://vinuu.onpointsoft.com/verify` | `/dnc/verify` | Verification |
| `https://vinuu.onpointsoft.com/my-entries` | `/dnc/my-entries` | User entries |
| `https://vinuu.onpointsoft.com/add-entry` | `/dnc/add-entry` | Add entry |
| `https://vinuu.onpointsoft.com/admin` | `/dnc/admin` | Admin panel |
| `https://vinuu.onpointsoft.com/agent` | `/dnc/agent` | Agent portal |

### Key Features

✅ **Clean URLs** - No `/dnc` prefix visible to users  
✅ **SEO Friendly** - Search engines index clean URLs  
✅ **Professional** - Looks like dedicated domain  
✅ **Transparent** - Users don't see internal routing  
✅ **Flexible** - Works with any subdomain  

## How It Works

### URL Rewriting

The middleware uses `NextResponse.rewrite()` to internally map clean URLs to the actual file structure:

```typescript
// User visits: https://vinuu.onpointsoft.com/dashboard
// Middleware rewrites to: /dnc/dashboard
// Browser shows: https://vinuu.onpointsoft.com/dashboard

if (isDNCRoute) {
  const rewritePath = `/dnc${url.pathname}`;
  url.pathname = rewritePath;
  return NextResponse.rewrite(url);
}
```

### Supported Routes

The middleware automatically rewrites these routes:

```typescript
const dncRoutes = [
  "/dashboard",    // -> /dnc/dashboard
  "/login",        // -> /dnc/login
  "/verify",       // -> /dnc/verify
  "/my-entries",   // -> /dnc/my-entries
  "/add-entry",    // -> /dnc/add-entry
  "/admin",        // -> /dnc/admin
  "/agent"         // -> /dnc/agent
];
```

### Route Matching

The middleware checks if the path matches any DNC route:

```typescript
const isDNCRoute = dncRoutes.some(route => 
  url.pathname === route || url.pathname.startsWith(route + "/")
);
```

This supports:
- Exact matches: `/dashboard`
- Nested routes: `/dashboard/settings`
- Dynamic routes: `/verify/[id]`

## Examples

### Example 1: Homepage
```
User types: https://vinuu.onpointsoft.com/
Browser shows: https://vinuu.onpointsoft.com/
Server serves: /dnc page
Tenant ID: dnc_vinuu
```

### Example 2: Dashboard
```
User types: https://vinuu.onpointsoft.com/dashboard
Browser shows: https://vinuu.onpointsoft.com/dashboard
Server serves: /dnc/dashboard page
Tenant ID: dnc_vinuu
```

### Example 3: Login
```
User types: https://vinuu.onpointsoft.com/login
Browser shows: https://vinuu.onpointsoft.com/login
Server serves: /dnc/login page
Tenant ID: dnc_vinuu
```

### Example 4: Nested Route
```
User types: https://vinuu.onpointsoft.com/dashboard/settings
Browser shows: https://vinuu.onpointsoft.com/dashboard/settings
Server serves: /dnc/dashboard/settings page
Tenant ID: dnc_vinuu
```

## Direct /dnc Access

If someone directly accesses `/dnc/*` routes, they still work:

```
User types: https://vinuu.onpointsoft.com/dnc/dashboard
Browser shows: https://vinuu.onpointsoft.com/dnc/dashboard
Server serves: /dnc/dashboard page
Tenant ID: dnc_vinuu
```

This ensures backward compatibility and direct access for testing.

## Super Admin Domain

Super admin domain (idnc.onpointsoft.com) is **not affected** by these changes:

```
https://idnc.onpointsoft.com/ -> Landing page
https://idnc.onpointsoft.com/admin/dashboard -> Admin dashboard
https://idnc.onpointsoft.com/dnc/* -> Redirects to /admin/dashboard
```

## Local Development

### Testing Clean URLs

```bash
# Test DNC routes with clean URLs
http://localhost:8000/dashboard
http://localhost:8000/login
http://localhost:8000/verify

# These internally serve:
/dnc/dashboard
/dnc/login
/dnc/verify
```

### Testing Direct Access

```bash
# Direct /dnc access still works
http://localhost:8000/dnc/dashboard
http://localhost:8000/dnc/login
```

## Navigation Links

### Update Your Links

When building navigation for DNC tenant domains, use clean URLs:

**Before:**
```tsx
<Link href="/dnc/dashboard">Dashboard</Link>
<Link href="/dnc/login">Login</Link>
```

**After:**
```tsx
<Link href="/dashboard">Dashboard</Link>
<Link href="/login">Login</Link>
```

### Conditional Links

If you need to support both domains:

```tsx
const isDNCDomain = /* check domain */;

<Link href={isDNCDomain ? "/dashboard" : "/admin/dashboard"}>
  Dashboard
</Link>
```

## API Routes

API routes are **not affected** by URL rewriting:

```
/api/auth/login -> Works normally
/api/organizations -> Works normally
```

The middleware excludes API routes from rewriting.

## Static Assets

Static assets are **not affected**:

```
/favicon.ico -> Works normally
/dnc-favicon.ico -> Works normally
/_next/static/* -> Works normally
/_next/image/* -> Works normally
```

## Adding New Routes

To add a new DNC route with clean URLs:

1. **Create the route file:**
   ```
   app/dnc/new-route/page.tsx
   ```

2. **Add to middleware:**
   ```typescript
   const dncRoutes = [
     "/dashboard",
     "/login",
     "/new-route",  // Add here
     // ...
   ];
   ```

3. **Access with clean URL:**
   ```
   https://vinuu.onpointsoft.com/new-route
   ```

## Troubleshooting

### Issue: Route not working
**Solution**: Ensure the route is added to the `dncRoutes` array in middleware.ts

### Issue: 404 error
**Solution**: Check that the actual file exists at `app/dnc/[route]/page.tsx`

### Issue: Redirect loop
**Solution**: Ensure you're not redirecting from a DNC route to itself

### Issue: Links showing /dnc
**Solution**: Update your `<Link>` components to use clean URLs

## Testing Checklist

### DNC Tenant Domain
- [ ] Root URL (`/`) shows DNC homepage
- [ ] `/dashboard` shows dashboard (no /dnc in URL)
- [ ] `/login` shows login page (no /dnc in URL)
- [ ] `/verify` shows verification page
- [ ] `/my-entries` shows entries page
- [ ] `/add-entry` shows add entry page
- [ ] `/admin` shows admin panel
- [ ] `/agent` shows agent portal
- [ ] Direct `/dnc/*` access still works
- [ ] Tenant ID cookie is set correctly

### Super Admin Domain
- [ ] Root URL (`/`) shows landing page
- [ ] `/admin/dashboard` shows admin dashboard
- [ ] `/dnc/*` routes redirect to admin
- [ ] Tenant ID is `super_admin`

## Performance

URL rewriting is **extremely fast**:
- No external redirects
- No additional HTTP requests
- Server-side only
- Zero impact on page load time

## SEO Benefits

Clean URLs provide better SEO:
- ✅ More readable URLs
- ✅ Better keyword targeting
- ✅ Improved click-through rates
- ✅ Professional appearance
- ✅ Easier to share

## Security

URL rewriting maintains security:
- ✅ Tenant isolation via cookies
- ✅ Route protection (admin routes blocked)
- ✅ Domain-based access control
- ✅ No information leakage

## Browser Compatibility

Works on all modern browsers:
- ✅ Chrome/Edge
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers

## Summary

| Feature | Status |
|---------|--------|
| Clean URLs | ✅ Implemented |
| URL Rewriting | ✅ Active |
| Backward Compatibility | ✅ Maintained |
| SEO Optimization | ✅ Improved |
| Performance | ✅ Optimal |
| Security | ✅ Maintained |

---

**Last Updated**: November 2024  
**Status**: ✅ Production Ready  
**Impact**: All DNC tenant domains now use clean URLs
