// HomeVoice Service Worker
// Handles push notifications and notification clicks

const SW_VERSION = '1.0.0';

// Listen for push events from the push service
self.addEventListener('push', (event) => {
  console.log('[SW] Push event received:', event);

  let data = {
    title: 'HomeVoice',
    body: 'You have a message from home',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    data: {
      url: '/?play=true',
      timestamp: Date.now(),
    },
  };

  // Try to parse the push data if available
  if (event.data) {
    try {
      const pushData = event.data.json();
      data = { ...data, ...pushData };
    } catch (e) {
      console.log('[SW] Could not parse push data:', e);
    }
  }

  const options = {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    vibrate: [100, 50, 100],
    data: data.data,
    actions: [
      {
        action: 'play',
        title: 'Play Message',
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
      },
    ],
    requireInteraction: true,
    tag: 'homevoice-notification',
    renotify: true,
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification click received:', event);

  event.notification.close();

  // Handle action buttons
  if (event.action === 'dismiss') {
    return;
  }

  // Get the URL to open (default to play=true)
  const urlToOpen = event.notification.data?.url || '/?play=true';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if there's already an open window we can focus
      for (const client of clientList) {
        const clientUrl = new URL(client.url);
        if (clientUrl.origin === self.location.origin) {
          // Found an existing window, focus it and navigate
          return client.focus().then((focusedClient) => {
            if (focusedClient) {
              // Navigate to the play URL
              return focusedClient.navigate(urlToOpen);
            }
          });
        }
      }
      // No existing window, open a new one
      return clients.openWindow(urlToOpen);
    })
  );
});

// Handle notification close
self.addEventListener('notificationclose', (event) => {
  console.log('[SW] Notification closed:', event);
});

// Service worker activation
self.addEventListener('activate', (event) => {
  console.log('[SW] Service worker activated, version:', SW_VERSION);
  event.waitUntil(clients.claim());
});

// Service worker installation
self.addEventListener('install', (event) => {
  console.log('[SW] Service worker installed, version:', SW_VERSION);
  self.skipWaiting();
});
