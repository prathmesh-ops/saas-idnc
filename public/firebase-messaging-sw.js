// Firebase Cloud Messaging Service Worker - Simplified Version
// This file is intentionally minimal to avoid 500 errors

self.addEventListener('install', function(event) {
  console.log('[SW] Service worker installing');
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  console.log('[SW] Service worker activating');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event) {
  console.log('[SW] Push message received');
  
  if (event.data) {
    try {
      const data = event.data.json();
      const title = data.notification?.title || 'Notification';
      const body = data.notification?.body || 'You have a new message';
      
      // Forward message to all foreground clients
      event.waitUntil(
        self.clients.matchAll().then(function(clients) {
          clients.forEach(function(client) {
            if (client.url.includes('localhost:8000') && 'focus' in client) {
              client.postMessage({
                type: 'PUSH_MESSAGE',
                data: data
              });
            }
          });
          
          // Also show browser notification
          return self.registration.showNotification(title, {
            body: body,
            icon: '/favicon.ico',
            data: { url: '/' },
            requireInteraction: true
          });
        })
      );
    } catch (error) {
      console.log('[SW] Error parsing push data:', error);
      event.waitUntil(
        self.registration.showNotification('Notification', {
          body: 'You have a new message',
          icon: '/favicon.ico'
        })
      );
    }
  }
});

self.addEventListener('notificationclick', function(event) {
  console.log('[SW] Notification clicked');
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});

console.log('[SW] Service worker loaded');
