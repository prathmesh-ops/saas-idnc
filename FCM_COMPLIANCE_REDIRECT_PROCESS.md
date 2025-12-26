# FCM Compliance Redirect - Stepwise Implementation Process

## Overview
This document outlines the step-by-step process to implement FCM-based compliance redirects in the IDNC application, ensuring users are automatically redirected to the terms-conditions page when compliance updates are required.

## Stepwise Process

### Step 1: Firebase Project Setup and Configuration

#### 1.1 Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `idnc-compliance-notifications`
4. Enable Google Analytics (optional)
5. Click "Create project"

#### 1.2 Enable Cloud Messaging
1. In Firebase Console, go to Project Settings
2. Navigate to "Cloud Messaging" tab
3. Ensure Cloud Messaging API is enabled
4. Generate Web Push certificates:
   - Click "Generate key pair"
   - Save the public and private keys
   - Copy the VAPID key for later use

#### 1.3 Get Firebase Configuration
1. In Project Settings > General tab
2. Scroll to "Your apps" section
3. Click "Web app" icon (</>)
4. Copy the Firebase configuration object:
```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

### Step 2: Install Dependencies and Setup Environment

#### 2.1 Install Required Packages
```bash
npm install firebase
# or
yarn add firebase
```

#### 2.2 Create Environment Variables
Create/update `.env.local` file:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your-vapid-key
```

### Step 3: Create Firebase Configuration Files

#### 3.1 Create Firebase Config File
Create `lib/firebase.ts`:
```typescript
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);

// Request notification permission and get FCM token
export const requestNotificationPermission = async (): Promise<string | null> => {
  try {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey: "BMHCNZCCgqq5WP85b4znzCIPwW9n-E0GYrZwikSOydV04xnIRW3oS8189csupwCnzLAqPF0NWMK0GOdAAY0Hq9I"
      });
      
      if (token) {
        console.log('FCM Token:', token);
        localStorage.setItem('fcmToken', token);
        return token;
      }
    }
    
    return null;
  } catch (error) {
    console.error('FCM permission error:', error);
    return null;
  }
};

// Listen for foreground messages
export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      console.log('FCM Message received:', payload);
      resolve(payload);
    });
  });
```

#### 3.2 Create Service Worker
Create `public/firebase-messaging-sw.js`:
```javascript
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Firebase configuration (hard-coded for service worker)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Background message received:', payload);
  
  const { type, action } = payload.data || {};

  // Handle compliance update notification - REDIRECT TO TERMS
  if (type === 'compliance_update' || action === 'FORCE_TERMS_ACCEPT') {
    self.registration.showNotification(payload.notification?.title || 'Terms & Conditions Updated', {
      body: payload.notification?.body || 'Please review and accept the updated terms to continue.',
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'compliance-update',
      requireInteraction: true,
      data: { 
        url: '/dnc/agent/terms-acceptance',
        redirectImmediately: true
      }
    });
  }

  // Handle forced logout notification
  if (type === 'forced_logout' || action === 'FORCE_LOGOUT') {
    self.registration.showNotification('Session Expired', {
      body: payload.data?.reason || 'Your session has been invalidated. Please log in again.',
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'forced-logout',
      requireInteraction: true,
      data: { url: '/login' }
    });
  }

  // Handle compliance reminder
  if (type === 'compliance_reminder' || action === 'ACCEPT_TERMS') {
    self.registration.showNotification('Action Required', {
      body: `You have ${payload.data?.pendingCount || 'pending'} terms to accept.`,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'compliance-reminder',
      requireInteraction: true,
      data: { 
        url: '/dnc/agent/terms-acceptance',
        redirectImmediately: true
      }
    });
  }
});

// Handle notification click - REDIRECT LOGIC
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const url = event.notification.data?.url || '/';
  const redirectImmediately = event.notification.data?.redirectImmediately || false;
  
  // Focus or open window with the appropriate URL
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // Look for existing client with the target URL
      for (const client of clientList) {
        if (client.url.includes(url) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // If no existing client, open new one
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
```

### Step 4: Create FCM Service for Token Management

#### 4.1 Create FCM Service
Create `services/fcmService.ts`:
```typescript
import api from './api';
import { requestNotificationPermission } from '../lib/firebase';

/**
 * Register FCM token with backend server
 */
export const registerFcmToken = async (): Promise<boolean> => {
  try {
    // Get FCM token
    const fcmToken = await requestNotificationPermission();
    
    if (!fcmToken) {
      console.log('No FCM token available');
      return false;
    }
    
    // Get auth token from local storage
    const authToken = localStorage.getItem('access_token');
    
    if (!authToken) {
      console.log('User not authenticated');
      return false;
    }
    
    // Register token with backend
    const response = await api.post('/users/fcm-token', {
      fcm_token: fcmToken,
      device_type: 'web',
      device_id: navigator.userAgent
    });
    
    console.log('FCM token registered with server:', response.data);
    return true;
  } catch (error) {
    console.error('Error registering FCM token:', error);
    return false;
  }
};

/**
 * Unregister FCM token from backend server
 */
export const unregisterFcmToken = async (): Promise<boolean> => {
  try {
    const fcmToken = localStorage.getItem('fcmToken');
    const authToken = localStorage.getItem('access_token');
    
    if (!fcmToken || !authToken) {
      return false;
    }
    
    // Unregister token with backend
    await api.delete('/users/fcm-token', {
      data: { fcm_token: fcmToken }
    });
    
    localStorage.removeItem('fcmToken');
    return true;
  } catch (error) {
    console.error('Error unregistering FCM token:', error);
    return false;
  }
};
```

