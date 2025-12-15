# Agent Terms & Conditions Acceptance

## Overview
A multi-step terms and conditions acceptance form that agents must complete every time they log in. The form is dynamic, driven by a single array configuration, and follows the application's theme.

## Features

### 1. **Multi-Step Form**
- 5 compliance-related steps:
  1. TCPA Compliance
  2. National DNC Registry
  3. Internal DNC Policy
  4. Data Privacy & Security
  5. Agent Code of Conduct

### 2. **Dynamic Configuration**
- All terms are defined in a single `termsSteps` array
- Each step includes:
  - `id`: Unique identifier
  - `title`: Step title
  - `description`: Brief description
  - `content`: Array of terms/conditions
  - `requiresAcceptance`: Boolean flag

### 3. **Progress Tracking**
- Visual progress indicator showing all steps
- Completed steps marked with checkmark
- Current step highlighted
- Progress bar between steps

### 4. **Step-by-Step Navigation**
- Back/Next buttons for navigation
- Cannot proceed without accepting required terms
- Final step shows "Complete" button
- Validation on each step

### 5. **Visual Design**
- Follows application theme (Tailwind CSS)
- Gradient header for each step
- Card-based layout
- Responsive design
- Dark mode support
- Amber warning box for acceptance checkbox

### 6. **User Experience**
- Clear visual hierarchy
- Informative error messages
- Toast notifications for feedback
- Loading states during submission
- Smooth transitions

## File Structure

```
app/dnc/agent/
├── terms-acceptance/
│   └── page.tsx          # Terms acceptance form
└── dashboard/
    └── page.tsx          # Updated with terms check
```

## Implementation Details

### Terms Configuration
```typescript
const termsSteps: TermsStep[] = [
  {
    id: "tcpa",
    title: "TCPA Compliance",
    description: "Telephone Consumer Protection Act Guidelines",
    content: [
      "I understand that I must obtain prior express written consent...",
      // More terms...
    ],
    requiresAcceptance: true,
  },
  // More steps...
];
```

### Session Management
- Uses `sessionStorage` to track acceptance
- Key: `terms_accepted` (value: "true")
- Key: `terms_accepted_timestamp` (ISO timestamp)
- Clears on browser close (requires re-acceptance)

### Dashboard Integration
- Agent dashboard checks `sessionStorage` on mount
- Redirects to `/dnc/agent/terms-acceptance` if not accepted
- Prevents access until terms are accepted

## How It Works

### Flow
1. **Agent logs in** → Redirected to dashboard
2. **Dashboard checks** → `sessionStorage.getItem("terms_accepted")`
3. **If not accepted** → Redirect to `/dnc/agent/terms-acceptance`
4. **Agent reviews** → Multi-step form with all terms
5. **Agent accepts** → Checkbox on each step
6. **Submit** → Set sessionStorage + redirect to dashboard
7. **Access granted** → Agent can use the portal

### Validation
- Each step requires checkbox acceptance
- Cannot proceed to next step without accepting
- Cannot complete without accepting all required steps
- Visual feedback for incomplete steps

## Customization

### Adding New Terms
```typescript
{
  id: "new-term",
  title: "New Compliance Term",
  description: "Description of the term",
  content: [
    "First point to accept",
    "Second point to accept",
    // Add more points
  ],
  requiresAcceptance: true,
}
```

### Modifying Existing Terms
Simply update the `content` array in the `termsSteps` configuration.

### Styling
All styles use Tailwind CSS classes mapped to theme variables:
- `bg-card`, `text-foreground`, `border`
- `bg-primary`, `text-primary-foreground`
- `bg-muted`, `text-muted-foreground`
- Dark mode automatically supported

## API Integration (TODO)

### Check Acceptance Status
```typescript
GET /agent/terms-acceptance/status
Response: { accepted: boolean, timestamp: string }
```

### Submit Acceptance
```typescript
POST /agent/terms-acceptance
Body: {
  acceptedTerms: string[],  // Array of term IDs
  timestamp: string
}
```

## Future Enhancements

1. **Backend Integration**
   - Store acceptance in database
   - Track acceptance history
   - Version control for terms

2. **Admin Features**
   - Admin panel to manage terms
   - View acceptance reports
   - Export compliance data

3. **Notifications**
   - Email confirmation of acceptance
   - Reminders for periodic re-acceptance
   - Updates when terms change

4. **Analytics**
   - Track completion rates
   - Identify problematic steps
   - Time spent on each step

## Testing

### Manual Testing
1. Clear sessionStorage
2. Navigate to `/dnc/agent/dashboard`
3. Should redirect to `/dnc/agent/terms-acceptance`
4. Complete all steps
5. Should redirect back to dashboard
6. Refresh page - should stay on dashboard

### Session Behavior
- **New tab**: Shares sessionStorage (terms accepted)
- **New window**: New session (requires re-acceptance)
- **Browser close**: Clears session (requires re-acceptance)

## Notes

- Terms acceptance is required **every session**
- Uses sessionStorage (not localStorage) for security
- Can be easily modified to use API for persistent tracking
- All terms are configurable via the `termsSteps` array
- Fully responsive and theme-aware
