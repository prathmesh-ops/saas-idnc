// Firebase Cloud Messaging Service Worker - Deployment Ready Version
// This file works on both localhost and production domains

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
      
      console.log('[SW] Push data:', data);
      
      // Forward message to all foreground clients
      event.waitUntil(
        self.clients.matchAll().then(function(clients) {
          console.log('[SW] Found clients:', clients.length);
          
          clients.forEach(function(client) {
            // Send to all clients, not just localhost
            if ('focus' in client) {
              console.log('[SW] Sending message to client:', client.url);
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
            requireInteraction: true,
            tag: 'dnc-notification'
          });
        })
      );
    } catch (error) {
      console.log('[SW] Error parsing push data:', error);
      event.waitUntil(
        self.registration.showNotification('Notification', {
          body: 'You have a new message',
          icon: '/favicon.ico',
          tag: 'dnc-notification'
        })
      );
    }
  }
});

self.addEventListener('notificationclick', function(event) {
  console.log('[SW] Notification clicked');
  event.notification.close();
  
  // Focus or open the application
  event.waitUntil(
    clients.matchAll().then(function(clientList) {
      // Check if app is already open
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if (client.url && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window if app is not open
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

console.log('[SW] Service worker loaded successfully');
