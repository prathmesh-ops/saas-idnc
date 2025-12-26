'use client';

import { useEffect } from 'react';

/**
 * Component to register the Firebase service worker
 */
export const ServiceWorkerRegister = () => {
  useEffect(() => {
    // Register service worker for FCM
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js', {
          scope: '/'
        })
        .then(registration => {
          console.log('[ServiceWorker] Registered with scope:', registration.scope);
          
          // Check if the service worker is activated
          if (registration.active) {
            console.log('[ServiceWorker] Service worker is active');
          } else if (registration.installing) {
            console.log('[ServiceWorker] Service worker is installing');
            registration.installing.addEventListener('statechange', () => {
              if (registration.installing?.state === 'activated') {
                console.log('[ServiceWorker] Service worker activated');
              }
            });
          } else if (registration.waiting) {
            console.log('[ServiceWorker] Service worker is waiting');
          }
        })
        .catch(error => {
          console.error('[ServiceWorker] Registration failed:', error);
          
          // Provide more specific error information
          if (error.name === 'TypeError') {
            console.error('[ServiceWorker] Network error - check if firebase-messaging-sw.js exists');
          } else if (error.message.includes('500')) {
            console.error('[ServiceWorker] Server error - check service worker syntax');
          } else if (error.message.includes('404')) {
            console.error('[ServiceWorker] File not found - check firebase-messaging-sw.js path');
          }
        });
    } else {
      console.warn('[ServiceWorker] Service workers are not supported in this browser');
    }
  }, []);

  return null;
};
