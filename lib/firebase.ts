import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, Messaging } from 'firebase/messaging';

// 🔐 Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCsjvnYh_Djhni8SpQUnAEwLwRo0VY04xI",
  authDomain: "idnc-2d83a.firebaseapp.com",
  projectId: "idnc-2d83a",
  storageBucket: "idnc-2d83a.appspot.com",
  messagingSenderId: "183585911290",
  appId: "1:183585911290:web:332b3694f09c77ef8e3443"
};

// ✅ Initialize Firebase app (singleton)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// ✅ Messaging instance (client-only)
let messaging: Messaging | null = null;

if (typeof window !== 'undefined') {
  try {
    messaging = getMessaging(app);
  } catch (err) {
    console.error('[Firebase] Messaging init error:', err);
  }
}

/**
 * Request notification permission and return FCM token
 */
export const requestNotificationPermission = async (): Promise<string | null> => {
  try {
    if (typeof window === 'undefined') return null;
    if (!messaging) return null;

    // ✅ Check browser support
    if (!('Notification' in window)) {
      console.warn('[FCM] Notifications not supported');
      return null;
    }

    // ✅ Request permission if needed
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('[FCM] Notification permission not granted');
        return null;
      }
    }

    if (Notification.permission !== 'granted') {
      console.warn('[FCM] Notification permission denied');
      return null;
    }

    // ✅ Register service worker explicitly with better error handling
    let registration;
    try {
      registration = await navigator.serviceWorker.register(
        '/firebase-messaging-sw.js'
      );
      console.log('[FCM] Service worker registered successfully');
    } catch (error) {
      console.error('[FCM] Service worker registration failed:', error);
      // Continue without service worker for development
      return null;
    }

    // ✅ Get FCM token with fallback
    let token;
    try {
      token = await getToken(messaging, {
        vapidKey: "BMHCNZCCgqq5WP85b4znzCIPwW9n-E0GYrZwikSOydV04xnIRW3oS8189csupwCnzLAqPF0NWMK0GOdAAY0Hq9I",
        serviceWorkerRegistration: registration
      });
    } catch (error) {
      console.error('[FCM] Failed to get token:', error);
      // Try without service worker registration as fallback
      try {
        token = await getToken(messaging, {
          vapidKey: "BMHCNZCCgqq5WP85b4znzCIPwW9n-E0GYrZwikSOydV04xnIRW3oS8189csupwCnzLAqPF0NWMK0GOdAAY0Hq9I"
        });
      } catch (fallbackError) {
        console.error('[FCM] Fallback token generation failed:', fallbackError);
        return null;
      }
    }

    if (!token) {
      console.warn('[FCM] Failed to get token');
      return null;
    }

    console.log('[FCM] Token generated:', token);
    return token;
  } catch (error) {
    console.error('[FCM] Permission/token error:', error);
    return null;
  }
};

/**
 * Foreground message listener
 */
export const onForegroundMessage = (callback: (payload: any) => void) => {
  if (!messaging || typeof window === 'undefined') return;

  onMessage(messaging, (payload) => {
    console.log('[FCM] Foreground message received:', payload);
    callback(payload);
  });
};

/**
 * Message listener that returns a Promise (for NotificationHandler compatibility)
 */
export const onMessageListener = () => {
  return new Promise((resolve) => {
    if (!messaging || typeof window === 'undefined') {
      resolve(null);
      return;
    }

    onMessage(messaging, (payload) => {
      console.log('[FCM] Foreground message received:', payload);
      resolve(payload);
    });
  });
};