### Step 5: Create Notification Handler Component

#### 5.1 Create Notification Handler
Create `components/NotificationHandler.tsx`:
```typescript
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onMessageListener } from '../lib/firebase';
import { registerFcmToken } from '../services/fcmService';
import { toast } from 'react-toastify';

interface NotificationHandlerProps {
  children: React.ReactNode;
}

/**
 * Component to handle FCM notifications and redirect to terms-acceptance
 */
export const NotificationHandler: React.FC<NotificationHandlerProps> = ({ children }) => {
  const router = useRouter();
  const [notification, setNotification] = useState<any>(null);
  
  useEffect(() => {
    // Register FCM token on component mount
    registerFcmToken();
    
    // Set up notification listener
    setupNotificationListener();
  }, []);
  
  /**
   * Setup foreground message listener with redirect logic
   */
  const setupNotificationListener = async () => {
    try {
      onMessageListener()
        .then((payload) => {
          setNotification(payload);
          
          // Handle different notification types
          const { type, action } = payload.data || {};
          
          // COMPLIANCE UPDATE - IMMEDIATE REDIRECT TO TERMS
          if (type === 'compliance_update' || action === 'FORCE_TERMS_ACCEPT') {
            handleComplianceUpdateRedirect(payload);
          }
          
          // FORCED LOGOUT
          if (type === 'forced_logout' || action === 'FORCE_LOGOUT') {
            handleForcedLogout(payload);
          }
          
          // COMPLIANCE REMINDER
          if (type === 'compliance_reminder' || action === 'ACCEPT_TERMS') {
            handleComplianceReminderRedirect(payload);
          }
          
          // Listen for next message
          setupNotificationListener();
        })
        .catch((err) => console.error('Notification listener error:', err));
    } catch (error) {
      console.error('Error setting up notification listener:', error);
    }
  };
  
  /**
   * Handle compliance update - IMMEDIATE REDIRECT TO TERMS
   */
  const handleComplianceUpdateRedirect = (payload: any) => {
    const notificationTitle = payload.notification?.title || 'Terms Updated';
    const notificationBody = payload.notification?.body || 'Please review and accept the updated terms.';
    
    // Show browser notification
    if (Notification.permission === 'granted') {
      const notification = new Notification(notificationTitle, {
        body: notificationBody,
        icon: '/favicon.ico',
        requireInteraction: true
      });
      
      notification.onclick = () => {
        window.focus();
        redirectImmediatelyToTerms();
      };
    }
    
    // Show toast notification
    toast.warning(notificationBody, {
      position: 'top-right',
      autoClose: 5000,
      onClose: () => redirectImmediatelyToTerms()
    });
    
    // IMMEDIATE REDIRECT TO TERMS PAGE
    redirectImmediatelyToTerms();
  };
  
  /**
   * Handle compliance reminder - REDIRECT TO TERMS
   */
  const handleComplianceReminderRedirect = (payload: any) => {
    const pendingCount = payload.data?.pendingCount || '1';
    
    // Show notification
    if (Notification.permission === 'granted') {
      const notification = new Notification('Action Required', {
        body: `You have ${pendingCount} pending terms to accept.`,
        icon: '/favicon.ico',
        requireInteraction: true
      });
      
      notification.onclick = () => {
        window.focus();
        redirectImmediatelyToTerms();
      };
    }
    
    // Show toast
    toast.warning(`You have ${pendingCount} pending terms to accept.`, {
      position: 'top-right',
      autoClose: 5000,
      onClose: () => redirectImmediatelyToTerms()
    });
    
    // Redirect to terms page
    redirectImmediatelyToTerms();
  };
  
  /**
   * Handle forced logout
   */
  const handleForcedLogout = (payload: any) => {
    const reason = payload.data?.reason || 'Your session has been invalidated. Please log in again.';
    
    // Show notification
    if (Notification.permission === 'granted') {
      const notification = new Notification('Session Expired', {
        body: reason,
        icon: '/favicon.ico',
        requireInteraction: true
      });
    }
    
    // Clear auth tokens
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    
    // Show toast
    toast.error(reason, {
      position: 'top-right',
      autoClose: 3000
    });
    
    // Redirect to login
    setTimeout(() => {
      router.push('/login');
    }, 1000);
  };
  
  /**
   * IMMEDIATE REDIRECT TO TERMS PAGE
   */
  const redirectImmediatelyToTerms = () => {
    // Force redirect to terms-acceptance page
    router.replace('/dnc/agent/terms-acceptance');
  };
  
  return <>{children}</>;
};
```

