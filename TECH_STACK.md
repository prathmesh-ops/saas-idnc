# DNC SaaS Project - Tech Stack

## Frontend Framework
- **Next.js 14+** with App Router
- **React 18+** with TypeScript
- **TailwindCSS** for styling
- **React-Redux** (classic, NOT redux-toolkit)

## Backend Framework (Suggested)
- **Node.js** with **Express.js** or **Fastify**
- **TypeScript** for type safety
- **Prisma ORM** for database management
- **PostgreSQL** as primary database
- **Redis** for caching and session storage

## Database & Storage
- **PostgreSQL** - Primary relational database
- **Redis** - Caching, sessions, rate limiting
- **AWS S3** or **CloudFront** - File storage & CDN
- **MongoDB** (optional) - Analytics/logs storage

## Authentication & Security
- **JWT tokens** with refresh token rotation
- **bcrypt** for password hashing
- **Helmet.js** for security headers
- **Rate limiting** with express-rate-limit
- **CORS** configuration
- **Input validation** with Joi or Zod

## State Management
- **Redux** with manual reducers, `createStore`, `combineReducers`
- **React hooks** (`useState`, `useEffect`, `useRef`, etc.)
- Local state for UI, Redux for app state

## API & Communication
- **RESTful APIs** with OpenAPI/Swagger documentation
- **GraphQL** (optional) for complex queries
- **WebSocket** for real-time features
- **Server-Sent Events** for live updates

## DevOps & Infrastructure
- **Docker** for containerization
- **AWS** or **Vercel** for hosting
- **GitHub Actions** for CI/CD
- **Nginx** as reverse proxy
- **PM2** for process management

## Monitoring & Logging
- **Winston** for logging
- **Morgan** for HTTP request logging
- **Sentry** for error tracking
- **New Relic** or **DataDog** for APM
- **ELK Stack** for log aggregation

## Testing
- **Jest** for unit testing
- **Supertest** for API testing
- **Playwright** for E2E testing
- **ESLint** and **Prettier** for code quality
- **Husky** for git hooks

## Multi-Tenant Architecture
- Dynamic tenant resolution via middleware
- CSS variables for theming
- Tenant-aware components and API calls
- Multi-domain support

## UI Components
- Custom UI components (Button, Input, etc.)
- **Lucide React** icons
- **React Toastify** for notifications
- Custom loading states and spinners

## API & Data
- **Axios** for HTTP requests
- Service layer pattern for API calls
- Request/response interceptors
- Error handling and retry logic

## Routing & Navigation
- Next.js App Router
- Protected routes with AuthProvider
- Role-based redirects
- Client-side navigation

## Development Tools
- **TypeScript** for type safety
- **ESLint** for code quality
- **Prettier** for code formatting
- **Hot reload** in development
- Component-based architecture

## Deployment
- **Vercel** for frontend hosting
- **AWS EC2** or **DigitalOcean** for backend
- **Docker containers** for consistency
- **Environment variables** for configuration
- **Static generation** where possible

## Suggested Backend Architecture

### Core Services
- **User Management Service** - Authentication, authorization, user profiles
- **Tenant Management Service** - Multi-tenant configuration, branding
- **DNC Registry Service** - Phone number registration and validation
- **Agent Management Service** - Agent CRUD operations, bulk import
- **Analytics Service** - Reporting, metrics, dashboard data
- **Notification Service** - Email, SMS, push notifications

### Database Schema (PostgreSQL)
```sql
-- Users table
users (id, email, password_hash, role_code, tenant_id, created_at, updated_at)

-- Tenants table  
tenants (id, name, domain, primary_color, secondary_color, logo_url, settings)

-- DNC entries
dnc_entries (id, phone_number, status, agent_id, tenant_id, created_at)

-- Agents table
agents (id, name, email, phone, status, tenant_id, created_at)

-- Audit logs
audit_logs (id, user_id, action, resource, tenant_id, created_at)
```

### API Endpoints Structure
```
/auth
  POST /login
  POST /logout
  POST /refresh
  POST /forgot-password
  POST /reset-password

/organizations
  GET /dashboard/admin
  GET /agents
  POST /agents/bulk-import
  PUT /agents/:id
  DELETE /agents/:id

/dnc
  GET /entries
  POST /entries
  PUT /entries/:id
  GET /statistics

/tenants
  GET /resolve
  GET /:id/settings
  PUT /:id/settings
```

## Key Features Implemented

### Authentication System
- JWT tokens with refresh rotation
- Protected routes with automatic redirects
- Session timeout detection and handling
- Role-based access control (admin, agent, organization_admin)

### Multi-Tenant Support
- Dynamic theme switching via CSS variables
- Tenant-aware API calls with tenant_id scoping
- Brand customization per tenant
- Multi-domain resolution via middleware

### User Experience
- Responsive design for all screen sizes
- Loading states and transitions
- Toast notifications for feedback
- Form validation with auto-focus
- Real-time updates and notifications

### Performance Optimizations
- Component lazy loading with dynamic imports
- Route-based code splitting
- Efficient state management with Redux
- Optimistic UI updates
- Database query optimization with Prisma

### Security Features
- Input validation and sanitization
- SQL injection prevention with Prisma
- XSS protection with content security policy
- Rate limiting for API endpoints
- CORS configuration for cross-origin requests
