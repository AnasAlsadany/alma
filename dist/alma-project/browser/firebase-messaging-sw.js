// Import Firebase scripts
importScripts('https://www.gstatic.com/firebasejs/12.7.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.7.0/firebase-messaging-compat.js');

// Initialize Firebase
firebase.initializeApp({
  apiKey: "AIzaSyAqlDQY-Od9fhtSy5cK8TGOysZHm2s_x0A",
  authDomain: "alma-42dc4.firebaseapp.com",
  projectId: "alma-42dc4",
  storageBucket: "alma-42dc4.firebasestorage.app",
  messagingSenderId: "481395665818",
  appId: "1:481395665818:web:f04993ccb0bde2b4f3a823",
  measurementId: "G-KGFV50GLNQ"
});

// Retrieve an instance of Firebase Messaging so that it can handle background messages
const messaging = firebase.messaging();

// Add install and activate listeners to take control immediately
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Initialize BroadcastChannel to communicate with the app
const notificationChannel = new BroadcastChannel('fcm_notifications');

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification?.title || 'New Notification';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: payload.notification?.icon || '/favicon.ico',
    badge: '/favicon.ico',
    ...payload.notification
  };

  // Broadcast to the app so it can update the UI even if in foreground
  notificationChannel.postMessage(payload);

  return self.registration.showNotification(notificationTitle, notificationOptions);
});