### Step 6: Update Terms Acceptance Page for FCM Integration

#### 6.1 Enhance Terms Acceptance Page
Update `app/dnc/agent/terms-acceptance/page.tsx`:
```typescript
// Add this to the existing useEffect hooks
useEffect(() => {
  // Check if redirected from FCM notification
  const urlParams = new URLSearchParams(window.location.search);
  const fromNotification = urlParams.get('from') === 'notification';
  
  if (fromNotification) {
    toast.info('Terms have been updated. Please review and accept to continue.', {
      position: 'top-right',
      autoClose: 5000
    });
  }
}, []);

// Add FCM notification handling
useEffect(() => {
  // Listen for FCM messages that might require terms acceptance
  const messageListener = () => {
    // This will be handled by NotificationHandler component
    // But we can add additional logic here if needed
  };
  
  return () => {
    // Cleanup
  };
}, []);
```

### Step 7: Integrate Notification Handler in App Layout

#### 7.1 Update Root Layout
Update `app/layout.tsx`:
```typescript
import { NotificationHandler } from '@/components/NotificationHandler';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <NotificationHandler>
          {children}
        </NotificationHandler>
      </body>
    </html>
  );
}
```

### Step 8: Register Service Worker

#### 8.1 Update Main App File
Update `app/page.tsx` or create a service worker registration:
```typescript
'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    // Register service worker for FCM
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then(registration => {
          console.log('Service Worker registered with scope:', registration.scope);
        })
        .catch(error => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, []);

  return null;
}
```

### Step 9: Update Auth Service for FCM Integration

#### 9.1 Update Login Flow
Update your auth service to register FCM token after login:
```typescript
// In your login function or auth service
const handleLogin = async (credentials) => {
  try {
    // Your existing login logic
    const response = await loginApiCall(credentials);
    
    // Store auth token
    localStorage.setItem('access_token', response.data.access_token);
    
    // Register FCM token after successful login
    await registerFcmToken();
    
    // Check if user needs to accept terms
    if (!response.data.user_accepted_all_terms) {
      router.push('/dnc/agent/terms-acceptance');
    } else {
      router.push('/dnc/agent/dashboard');
    }
    
    return response;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};
```

### Step 10: Test the Complete Flow

#### 10.1 Testing Checklist
1. **FCM Registration Test**:
   - Login to the application
   - Check browser console for "FCM Token:" message
   - Verify API call to `/users/fcm-token` in network tab

2. **Notification Permission Test**:
   - Ensure browser allows notifications
   - Check if permission is granted in browser settings

3. **Compliance Update Test**:
   - Use backend API to trigger compliance update:
   ```bash
   PATCH /api/v1/compliance/1
   {
     "title": "Updated Terms",
     "description": "Testing compliance update"
   }
   ```
   - Verify FCM notification is received
   - Confirm immediate redirect to terms-acceptance page

4. **Background Notification Test**:
   - Minimize browser window
   - Trigger compliance update
   - Verify background notification appears
   - Click notification to test redirect

5. **Service Worker Test**:
   - Check service worker registration in DevTools
   - Test background message handling
   - Verify notification click handling

## Redirect Flow Summary

### **Immediate Redirect Process:**

1. **FCM Message Received** → Service Worker/Foreground Handler
2. **Message Type Check** → `compliance_update` or `FORCE_TERMS_ACCEPT`
3. **Show Notification** → Browser notification + Toast
4. **Immediate Redirect** → `router.replace('/dnc/agent/terms-acceptance')`
5. **Terms Page Load** → User sees updated terms
6. **Accept Terms** → User can continue using app

### **Key Features:**

- **Immediate Redirect**: No user action required for compliance updates
- **Multiple Channels**: Browser notifications + Toast messages
- **Background Support**: Works even when app is minimized
- **Persistent Notifications**: `requireInteraction: true` ensures visibility
- **Cross-Platform**: Works on desktop and mobile browsers
- **Fallback Handling**: Graceful degradation if notifications are blocked

### **Security Considerations:**

- **Token Validation**: FCM tokens are registered only after successful authentication
- **Session Management**: Forced logout clears all auth tokens
- **Compliance Enforcement**: Users cannot bypass terms acceptance
- **Secure Redirects**: All redirects use authenticated routes

This implementation ensures that whenever compliance terms are updated, users are immediately redirected to the terms-acceptance page through multiple notification channels, providing a robust compliance enforcement mechanism.
