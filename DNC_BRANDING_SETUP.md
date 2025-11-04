# DNC Dynamic Branding Implementation - FULLY DYNAMIC

## Overview
This document describes the **fully dynamic** implementation of organization branding for DNC pages based on custom domains. All branding elements (colors, logos, images, favicon, meta tags) are fetched from the API and applied dynamically at runtime.

## API Endpoint
```
GET /api/v1/public/organizations/info?customDomain={domain}
```

### Response Structure
```json
{
  "success": true,
  "message": "Organization info retrieved successfully",
  "data": {
    "organizationName": "vinuu",
    "subdomain": "vinuu",
    "customDomain": "vinuu.com",
    "logoUrl": "https://example.com/logo.png",
    "primaryColor": "#3B82F6",
    "secondaryColor": "#10B981",
    "faviconUrl": "https://example.com/favicon.ico",
    "tagline": "Your organization tagline",
    "description": "Your organization description"
  }
}
```

## Implementation Details

### 1. Organization Service (`services/organizationService.ts`)
- Added `getOrganizationByDomain()` method to fetch branding info
- Added `OrganizationBrandingInfo` interface for type safety

### 2. Branding Context (`app/dnc/BrandingContext.tsx`)
- React Context provider for organization branding
- Automatically fetches branding on mount based on domain
- Extracts domain from `window.location.hostname`
- Applies branding dynamically:
  - Sets CSS variables for colors
  - Updates favicon
  - Updates document title
  - Provides branding data to all child components

### 3. DNC Layout (`app/dnc/layout.tsx`)
- Wraps all DNC pages with `BrandingProvider`
- Ensures branding is available throughout the DNC app

### 4. DNC Landing Page (`app/dnc/page.tsx`)
- Uses `useBranding()` hook to access branding data
- Displays:
  - Dynamic logo in navbar
  - Organization name
  - Tagline as hero heading
  - Description as hero subtext
- Shows loading state while fetching branding

### 5. DNC Login Page (`app/dnc/login/page.tsx`)
- Uses `useBranding()` hook
- Displays:
  - Dynamic logo
  - Organization name
  - Tagline
- Shows loading state while fetching branding

### 6. Global CSS (`app/globals.css`)
- Added CSS variables:
  - `--primary-color`: Organization primary color
  - `--secondary-color`: Organization secondary color
- Can be used throughout the app with `var(--primary-color)`

## Domain Detection Logic

### Subdomain Detection
- For `vinuu.onpointsoft.com` → extracts `vinuu`
- For `tenant1.onpointsoft.com` → extracts `tenant1`

### Custom Domain
- For `vinuu.com` → uses `vinuu.com` directly

### Localhost
- Defaults to `vinuu` for local testing
- Can be changed in `BrandingContext.tsx`

## Usage Example

### In any DNC component:
```tsx
import { useBranding } from "../BrandingContext";

function MyComponent() {
  const { branding, loading, error } = useBranding();
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      <h1>{branding?.organizationName}</h1>
      <p>{branding?.tagline}</p>
      <img src={branding?.logoUrl} alt="Logo" />
    </div>
  );
}
```

### Using CSS Variables:
```css
.my-button {
  background-color: var(--primary-color);
  border-color: var(--secondary-color);
}
```

## Applied Branding Elements (ALL DYNAMIC)

### 🎨 **Colors & Theme**
- ✅ **Primary Color** - Applied to:
  - All CTA buttons (Get a demo, Sign In, LOGIN)
  - Input field focus borders
  - Links (Forgot password, Register Now)
  - Welcome heading
  - CSS variable `--primary-color`
  - Theme color meta tag
  
- ✅ **Secondary Color** - Applied to:
  - Login page gradient background
  - CSS variable `--secondary-color`

### 🖼️ **Images & Logos**
- ✅ **Logo** (from `logoUrl`) - Displayed in:
  - Navbar (landing page)
  - Login page left side
  - Login page right side (form area)
  
- ✅ **Favicon** (from `faviconUrl`) - Applied to:
  - Browser tab icon
  - Shortcut icon
  - Apple touch icon

### 📝 **Text Content**
- ✅ **Organization Name** (from `organizationName`)
  - Navbar brand
  - Login page title
  - Document title
  - Meta tags
  
- ✅ **Tagline** (from `tagline`)
  - Hero section heading
  - Login page subtitle
  - Document title
  - Meta description
  
- ✅ **Description** (from `description`)
  - Hero section subtext
  - Meta description tag

### 🔍 **SEO & Meta Tags** (ALL DYNAMIC)
- ✅ **Document Title** - `{organizationName} - {tagline}`
- ✅ **Meta Description** - From `description`
- ✅ **Theme Color** - From `primaryColor`
- ✅ **Open Graph Tags**:
  - `og:title` - Organization name + tagline
  - `og:description` - Description
  - `og:image` - Logo URL
  - `og:site_name` - Organization name
  - `og:type` - website
- ✅ **Twitter Card Tags**:
  - `twitter:card` - summary_large_image
  - `twitter:title` - Organization name + tagline
  - `twitter:description` - Description
  - `twitter:image` - Logo URL

### 🎯 **Landing Page Elements**
- ✅ Navbar logo and organization name
- ✅ Hero tagline (main heading)
- ✅ Hero description (subtext)
- ✅ Primary color on "Get a demo" button
- ✅ Primary color on "Sign In" button

### 🔐 **Login Page Elements**
- ✅ Background gradient (primary + secondary colors)
- ✅ Left side logo and organization name
- ✅ Left side tagline
- ✅ Right side logo
- ✅ Welcome heading (primary color)
- ✅ Email input focus border (primary color)
- ✅ Password input focus border (primary color)
- ✅ "Forgot password" link (primary color)
- ✅ LOGIN button (primary color)
- ✅ "Register Now" link (primary color)

## SEO & Meta Tags
The branding data can be used to dynamically generate:
- Page titles
- Meta descriptions
- Open Graph tags
- Twitter Card tags
- Favicons

## Testing

### Local Testing
1. Set default domain in `BrandingContext.tsx` (currently set to `vinuu`)
2. Run the app: `npm run dev`
3. Visit `http://localhost:3000/dnc`

### Production Testing
1. Deploy to subdomain: `vinuu.onpointsoft.com`
2. API will automatically fetch branding for `vinuu`
3. All branding elements will be applied dynamically

## Error Handling
- If API fails, shows error message
- Falls back to default values if branding data is missing
- Continues to render page even if branding fetch fails

## Performance
- Branding is fetched once on initial page load
- Cached in React Context for all child components
- No additional API calls on navigation within DNC pages
