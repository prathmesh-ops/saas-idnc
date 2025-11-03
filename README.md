# DNC Shield Pro - Multi-Tenant SaaS Platform

A comprehensive **Do Not Call (DNC) Registry Management System** built with Next.js 14, featuring full multi-tenant support with custom domain branding.

## 🌟 Features

### Multi-Tenant Architecture
- ✅ **Custom Domain Support** - Each tenant gets their own branded domain
- ✅ **Dynamic Theming** - Automatic theme application per tenant
- ✅ **Complete Data Isolation** - Tenant-scoped data with RLS
- ✅ **Subdomain & Custom Domains** - Support for both subdomain and custom domains

### DNC Management
- ✅ **Phone Verification** - Check numbers against DNC registries
- ✅ **Internal DNC Lists** - Tenant-specific DNC management
- ✅ **Compliance Tracking** - TCPA compliance monitoring
- ✅ **Agent Management** - Manage agents and their compliance
- ✅ **Activity Logging** - Complete audit trail
- ✅ **Analytics Dashboard** - Real-time stats and insights

### Technical Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Redux (Classic Pattern)
- **Testing**: Vitest + React Testing Library
- **Icons**: Lucide React

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
http://localhost:3000
```

See [QUICK_START.md](./QUICK_START.md) for detailed setup instructions.

## 📖 Documentation

- **[QUICK_START.md](./QUICK_START.md)** - Get started in 5 minutes
- **[DNC_IMPLEMENTATION.md](./DNC_IMPLEMENTATION.md)** - Complete implementation guide
- **[MULTI_TENANT_SETUP.md](./MULTI_TENANT_SETUP.md)** - Multi-tenant architecture
- **[THEMING.md](./THEMING.md)** - Theme customization guide
- **[ORGANIZATION_SYSTEM.md](./ORGANIZATION_SYSTEM.md)** - Organization management
- **[ADMIN_PANEL.md](./ADMIN_PANEL.md)** - Admin panel documentation

## 🏗️ Architecture

```
Custom Domain → Middleware → Tenant Resolution → Theme Application → DNC App
```

### Key Components

1. **Middleware** (`middleware.ts`) - Resolves tenant from domain
2. **Tenant Context** (`app/tenant/TenantContext.tsx`) - Provides tenant data
3. **API Routes** (`app/api/dnc/*`) - Tenant-scoped APIs
4. **DNC Pages** (`app/dnc/*`) - User interface

## 🎨 Multi-Tenant Demo

Access different tenants locally:

- `http://localhost:3000` - West USA IDNC (Blue theme)
- `http://tenant1.localhost:3000` - Acme Corporation (Red theme)
- `http://tenant2.localhost:3000` - TechStart Inc (Green theme)

## 📊 Available Routes

### Public Routes
- `/` - Landing page
- `/login` - Authentication
- `/dnc/verify` - Public phone verification

### DNC Routes
- `/dnc/dashboard` - Main dashboard
- `/dnc/add-entry` - Add to DNC registry
- `/dnc/verify` - Verify phone numbers
- `/dnc/my-entries` - View entries

### Admin Routes
- `/admin/dashboard` - Admin overview
- `/admin/organizations` - Tenant management
- `/admin/roles` - Role management
- `/admin/activity` - Activity logs

## 🔧 Configuration

### Adding a New Tenant

1. Update `app/api/tenant/resolve/route.ts`
2. Update `middleware.ts` domain mapping
3. Configure DNS (production)

See [DNC_IMPLEMENTATION.md](./DNC_IMPLEMENTATION.md) for details.

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run specific test
npm test -- tenant-resolution
```

## 🚢 Deployment

### Vercel (Recommended)

```bash
# Build
npm run build

# Deploy
vercel deploy
```

### Environment Variables

```env
DATABASE_URL=postgresql://...
NEXT_PUBLIC_API_URL=https://api.yourapp.com
NODE_ENV=production
```

## 📦 Project Structure

```
saas-idnc/
├── app/
│   ├── api/              # API routes
│   │   ├── tenant/       # Tenant resolution
│   │   └── dnc/          # DNC APIs
│   ├── dnc/              # DNC pages
│   ├── admin/            # Admin pages
│   └── tenant/           # Tenant context
├── components/           # Shared components
├── store/                # Redux store
├── middleware.ts         # Tenant middleware
└── tests/                # Test files
```

## 🔒 Security

- ✅ Tenant isolation via RLS
- ✅ Input validation on all APIs
- ✅ CSRF protection
- ✅ Secure cookie handling
- ✅ SQL injection prevention

## 🤝 Contributing

This is a proprietary project. For questions or support, contact the development team.

## 📄 License

Proprietary - All rights reserved

## 🆘 Support

- Documentation: See `/docs` folder
- Issues: Contact development team
- Email: support@example.com

---

**Built with ❤️ using Next.js, TypeScript, and Tailwind CSS**