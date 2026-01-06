import { Injectable, inject } from '@angular/core';
import { Messaging } from '@angular/fire/messaging';
import { getToken, onMessage } from 'firebase/messaging';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class MessagingService {
    private messaging = inject(Messaging);
    currentMessage = new BehaviorSubject<any>(null);

    constructor() {
        this.listen();
    }

    async requestPermission() {
        try {
            // Add optional VAPID key here directly if needed: { vapidKey: '...' }
            const token = await getToken(this.messaging);
            if (token) {
                console.log('FCM Token:', token);
                // TODO: Send this token to your backend
            } else {
                console.warn('No registration token available.');
            }
        } catch (err) {
            console.error('An error occurred while retrieving token. ', err);
        }
    }

    listen() {
        onMessage(this.messaging, (payload) => {
            console.log('Foreground message:', payload);
            this.currentMessage.next(payload);
        });
    }
}
