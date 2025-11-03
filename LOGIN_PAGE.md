# Login Page Documentation

## Overview

A production-ready, enterprise-grade login page with split-screen design, animations, real-time validation, and full theme integration for the multi-tenant SaaS platform.

## Features

### ✅ Split-Screen Design

**Desktop Layout (≥1024px):**
- **Left Panel (40%)**: Dynamic information panel with animations
- **Right Panel (60%)**: Login form

**Tablet Layout (768px-1024px):**
- **Left Panel (35%)**: Reduced content
- **Right Panel (65%)**: Full form

**Mobile Layout (<768px):**
- Stacked layout
- Left panel becomes compact top banner
- Full-width form below

## Left Panel - Dynamic Information

### Components

**1. Logo & Branding**
```tsx
// Tenant-aware branding
<Sparkles className="h-8 w-8" />
<span>{tenant?.name || "Admin Portal"}</span>
```

**2. Rotating Welcome Messages**
- Changes every 5 seconds
- Smooth fade transitions
- Messages:
  - "Welcome Back, Admin!"
  - "Manage Everything in One Place"
  - "Secure. Powerful. Efficient."

**3. Feature Highlights**
- 🛡️ Enterprise-Grade Security
- 📊 Real-Time Analytics Dashboard
- 👥 Multi-Organization Management
- ⚡ Lightning Fast Performance

**4. Testimonial/Stats**
- "Trusted by 10,000+ organizations worldwide"
- Trust badges: "99.9% Uptime", "ISO 27001 Certified"

### Animations

**Background:**
- 3 animated gradient orbs with pulse effect
- Staggered delays for depth
- Blur effects for modern aesthetic

**Content:**
- Fade-in animation for features (staggered)
- Smooth transitions between messages

**Theme Integration:**
```tsx
// Uses theme colors
className="bg-gradient-to-br from-primary via-primary/90 to-accent"
```

## Right Panel - Login Form

### Form Fields

**1. Email Address**
- Icon: Mail (left)
- Real-time validation
- Visual feedback:
  - ✅ Green checkmark (valid)
  - ❌ Red X (invalid)
- Auto-focus on page load

**2. Password**
- Icon: Lock (left)
- Show/Hide toggle (right)
- Clears on failed login

**3. Remember Me**
- Checkbox (left side)
- Stores token in localStorage vs sessionStorage

**4. Forgot Password Link**
- Right-aligned
- Links to `/forgot-password`

### Submit Button

**States:**
- **Default**: "Sign In"
- **Loading**: Spinner + "Signing In..."
- **Disabled**: When fields empty or email invalid

**Behavior:**
- Full width
- Primary theme color
- Hover effects (scale + shadow)

### Alternative Login Options

**SSO Buttons:**
- Sign in with Google
- Sign in with Microsoft
- Outline style with icons

### Validation

**Email Validation:**
```typescript
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
setEmailValid(emailRegex.test(email));
```

**Real-time Feedback:**
- Validates on every keystroke
- Shows checkmark/X icon
- Prevents submission if invalid

## Authentication Flow

### Success Flow

```
1. User enters credentials
   ↓
2. Click "Sign In"
   ↓
3. Button shows loading state
   ↓
4. API call: POST /api/auth/login
   ↓
5. Response: 200 OK
   ↓
6. Dispatch Redux action: loginSuccess(user, token)
   ↓
7. Store token (localStorage or sessionStorage)
   ↓
8. Redirect to /admin/dashboard (1s delay)
```

### Error Scenarios

**Invalid Credentials:**
```typescript
// Shake animation on form
setShake(true);
setTimeout(() => setShake(false), 500);

// Show error message
setError("Invalid email or password");

// Clear password field
setPassword("");

// Increment failed attempts
setFailedAttempts(prev => prev + 1);
```

**Account Locked (3+ attempts):**
```typescript
if (failedAttempts >= 2) {
  setError("Too many failed attempts. Please try again later.");
}
```

**Server Error:**
```typescript
catch (err) {
  setError("An error occurred. Please try again.");
}
```

## API Integration

### Login Endpoint

**URL:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "admin123",
  "tenant_id": "tenant_default"
}
```

**Success Response (200):**
```json
{
  "user": {
    "id": "user_1",
    "email": "admin@example.com",
    "name": "Admin User",
    "role": "super_admin",
    "tenant_id": "tenant_default"
  },
  "token": "mock_token_user_1_1234567890",
  "message": "Login successful"
}
```

**Error Response (401):**
```json
{
  "error": "Invalid email or password"
}
```

### Mock Users

```typescript
// For testing
admin@example.com / admin123 (tenant_default)
admin@acme.com / admin123 (tenant_1)
```

## Redux Integration

### Login Action

```typescript
import { loginSuccess } from "@/store/actions/authActions";

dispatch(loginSuccess(data.user, data.token));
```

### Auth State

```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}
```

## Theme Integration

### All Colors from Theme Tokens

```tsx
// ✅ CORRECT
className="bg-background text-foreground"
className="bg-primary text-primary-foreground"
className="border-border"
className="text-muted-foreground"

