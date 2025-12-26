# FCM Setup Instructions

## Quick Setup Guide

### 1. Generate VAPID Key (Required for Web Push)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `idnc-2d83a`
3. Go to **Project Settings** (gear icon)
4. Navigate to **Cloud Messaging** tab
5. Under **Web configuration**, click **Generate key pair**
6. Copy the generated VAPID key

### 2. Update Environment Variables

Create `.env.local` file in your project root:

```env
# Firebase Configuration for FCM
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCsjvnYh_Djhni8SpQUnAEwLwRo0VY04xI
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=idnc-2d83a.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=idnc-2d83a
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=idnc-2d83a.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=183585911290
NEXT_PUBLIC_FIREBASE_APP_ID=1:183585911290:web:332b3694f09c77ef8e3443
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-T0V3460X3M

# Replace with your generated VAPID key
NEXT_PUBLIC_FIREBASE_VAPID_KEY=YOUR_GENERATED_VAPID_KEY_HERE
```

### 3. Test FCM Implementation

1. Start your development server: `npm run dev`
2. Login to the application
3. Check browser console for "FCM Token:" message
4. Verify service worker registration in DevTools
5. Test notification permission

### 4. Backend Integration

Your backend should send FCM notifications with these payloads:

#### Compliance Update (Redirect to Terms):
```json
{
  "notification": {
    "title": "Terms & Conditions Updated",
    "body": "Please review and accept the updated terms to continue."
  },
  "data": {
    "type": "compliance_update",
    "action": "FORCE_TERMS_ACCEPT"
  }
}
```

#### Forced Logout:
```json
{
  "notification": {
    "title": "Session Expired",
    "body": "Your session has been invalidated. Please log in again."
  },
  "data": {
    "type": "forced_logout",
    "action": "FORCE_LOGOUT",
    "reason": "Session expired due to security policy"
  }
}
```

### 5. Testing Notifications

Use Firebase Console to send test messages:
1. Go to Firebase Console > Cloud Messaging
2. Create new campaign
3. Target web platform
4. Send test notification with custom data

## Files Created

- `lib/firebase.ts` - Firebase configuration and FCM functions
- `public/firebase-messaging-sw.js` - Service worker for background messages
- `services/fcmService.ts` - Token management service
- `components/NotificationHandler.tsx` - React component for handling notifications
- `components/ServiceWorkerRegister.tsx` - Service worker registration
- `.env.example` - Environment variables template

## Integration Points

1. **Root Layout**: NotificationHandler wraps the entire app
2. **Terms Acceptance Page**: Enhanced to detect FCM redirects
3. **Auth Flow**: FCM token registration after login
4. **Service Worker**: Handles background notifications

The implementation will automatically redirect users to `/dnc/agent/terms-acceptance` when compliance updates are received via FCM.
