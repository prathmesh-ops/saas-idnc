# Quick Start Guide - DNC Shield Pro Multi-Tenant

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Step 1: Install Dependencies

```bash
cd saas-idnc
npm install
```

### Step 2: Configure Local Domains (Optional)

For testing multiple tenants locally, add to your hosts file:

**Windows**: `C:\Windows\System32\drivers\etc\hosts`
**Mac/Linux**: `/etc/hosts`

```
127.0.0.1 localhost
127.0.0.1 tenant1.localhost
127.0.0.1 tenant2.localhost
```

### Step 3: Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`

### Step 4: Access Different Tenants

Open your browser and navigate to:

- **Default Tenant (West USA IDNC)**
  - URL: `http://localhost:3000`
  - Theme: Blue (#1e40af)
  
- **Tenant 1 (Acme Corporation)**
  - URL: `http://tenant1.localhost:3000`
  - Theme: Red (#ef4444)
  
- **Tenant 2 (TechStart Inc)**
  - URL: `http://tenant2.localhost:3000`
  - Theme: Green (#10b981)

### Step 5: Navigate to DNC Dashboard

From any tenant, navigate to:
```
http://localhost:3000/dnc/dashboard
```

## 📋 Available Pages

### Public Pages
- `/` - Home page
- `/login` - Login page
- `/dnc/verify` - Public phone verification

### DNC Pages
- `/dnc/dashboard` - Main DNC dashboard
- `/dnc/add-entry` - Add phone to DNC registry
- `/dnc/verify` - Verify phone numbers
- `/dnc/my-entries` - View your DNC entries

### Admin Pages
- `/admin/dashboard` - Admin dashboard
- `/admin/organizations` - Manage organizations/tenants
- `/admin/roles` - Role management
- `/admin/activity` - Activity logs

## 🎨 How Multi-Tenancy Works

### 1. Domain Resolution
When you visit a URL, the middleware automatically:
- Extracts the domain from the request
- Maps it to a tenant ID
- Sets a `tenant_id` cookie

### 2. Theme Application
The TenantProvider:
- Reads the tenant_id cookie
- Fetches tenant configuration from `/api/tenant/resolve`
- Applies tenant-specific CSS variables
- Updates the UI with tenant branding

### 3. Data Isolation
All API routes:
- Validate the tenant_id from cookies
- Filter data by tenant_id
- Ensure complete data isolation

## 🔧 Configuration

### Adding a New Tenant

Edit `app/api/tenant/resolve/route.ts`:

```typescript
tenant_3: {
  tenant_id: "tenant_3",
  name: "Your Company",
  domain: "yourcompany.localhost",
  theme: {
    primary: "#your-color",
    secondary: "#your-color",
    accent: "#your-color",
    // ... other colors
  },
  metadata: {
    title: "Your Company - DNC Registry",
    description: "Your description",
  },
  dnc_config: {
    enable_national_dnc_check: true,
    enable_internal_dnc: true,
    auto_compliance_check: true,
    retention_days: 1460,
  }
}
```

Update `middleware.ts`:

```typescript
const tenantMap: Record<string, string> = {
  "localhost": "tenant_default",
  "tenant1.localhost": "tenant_1",
  "tenant2.localhost": "tenant_2",
  "yourcompany.localhost": "tenant_3", // Add this
};
```

### Customizing Theme Colors

Each tenant can have custom colors. Update the `theme` object:

```typescript
theme: {
  primary: "#1e40af",      // Main brand color
  secondary: "#4f46e5",    // Secondary actions
  accent: "#10b981",       // Highlights
  background: "#ffffff",   // Page background
  foreground: "#0f172a",   // Text color
  muted: "#f1f5f9",       // Muted backgrounds
  border: "#e2e8f0",      // Border color
}
```

## 📊 Testing the DNC Features

### 1. Verify a Phone Number

Navigate to `/dnc/verify` and enter:
```
Phone: (555) 123-4567
```

The system will check:
- National DNC Registry (mocked)
- Internal DNC List (tenant-specific)

### 2. Add a DNC Entry

Navigate to `/dnc/add-entry` and fill out:
```
Phone Number: (555) 987-6543
First Name: John
Last Name: Doe
Email: john@example.com
```

### 3. View Dashboard Stats

Navigate to `/dnc/dashboard` to see:
- Total DNC entries
- Active entries
- Total agents
- Compliance rate

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests in watch mode
npm test -- --watch
```

## 📦 Building for Production

```bash
# Create production build
npm run build

# Start production server
npm run start
```

## 🔍 Troubleshooting

### Issue: Tenant not resolving
**Solution**: 
1. Check browser DevTools → Application → Cookies
2. Verify `tenant_id` cookie is set
3. Clear cookies and refresh

### Issue: Theme colors not applying
**Solution**:
1. Open DevTools → Elements → `:root`
2. Check if CSS variables are set (e.g., `--primary`)
3. Verify tenant data includes `theme` object

### Issue: API returning 401 Unauthorized
**Solution**:
1. Check `tenant_id` cookie exists
2. Verify middleware is running
3. Check API route validates tenant_id

### Issue: Wrong tenant data showing
**Solution**:
1. Clear browser cookies
2. Verify middleware domain mapping
3. Check API routes filter by tenant_id

## 📚 Next Steps

1. **Connect to Database**: Replace mock data with actual database queries
2. **Add Authentication**: Implement user authentication with Supabase or Auth0
3. **Deploy**: Deploy to Vercel, Netlify, or your preferred platform
4. **Custom Domains**: Configure DNS for production tenant domains
5. **Add Features**: Implement additional DNC features as needed

## 🆘 Need Help?

- Check `DNC_IMPLEMENTATION.md` for detailed documentation
- Review `MULTI_TENANT_SETUP.md` for architecture details
- See `THEMING.md` for theme customization guide

## 🎯 Key Files to Know

```
saas-idnc/
├── middleware.ts                    # Tenant resolution
├── app/tenant/TenantContext.tsx     # Tenant provider
├── app/api/tenant/resolve/route.ts  # Tenant API
├── app/api/dnc/                     # DNC APIs
├── app/dnc/                         # DNC pages
└── store/                           # Redux store
```

---

**Happy coding! 🚀**
