# Organization Management System - Implementation Guide

## ✅ Completed Components

### 1. Foundation Layer

**TypeScript Types** (`lib/types/organization.ts`)
- ✅ `Organization` interface with full schema
- ✅ `ImageData` interface for file uploads
- ✅ `WizardFormData` for 5-step wizard
- ✅ `WizardDraft` for localStorage
- ✅ `Agent` and `ActivityLogEntry` interfaces
- ✅ `OrganizationStatus` type

**Utility Functions**
- ✅ `lib/utils/validation.ts` - All validation functions
  - validateSlug, validateEmail, validateColor
  - validateMetaTitle, validateMetaDescription
  - validateImage, validateOrganizationName
- ✅ `lib/utils/imageUtils.ts` - Image processing
  - convertToBase64, validateImageDimensions, getImageDimensions
- ✅ `lib/utils/slugGenerator.ts` - Slug generation
  - generateSlug, checkSlugAvailability

**Mock Data** (`lib/data/mockOrganizations.ts`)
- ✅ 8 comprehensive mock organizations
- ✅ Varied statuses (active, pending, suspended, provisioning)
- ✅ Different branding colors and configurations
- ✅ Realistic stats and provisioning states

**Critical Component** (`components/organizations/shared/ImageUpload.tsx`)
- ✅ Drag & drop functionality
- ✅ Click to browse
- ✅ File type and size validation
- ✅ Base64 conversion
- ✅ Image preview with thumbnail
- ✅ Dimension validation with warnings
- ✅ Delete/remove functionality
- ✅ Error handling and visual feedback
- ✅ Theme-aware styling

### 2. Existing UI (Already Implemented)

**Dashboard** (`app/admin/organizations/page.tsx`)
- ✅ Summary cards (Total, Active, Agents, IDNC Numbers)
- ✅ Search functionality
- ✅ Organizations table with columns
- ✅ Status badges with theme colors
- ✅ Actions dropdown menu
- ✅ Slide-out panels for add/view

**Redux Integration**
- ✅ `store/actions/adminActions.ts` - Organization actions
- ✅ `store/reducers/adminReducer.ts` - Organization reducer
- ✅ State management for organizations, roles, activity logs

## 🔨 To Be Implemented

### Phase 1: Enhanced Dashboard (Priority: HIGH)

**Update Dashboard** (`app/admin/organizations/page.tsx`)
```typescript
// Add these features to existing dashboard:

1. Status Filter Dropdown
   - All, Active, Pending, Suspended, Provisioning
   - Update filteredOrgs logic

2. Pagination
   - 20 items per page
   - Page controls at bottom

3. Clickable Organization Names
   - Link to /admin/organizations/[id]

4. Enhanced Actions
   - View Details → Navigate to details page
   - Edit → Open wizard in edit mode
   - Suspend/Activate → Update status
   - Delete → Confirmation modal

5. Use Mock Data
   - Import from lib/data/mockOrganizations
   - Initialize Redux state with mock data
```

### Phase 2: 5-Step Wizard (Priority: CRITICAL)

**Create Wizard Route** (`app/admin/organizations/new/page.tsx`)

**Wizard Components** (`components/organizations/wizard/`)

1. **WizardContainer.tsx**
   - Manages wizard state
   - localStorage auto-save every 30s
   - Draft recovery on mount
   - Navigation between steps
   - Form validation

2. **ProgressIndicator.tsx**
   - Visual progress bar
   - Step numbers 1-5
   - Active/completed states

3. **Step1BasicInfo.tsx**
   ```typescript
   Fields:
   - Organization Name (3-100 chars, unique)
   - Organization Slug (auto-generate, real-time validation)
   - Slug availability check (debounced 500ms)
   - Preview URL: https://{slug}.idnc.app
   - Description (textarea, max 500 chars with counter)
   ```

4. **Step2AdminSetup.tsx**
   ```typescript
   Fields:
   - Admin Full Name (2-100 chars)
   - Admin Email (valid, unique)
   - Admin Phone (optional, international format)
   - Send Invitation toggle
   - Invitation Expiry (30min/1hr/24hrs) - conditional
   ```

5. **Step3BrandingTheme.tsx** ⭐ CRITICAL
   ```typescript
   Left Column (Form):
   - Logo Upload (ImageUpload component)
     - PNG/JPG/SVG, max 2MB, recommended 200x60px
   - Favicon Upload (ImageUpload component)
     - ICO/PNG, max 500KB, recommended 32x32px
   - Primary Color (color picker + hex input)
   - Secondary Color (color picker + hex input)
   - Meta Title (10-100 chars, optimal 50-60)
   - Meta Description (50-300 chars, optimal 150-160)
   - Meta Keywords (tag input, max 10)
   - OG Image (optional, max 5MB, 1200x630px)

   Right Column (Live Preview):
   - Portal header mockup with logo/colors
   - Google search result preview
   - Social media card preview
   - Toggle between preview modes
   ```

