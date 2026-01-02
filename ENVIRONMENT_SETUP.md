# Environment Configuration Setup

This project uses environment variables to configure API endpoints and other settings.

## Environment Variables

### API Configuration

- `NEXT_PUBLIC_API_BASE_URL` - The base URL for all API calls
  - Production: `https://api-idnc.onpointsoft.com`
  - Development: `http://localhost:3000` (if running local backend)

### Firebase Configuration

- `NEXT_PUBLIC_FIREBASE_API_KEY` - Firebase API key
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` - Firebase auth domain
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID` - Firebase project ID
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` - Firebase storage bucket
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` - Firebase messaging sender ID
- `NEXT_PUBLIC_FIREBASE_APP_ID` - Firebase app ID
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` - Firebase measurement ID
- `NEXT_PUBLIC_FIREBASE_VAPID_KEY` - Firebase VAPID key for web push notifications

## Setup Instructions

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit the `.env` file with your configuration:
   ```env
   # API Configuration
   NEXT_PUBLIC_API_BASE_URL=https://api-idnc.onpointsoft.com
   
   # For local development, uncomment the line below:
   # NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
   ```

3. Restart your development server after making changes to environment variables.

## Usage in Code

The environment variables are accessed through the configuration utility:

### Basic Usage

```typescript
import { getApiBaseUrl, getApiEndpoint } from '@/lib/config';

// Get base URL
const baseUrl = getApiBaseUrl();

// Get full endpoint
const endpoint = getApiEndpoint('/api/v1/users');
```

### Recommended: Using Centralized API Endpoints

For better maintainability, use the predefined API endpoints:

```typescript
import { API_ENDPOINTS } from '@/lib/config';

// Auth endpoints
const loginUrl = API_ENDPOINTS.AUTH.LOGIN;
const registerUrl = API_ENDPOINTS.AUTH.REGISTER;
const refreshUrl = API_ENDPOINTS.AUTH.REFRESH;

// Compliance endpoints
const orderingUrl = API_ENDPOINTS.COMPLIANCE.ORDERING;
const versionsUrl = API_ENDPOINTS.COMPLIANCE.VERSIONS(complianceId);

// Organization endpoints
const domainsUrl = API_ENDPOINTS.ORGANIZATION.WHITELIST_DOMAINS(orgId);
```

### Adding New Endpoints

When adding new API endpoints, define them in `lib/config.ts` under the `API_ENDPOINTS` object:

```typescript
export const API_ENDPOINTS = {
  // ... existing endpoints
  
  // New category
  NEW_CATEGORY: {
    ENDPOINT_NAME: '/api/v1/new-endpoint',
    PARAMETRIC_ENDPOINT: (param: string) => `/api/v1/new-endpoint/${param}`,
  },
} as const;
```

### Development Safety Features

The configuration includes development-time validation that will:
- Warn in the console when hardcoded URLs are detected
- Suggest using the centralized configuration instead
- Help prevent future hardcoding issues

## Environment Files

- `.env.example` - Template file (checked into git)
- `.env` - Actual environment file (not checked into git)
- `.env.local` - Local overrides (not checked into git)

Note: Files ending in `.local` are ignored by git and should be used for local development overrides.
