import { inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, Subject } from 'rxjs';
import Echo from 'laravel-echo';
import Pusher, { type ChannelAuthorizationCallback } from 'pusher-js';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { environment } from 'src/environments/environment';

type EchoInstance = Echo<'pusher'>;

interface BroadcastAuthResponse {
  auth: string;
  channel_data?: string;
  shared_secret?: string;
  message?: string;
  success?: boolean;
}

export interface RealtimeSubscriptionError {
  channel: string;
  message: string;
  status?: number;
}

@Injectable({
  providedIn: 'root',
})
export class RealtimeService {
  private readonly authService = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);
  private echo: EchoInstance | null = null;
  private readonly channelRefCounts = new Map<string, number>();
  private readonly errorBoundChannels = new Set<string>();
  private readonly subscriptionError$ = new Subject<RealtimeSubscriptionError>();

  readonly subscriptionErrors = this.subscriptionError$.asObservable();

  private getEcho(): EchoInstance | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    if (this.echo) {
      return this.echo;
    }

    const token = this.authService.getAccessToken();
    if (!token) {
      return null;
    }

    (window as unknown as { Pusher: typeof Pusher }).Pusher = Pusher;

    const authEndpoint = `${environment.API_URL}/api/broadcasting/auth`;

    this.echo = new Echo({
      broadcaster: 'pusher',
      key: environment.pusher.key,
      cluster: environment.pusher.cluster,
      forceTLS: true,
      authEndpoint,
      authorizer: (channel) => ({
        authorize: (socketId: string, callback: ChannelAuthorizationCallback) => {
          const latestToken = this.authService.getAccessToken();
          const body = new URLSearchParams({
            socket_id: socketId,
            channel_name: channel.name,
          });

          fetch(authEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              Accept: 'application/json',
              ...(latestToken ? { Authorization: `Bearer ${latestToken}` } : {}),
            },
            body: body.toString(),
          })
            .then(async (response) => {
              const data = (await response.json().catch(() => null)) as
                | BroadcastAuthResponse
                | null;
              if (!response.ok || !data?.auth) {
                const message =
                  data?.message || `Broadcast auth failed (${response.status})`;
                this.emitSubscriptionError({
                  channel: channel.name,
                  message,
                  status: response.status,
                });
                callback(new Error(message), null);
                return;
              }
              callback(null, data);
            })
            .catch((error: Error) => {
              this.emitSubscriptionError({
                channel: channel.name,
                message: error.message || 'Broadcast auth failed',
              });
              callback(error, null);
            });
        },
      }),
    });

    return this.echo;
  }

  listen<T>(channel: string, event: string): Observable<T> {
    return new Observable<T>((subscriber) => {
      const echo = this.getEcho();
      if (!echo) {
        subscriber.complete();
        return;
      }

      const normalizedEvent = event.startsWith('.') ? event : `.${event}`;
      const privateChannel = echo.private(channel);
      const previousCount = this.channelRefCounts.get(channel) ?? 0;
      this.channelRefCounts.set(channel, previousCount + 1);

      if (previousCount === 0 && !this.errorBoundChannels.has(channel)) {
        this.errorBoundChannels.add(channel);
        privateChannel.error((error: unknown) => {
          const message = this.extractSubscriptionErrorMessage(error);
          this.emitSubscriptionError({
            channel,
            message,
          });
        });
      }

      const handler = (payload: T) => {
        this.ngZone.run(() => subscriber.next(payload));
      };

      privateChannel.listen(normalizedEvent, handler);

      return () => {
        try {
          privateChannel.stopListening(normalizedEvent, handler);
        } catch {
          privateChannel.stopListening(normalizedEvent);
        }

        const nextCount = (this.channelRefCounts.get(channel) ?? 1) - 1;
        if (nextCount <= 0) {
          this.channelRefCounts.delete(channel);
          this.errorBoundChannels.delete(channel);
          echo.leave(channel);
        } else {
          this.channelRefCounts.set(channel, nextCount);
        }
      };
    });
  }

  leave(channel: string): void {
    this.channelRefCounts.delete(channel);
    this.errorBoundChannels.delete(channel);
    this.echo?.leave(channel);
  }

  disconnect(): void {
    this.echo?.disconnect();
    this.echo = null;
    this.channelRefCounts.clear();
    this.errorBoundChannels.clear();
  }

  private emitSubscriptionError(error: RealtimeSubscriptionError): void {
    this.ngZone.run(() => this.subscriptionError$.next(error));
  }

  private extractSubscriptionErrorMessage(error: unknown): string {
    if (!error) {
      return 'Realtime subscription failed';
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'object') {
      const record = error as Record<string, unknown>;
      if (typeof record['message'] === 'string') {
        return record['message'];
      }
      if (typeof record['error'] === 'string') {
        return record['error'];
      }
      const nested = record['data'];
      if (nested && typeof nested === 'object') {
        const nestedMessage = (nested as { message?: string }).message;
        if (nestedMessage) {
          return nestedMessage;
        }
      }
    }
    return 'Realtime subscription failed';
  }
}