6. **Step4Provisioning.tsx**
   ```typescript
   Fields:
   - Subdomain Type (Auto/Custom radio)
   - Initial Resources (checkboxes)
     - Default compliance templates
     - Sample audit workflows
     - Standard RBAC roles
     - Welcome documentation
   - Agent Provisioning (Manual/Bulk radio)
   ```

7. **Step5Review.tsx**
   ```typescript
   Display:
   - Summary cards for all steps
   - Image previews (logo, favicon, OG)
   - Color swatches
   - Edit buttons → navigate back to step
   - Confirmation checkbox
   - Cancel and Create buttons
   ```

8. **WizardNavigation.tsx**
   - Back/Next/Cancel buttons
   - Keyboard shortcuts (Enter=Next, Esc=Cancel)
   - Validation before proceeding
   - Confirmation modal on Cancel if data exists

**Wizard Features:**
```typescript
// localStorage Implementation
const DRAFT_KEY = 'org_wizard_draft';
const DRAFT_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

// Auto-save every 30 seconds
useEffect(() => {
  const interval = setInterval(() => {
    if (formData) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        timestamp: Date.now(),
        currentStep,
        formData,
        expiresAt: Date.now() + DRAFT_EXPIRY
      }));
    }
  }, 30000);
  return () => clearInterval(interval);
}, [formData, currentStep]);

// Draft recovery
useEffect(() => {
  const draft = localStorage.getItem(DRAFT_KEY);
  if (draft) {
    const parsed = JSON.parse(draft);
    if (parsed.expiresAt > Date.now()) {
      // Show toast: "Draft recovered"
      setFormData(parsed.formData);
      setCurrentStep(parsed.currentStep);
    } else {
      localStorage.removeItem(DRAFT_KEY);
    }
  }
}, []);

// Clear on submit
const handleSubmit = async () => {
  await createOrganization(formData);
  localStorage.removeItem(DRAFT_KEY);
  router.push(`/admin/organizations/${newOrgId}`);
};
```

### Phase 3: Organization Details Page (Priority: HIGH)

**Create Details Route** (`app/admin/organizations/[id]/page.tsx`)

**Structure:**
```typescript
Header:
- Organization name (h1)
- Status badge
- Action buttons: Edit, Resend Invite, Suspend/Activate, Delete

Tab Navigation (5 tabs):
- Overview
- Agents
- Branding & SEO
- Settings
- Activity
```

**Tab Components** (`components/organizations/details/`)

1. **TabOverview.tsx**
   ```typescript
   4-Card Grid:
   - Organization Details (Name, Slug, Status, Created)
   - Admin Contact (Name, Email, Phone, Status, Last Login)
   - Tenant Access (Subdomain URL + copy, Custom Domain, SSL)
   - Quick Stats (Agents, Storage with progress bar)

   Provisioning Status (if status = provisioning):
   - Checklist with checkmarks/spinners
   - View Logs and Refresh buttons
   ```

2. **TabAgents.tsx**
   ```typescript
   - Summary cards (Total, Active, Pending)
   - "Invite Agent" and "Bulk Import CSV" buttons
   - Agents table with search/filters
   - Actions: View Profile, Edit Role, Deactivate, Resend Invite
   - Pagination
   ```

3. **TabBrandingSEO.tsx**
   ```typescript
   - Reuse Step3BrandingTheme components
   - All fields editable
   - Live preview panel (sticky on right)
   - Save Changes button
   - Reset to Defaults button (with confirmation)
   - Export/Import Theme buttons
   ```

4. **TabSettings.tsx**
   ```typescript
   Collapsible Sections:
   - General Settings (Name, Description, Language)
   - Access & Security (Session Timeout, 2FA, IP Whitelist)
   - Custom Domain (Configure, DNS instructions, Verification)
   - Data & Storage (Usage quota with progress bar)
   - Danger Zone (Suspend, Delete with confirmations)
   ```

5. **TabActivity.tsx**
   ```typescript
   - Activity log table with filters
   - Columns: Timestamp, User, Action (badge), Details, IP
   - Date range picker
   - Action type filter
   - User filter
   - Export to CSV button
   - Pagination
   ```

### Phase 4: Additional Shared Components

**ColorPicker** (`components/organizations/shared/ColorPicker.tsx`)
```typescript
- Color swatch preview
- Hex input field
- Native color picker
- Validation
- Theme-aware styling
```

