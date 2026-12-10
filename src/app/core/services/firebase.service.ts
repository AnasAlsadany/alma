import { Injectable, isDevMode } from '@angular/core';
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAnalytics, Analytics } from 'firebase/analytics';
import { getMessaging, Messaging, isSupported } from 'firebase/messaging';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private app: FirebaseApp | null = null;
  private analytics: Analytics | null = null;
  private messaging: Messaging | null = null;

  constructor() {
    this.initializeFirebase();
  }

  private async initializeFirebase(): Promise<void> {
    if (typeof window === 'undefined') {
      return; // Skip on server-side
    }

    try {
      // Initialize Firebase App
      this.app = initializeApp(environment.firebase);

      // Initialize Analytics (browser only)
      if (typeof window !== 'undefined' && 'navigator' in window) {
        this.analytics = getAnalytics(this.app);
      }

      // Initialize Messaging (browser only, check if supported)
      const messagingSupported = await isSupported();
      if (messagingSupported) {
        this.messaging = getMessaging(this.app);
      }
    } catch (error) {
      console.error('[FirebaseService] Error initializing Firebase:', error);
    }
  }

  getApp(): FirebaseApp | null {
    return this.app;
  }

  getAnalytics(): Analytics | null {
    return this.analytics;
  }

  getMessaging(): Messaging | null {
    return this.messaging;
  }
}

