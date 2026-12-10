import { Injectable, inject, OnInit } from '@angular/core';
import { getToken, onMessage, Messaging } from 'firebase/messaging';
import { Subject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { FirebaseService } from './firebase.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MessagingService implements OnInit {
  private firebaseService = inject(FirebaseService);
  private http = inject(HttpClient);
  currentMessage = new Subject<any>();
  private messagingInitialized = false;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private readonly API_URL = environment.API_URL;
  private readonly FCM_REGISTER_URL = `${this.API_URL}/api/notifications/fcm/register`;

  constructor() {
  }

  ngOnInit(): void {
  }

  private async initializeMessaging(): Promise<void> {
    if (this.messagingInitialized) {
      return;
    }

    if (!('serviceWorker' in navigator)) {
      console.error('[MessagingService] Service workers are not supported in this browser.');
      return;
    }

    try {
      // Register Service Worker explicitly
      this.swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');

      // Wait for it to be ready
      await navigator.serviceWorker.ready;

      // Wait for messaging to be available
      let retries = 0;
      const maxRetries = 10;

      while (retries < maxRetries) {
        const messaging = this.firebaseService.getMessaging();
        if (messaging) {
          this.messagingInitialized = true;
          this.listen();
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 200));
        retries++;
      }
    } catch (error) {
      console.error('[MessagingService] initialization failed:', error);
    }
  }

  async requestPermission(): Promise<string | null> {
    try {
      if (!this.messagingInitialized) {
        await this.initializeMessaging();
      }

      const messaging = this.firebaseService.getMessaging();
      if (!messaging || !this.swRegistration) {
        console.error('[MessagingService] Cannot request token: missing dependencies.', { messaging: !!messaging, sw: !!this.swRegistration });
        return null;
      }

      // Request token with explicit SW registration
      const token = await getToken(messaging, {
        serviceWorkerRegistration: this.swRegistration
      });

      return token || null;
    } catch (err) {
      console.error('[MessagingService] Error requesting permission/token:', err);
      return null;
    }
  }

  listen(): void {
    // 1. Standard Firebase onMessage
    const messaging = this.firebaseService.getMessaging();
    if (messaging) {
      onMessage(messaging, (payload) => {
        this.currentMessage.next(payload);
      });
    }

    // 2. BroadcastChannel fallback (captures messages from SW)
    const notificationChannel = new BroadcastChannel('fcm_notifications');
    notificationChannel.onmessage = (event) => {
      this.currentMessage.next(event.data);
    };
  }

  getCurrentToken(): Promise<string | null> {
    return this.requestPermission();
  }

  isSupported(): boolean {
    return this.firebaseService.getMessaging() !== null;
  }

  /**
   * Register FCM token with backend
   */
  registerFCMToken(fcmToken: string, deviceType: string = 'web'): Observable<any> {
    return this.http.post(this.FCM_REGISTER_URL, {
      token: fcmToken,
      device_type: deviceType,
    });
  }


  async registerTokenWithBackend(): Promise<void> {
    try {
      const token = await this.getCurrentToken();
      if (token) {
        this.registerFCMToken(token, 'web').subscribe();
      }
    } catch (error) {
      // Error in registerTokenWithBackend
    }
  }
}