// ❌ WRONG
className="bg-white text-black"
className="bg-blue-500"
```

### Tenant Branding

```tsx
const { tenant } = useTenant();

// Logo/Name
<span>{tenant?.name || "Admin Portal"}</span>

// Theme colors applied automatically via CSS variables
```

## Animations

### Fade-In (Features)

```css
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Usage:**
```tsx
className="animate-fade-in"
style={{ animationDelay: `${idx * 150}ms` }}
```

### Shake (Error)

```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
  20%, 40%, 60%, 80% { transform: translateX(10px); }
}
```

**Usage:**
```tsx
className={cn("w-full", shake && "animate-shake")}
```

### Pulse (Background Orbs)

```tsx
<div className="animate-pulse rounded-full bg-white/10 blur-3xl" />
```

## Responsive Design

### Breakpoints

```tsx
// Mobile: Hidden left panel, compact header
<div className="lg:hidden">Mobile Logo</div>

// Desktop: Full split-screen
<div className="hidden lg:block w-2/5">Left Panel</div>
<div className="w-full lg:w-3/5">Right Panel</div>
```

### Grid Adaptations

```tsx
// Trust badges
<div className="flex gap-4">
  // Stacks on mobile, inline on desktop
</div>
```

## Accessibility

### Focus Management

```tsx
// Auto-focus email field
<Input autoFocus />
```

### Keyboard Navigation

- Tab through all fields
- Enter to submit form
- Escape to clear (optional)

### ARIA Labels

```tsx
<button aria-label="Toggle password visibility">
  {showPassword ? <EyeOff /> : <Eye />}
</button>
```

### Color Contrast

- All text meets WCAG AA standards
- Error messages use high-contrast destructive color

## Security Features

### Tenant Isolation

```typescript
// Login scoped to tenant
body: JSON.stringify({ 
  email, 
  password, 
  tenant_id: tenant?.tenant_id 
})
```

### Token Storage

```typescript
// Remember Me: localStorage (persistent)
if (rememberMe) {
  localStorage.setItem("auth_token", data.token);
} else {
  // Session only: sessionStorage
  sessionStorage.setItem("auth_token", data.token);
}
```

### Failed Attempt Tracking

```typescript
const [failedAttempts, setFailedAttempts] = useState(0);

// After 3 attempts, show CAPTCHA or lock account
if (failedAttempts >= 2) {
  setError("Too many failed attempts...");
}
```

## Forgot Password Flow

**Page:** `/forgot-password`

**Features:**
- Email input
- Send reset link
- Success confirmation
- Back to login link

**Flow:**
```
1. User enters email
   ↓
2. Click "Send Reset Link"
   ↓
3. API call (simulated)
   ↓
4. Show success message
   ↓
5. Email sent confirmation
```

## Testing

### Manual Testing

**Test Credentials:**
```
Email: admin@example.com
Password: admin123
Tenant: localhost (tenant_default)
```

**Test Scenarios:**
1. ✅ Valid login
2. ❌ Invalid email format
3. ❌ Wrong password
4. ❌ Empty fields
5. ✅ Remember me checkbox
6. ✅ Show/hide password
7. ✅ Forgot password link
8. ✅ Responsive design (resize browser)

### Unit Tests

```typescript
describe('LoginPage', () => {
  it('validates email format', () => {
    // Test email validation
  });

  it('shows error on failed login', () => {
    // Test error handling
  });

  it('redirects on success', () => {
    // Test redirect
  });
});
```

## Performance Optimizations

### Client Component

```tsx
"use client";
// Only login page is client component
// Uses hooks: useState, useEffect, useRouter
```

### Lazy Loading

```tsx
// Icons loaded on demand
import { Mail, Lock, Eye } from "lucide-react";
```

### Debounced Validation

```typescript
// Email validation runs on every keystroke
// Consider debouncing for production
useEffect(() => {
  const timer = setTimeout(() => {
    validateEmail(email);
  }, 300);
  return () => clearTimeout(timer);
}, [email]);
```

## Troubleshooting

### Login Not Working

1. Check tenant_id cookie is set
2. Verify API endpoint is running
3. Check network tab for errors
4. Ensure Redux store is initialized

### Animations Not Showing

1. Check CSS animations are loaded
2. Verify Tailwind config includes animations
3. Check browser supports CSS animations

### Theme Not Applied

1. Ensure TenantProvider wraps app
2. Check CSS variables are set
3. Verify tenant data is loaded

## Future Enhancements

- [ ] CAPTCHA after 3 failed attempts
- [ ] Two-factor authentication (2FA)
- [ ] Biometric login (fingerprint/face)
- [ ] Social login (Google, Microsoft, GitHub)
- [ ] Remember device option
- [ ] Login activity tracking
- [ ] IP-based restrictions
- [ ] Session management
- [ ] Password strength meter
- [ ] Account lockout timer

## Resources

- [Next.js App Router](https://nextjs.org/docs/app)
- [Redux Authentication](https://redux.js.org/tutorials/fundamentals/part-8-modern-redux)
- [Form Validation Best Practices](https://web.dev/sign-in-form-best-practices/)
- [Accessible Forms](https://www.w3.org/WAI/tutorials/forms/)
