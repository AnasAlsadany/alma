import { Component, OnInit, OnDestroy, signal, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../../../feature/Auth/auth.service';
import { ProfileService } from '../../../../../feature/profile/profile.service';
import { MessagingService } from '../../../../../core/services/messaging.service';
import { NotificationService } from '../../../../../feature/notification-feature/service/notification.service';
import { DelegatedAccessService } from '../../../../../feature/delegated-access/delegated-access.service';
import { SnackbarService } from '../../../snackbar/snackbar.service';
import { Subject, takeUntil, catchError, of } from 'rxjs';

@Component({
  selector: 'app-notification',
  imports: [CommonModule, TranslateModule],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css',
})
export class NotificationComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private authService = inject(AuthService);
  private profileService = inject(ProfileService);
  private messagingService = inject(MessagingService);
  private notificationService = inject(NotificationService);
  private snackbarService = inject(SnackbarService);
  private zone = inject(NgZone);
  private delegated = inject(DelegatedAccessService);
  private destroy$ = new Subject<void>();
  private user: any;

  notificationCount = signal<number>(0);

  constructor() {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.user = res.user || res;
        }
      });
    }
  }

  ngOnInit(): void {
    // Load initial unread count from API
    this.loadUnreadCount();

    // Subscribe to new notifications
    this.messagingService.currentMessage
      .pipe(takeUntil(this.destroy$))
      .subscribe((message: any) => {
        if (message) {
          this.zone.run(() => {
            // Optimistic update of the count
            this.notificationCount.update(count => count + 1);

            // Refresh count from server to ensure accuracy (sync with backend)
            this.loadUnreadCount(true);

            // Show snackbar notification
            const msg = message as any;
            const title = msg.notification?.title || 'New Notification';
            const body = msg.notification?.body || 'You have a new notification';
            this.snackbarService.info(`${title}: ${body}`, 'View', 5000).onAction().subscribe(() => {
              this.navigateToNotification();
            });
          });
        }
      });

    // Subscribe to notification updates (when notifications are marked as read)
    this.notificationService.onNotificationUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Refresh the unread count when notifications are updated (force refresh to get latest data)
        this.loadUnreadCount(true);
      });
  }

  /**
   * Load unread notification count from API
   * @param forceRefresh Force a new request even if one is cached
   */
  loadUnreadCount(forceRefresh: boolean = false): void {
    this.notificationService
      .getUnreadCount(forceRefresh)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Error loading unread count:', error);
          return of({ success: false, message: '', data: { unread_count: 0 } });
        })
      )
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.notificationCount.set(response.data.unread_count);
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  navigateToNotification(): void {
    if (this.user?.role === 'corporate_admin' || this.delegated.managesCorporate()) {
      this.router.navigate(['/corporate/notification']);
    } else if (this.user?.role === 'employee') {
      this.router.navigate(['/staff/notification']);
    } else if (this.user?.role === 'super_admin') {
      this.router.navigate(['/alma/notification']);
    }

    // Refresh count after navigation (will be updated when user returns)
    // The count will be refreshed when component is re-initialized or via router events
  }
}