**LivePreview** (`components/organizations/shared/LivePreview.tsx`)
```typescript
- Portal header mockup
- Google search result preview
- Social media card preview
- Toggle between modes
- Real-time updates from form
```

**StatusBadge** (`components/organizations/dashboard/StatusBadge.tsx`)
```typescript
- Color-coded badges
- Pulse animation for "provisioning"
- Theme-aware colors:
  - Active: bg-success/10 text-success
  - Pending: bg-warning/10 text-warning
  - Suspended: bg-destructive/10 text-destructive
  - Provisioning: bg-primary/10 text-primary (with pulse)
```

## 🎯 Implementation Priority

### Week 1: Foundation & Wizard
1. ✅ Types and utilities (DONE)
2. ✅ Mock data (DONE)
3. ✅ ImageUpload component (DONE)
4. 🔨 Enhanced dashboard with filters/pagination
5. 🔨 Wizard container and navigation
6. 🔨 Steps 1-2 (Basic Info, Admin Setup)

### Week 2: Wizard Completion
7. 🔨 Step 3 (Branding & Theme) - CRITICAL
8. 🔨 ColorPicker component
9. 🔨 LivePreview component
10. 🔨 Steps 4-5 (Provisioning, Review)
11. 🔨 localStorage draft management
12. 🔨 Wizard submit and redirect

### Week 3: Details Page
13. 🔨 Details page layout
14. 🔨 Tab navigation
15. 🔨 Tab Overview
16. 🔨 Tab Agents
17. 🔨 Tab Branding & SEO
18. 🔨 Tab Settings
19. 🔨 Tab Activity

### Week 4: Polish & Testing
20. 🔨 Responsive design
21. 🔨 Loading states
22. 🔨 Error handling
23. 🔨 Toast notifications
24. 🔨 Confirmation modals
25. 🔨 Accessibility improvements

## 📝 Key Implementation Notes

### Theme Integration
```typescript
// ✅ ALWAYS use theme tokens
className="bg-background text-foreground"
className="bg-primary text-primary-foreground"
className="border-border"
className="bg-success/10 text-success"

// ❌ NEVER hardcode colors
className="bg-white text-black"
className="bg-blue-500"
```

### Redux Integration
```typescript
// Use existing Redux store
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { addOrganization, updateOrganization } from '@/store/actions/adminActions';

const { organizations } = useSelector((state: RootState) => state.admin);
dispatch(addOrganization(newOrg));
```

### Tenant Isolation
```typescript
// All organizations must include tenant_id
const newOrg: Organization = {
  ...formData,
  tenant_id: currentTenant.tenant_id, // From useTenant()
};
```

### Validation Pattern
```typescript
// Real-time validation with debounce
const [slug, setSlug] = useState('');
const [slugValid, setSlugValid] = useState<boolean | null>(null);

useEffect(() => {
  const timer = setTimeout(() => {
    const result = validateSlug(slug, organizations);
    setSlugValid(result.valid);
  }, 500);
  return () => clearTimeout(timer);
}, [slug]);
```

## 🧪 Testing Checklist

- [ ] Wizard completes all 5 steps
- [ ] Image upload (drag & drop) works
- [ ] Images convert to Base64
- [ ] Slug availability shows real-time feedback
- [ ] Draft saves and recovers on reload
- [ ] All validation works correctly
- [ ] Dashboard search filters organizations
- [ ] Status filter works
- [ ] Details page loads all tabs
- [ ] Branding changes update live preview
- [ ] Mobile responsive
- [ ] Keyboard navigation works
- [ ] Error messages display
- [ ] Success toasts appear

## 📚 Resources

- **Existing Files:**
  - `app/admin/organizations/page.tsx` - Current dashboard
  - `store/actions/adminActions.ts` - Redux actions
  - `store/reducers/adminReducer.ts` - Redux reducer

- **New Files Created:**
  - `lib/types/organization.ts` - TypeScript types
  - `lib/utils/validation.ts` - Validation functions
  - `lib/utils/imageUtils.ts` - Image processing
  - `lib/utils/slugGenerator.ts` - Slug generation
  - `lib/data/mockOrganizations.ts` - Mock data
  - `components/organizations/shared/ImageUpload.tsx` - Image upload component

- **Files To Create:**
  - Wizard components (7 files)
  - Details page components (6 files)
  - Additional shared components (3 files)

## 🚀 Next Steps

1. **Update existing dashboard** to use mock data and add filters
2. **Create wizard route** at `/admin/organizations/new`
3. **Build wizard components** starting with container and Step 1
4. **Implement Step 3** (Branding & Theme) - most complex
5. **Create details page** with tab navigation
6. **Add polish** (loading states, errors, toasts)

---

**Status**: Foundation complete. Ready for wizard and details page implementation.
