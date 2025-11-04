# DNC Assets Setup Guide

This document explains how to set up DNC-specific assets (favicon and logo) for the vinuu.onpointsoft.com domain.

## Required Assets

### 1. DNC Favicon
**File**: `public/dnc-favicon.ico`
- **Size**: 32x32px or 16x16px
- **Format**: ICO, PNG, or SVG
- **Design**: Should represent DNC Shield branding
- **Color Scheme**: Primary color #FF5722 (orange/red)

### 2. DNC Logo (Open Graph Image)
**File**: `public/dnc-logo.png`
- **Size**: 1200x630px
- **Format**: PNG or JPG
- **Design**: DNC Shield logo with branding
- **Usage**: Social media sharing, Open Graph previews

## How to Add Assets

### Option 1: Copy Existing Assets
```bash
# If you have DNC assets ready
cp /path/to/dnc-favicon.ico public/dnc-favicon.ico
cp /path/to/dnc-logo.png public/dnc-logo.png
```

### Option 2: Create New Assets

1. **Create DNC Favicon**:
   - Use a favicon generator: https://favicon.io/
   - Design with DNC Shield branding
   - Save as `dnc-favicon.ico` in the `public` folder

2. **Create DNC Logo**:
   - Design a 1200x630px image
   - Include "DNC Shield" branding
   - Use primary color #FF5722
   - Save as `dnc-logo.png` in the `public` folder

### Option 3: Temporary Placeholders

Until you have the actual assets, you can:

1. Copy the existing favicon:
   ```bash
   cp public/favicon.ico public/dnc-favicon.ico
   ```

2. Copy the existing logo:
   ```bash
   cp public/logo.png public/dnc-logo.png
   ```

## Domain Configuration

### Super Admin Domain
- **URL**: https://idnc.onpointsoft.com/
- **Routes**: `/admin/*`
- **Favicon**: `/favicon.ico`
- **Logo**: `/logo.png`
- **Meta Title**: "SaaS IDNC - Multi-Tenant Platform"

### DNC Tenant Domain
- **URL**: https://vinuu.onpointsoft.com/
- **Routes**: `/dnc/*`
- **Favicon**: `/dnc-favicon.ico`
- **Logo**: `/dnc-logo.png`
- **Meta Title**: "DNC Shield - Do Not Call Management"

## Meta Tags Configuration

The DNC layout (`app/dnc/layout.tsx`) includes:

### Basic Meta Tags
- Title: "DNC Shield - Do Not Call Management"
- Description: Comprehensive DNC management solution
- Keywords: DNC, Do Not Call, TCPA Compliance, etc.

### Open Graph Tags
- og:title
- og:description
- og:image (uses `/dnc-logo.png`)
- og:type: website
- og:site_name: DNC Shield

### Twitter Card Tags
- twitter:card: summary_large_image
- twitter:title
- twitter:description
- twitter:image

### Additional Tags
- theme-color: #FF5722
- application-name: DNC Shield

## Middleware Routing

The middleware (`middleware.ts`) handles domain-based routing:

### idnc.onpointsoft.com
- Root (`/`) → Redirects to `/admin/dashboard`
- `/dnc/*` → Redirects to `/admin/dashboard`
- Sets cookie: `tenant_id=super_admin`

### vinuu.onpointsoft.com
- Root (`/`) → Redirects to `/dnc`
- `/admin/*` → Redirects to `/dnc`
- Sets cookie: `tenant_id=dnc_tenant`

## Testing

### Local Testing

1. **Test Super Admin**:
   ```
   http://localhost:3000/admin/dashboard
   ```
   - Should use main favicon and logo
   - Should show "SaaS IDNC" branding

2. **Test DNC Tenant**:
   ```
   http://localhost:3000/dnc
   ```
   - Should use DNC favicon and logo
   - Should show "DNC Shield" branding

### Production Testing

1. **Super Admin**:
   ```
   https://idnc.onpointsoft.com/
   ```
   - Redirects to `/admin/dashboard`
   - Uses main branding

2. **DNC Tenant**:
   ```
   https://vinuu.onpointsoft.com/
   ```
   - Redirects to `/dnc`
   - Uses DNC branding

## File Structure

```
saas-idnc/
├── app/
│   ├── layout.tsx              # Main layout (Super Admin)
│   ├── dnc/
│   │   ├── layout.tsx          # DNC layout (Custom meta tags)
│   │   ├── page.tsx
│   │   └── ...
│   └── admin/
│       └── ...
├── public/
│   ├── favicon.ico             # Super Admin favicon
│   ├── logo.png                # Super Admin logo
│   ├── dnc-favicon.ico         # DNC favicon (TO BE ADDED)
│   └── dnc-logo.png            # DNC logo (TO BE ADDED)
└── middleware.ts               # Domain routing
```

## Next Steps

1. ✅ Middleware configured for domain routing
2. ✅ DNC layout created with custom meta tags
3. ⏳ Add `dnc-favicon.ico` to `public/` folder
4. ⏳ Add `dnc-logo.png` to `public/` folder
5. ⏳ Test on production domains

## Verification

After adding the assets, verify:

1. **Favicon appears** in browser tab for vinuu.onpointsoft.com
2. **Meta tags are correct** (view page source)
3. **Social sharing works** (test with Facebook/Twitter debugger)
4. **Domain routing works** (correct redirects)

## Tools for Testing

- **Open Graph Debugger**: https://www.opengraph.xyz/
- **Facebook Debugger**: https://developers.facebook.com/tools/debug/
- **Twitter Card Validator**: https://cards-dev.twitter.com/validator
- **Meta Tags Checker**: https://metatags.io/

---

**Status**: Configuration complete, assets pending
**Last Updated**: November 2024
