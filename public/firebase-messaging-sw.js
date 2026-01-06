importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

const firebaseConfig = {
    apiKey: "AIzaSyAqlDQY-Od9fhtSy5cK8TGOysZHm2s_x0A",
    authDomain: "alma-42dc4.firebaseapp.com",
    projectId: "alma-42dc4",
    messagingSenderId: "481395665818",
    appId: "1:481395665818:web:f04993ccb0bde2b4f3a823",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/assets/icon.png' // Feel free to customizing this
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
