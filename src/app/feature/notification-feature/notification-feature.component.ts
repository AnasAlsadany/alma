import { Component, OnInit, OnDestroy, signal, inject, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { PageHeadComponent } from '../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { NotificationNotfoundComponent } from '../../shared/svg/notification-notfound/notification-notfound.component';
import { CommonModule } from '@angular/common';
import { NoDataComponent } from '../../shared/components/no-data/no-data.component';
import { NotificationService, NotificationItem } from './service/notification.service';
import { MessagingService } from '../../core/services/messaging.service';
import { AuthService } from '../../feature/Auth/auth.service';
import { Subject, takeUntil, catchError, of } from 'rxjs';

interface DisplayNotificationItem {
  id: number;
  title: string;
  description: string;
  date: string;
  type: string;
  read: boolean;
  clickAction?: string | null;
}

@Component({
  selector: 'app-notification-feature',
  imports: [PageHeadComponent, TranslateModule, CommonModule, NoDataComponent],
  templateUrl: './notification-feature.component.html',
  styleUrl: './notification-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationFeatureComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private messagingService = inject(MessagingService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  notificationNotFound = NotificationNotfoundComponent;
  Data = signal<DisplayNotificationItem[]>([]);
  loading = signal<boolean>(false);
  markingAllAsRead = signal<boolean>(false);
  paginationData: any = {
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  };

  ngOnInit(): void {
    this.loadNotifications();

    // Listen for real-time notifications to refresh the list
    this.messagingService.currentMessage
      .pipe(takeUntil(this.destroy$))
      .subscribe((message: any) => {
        if (message) {
          // If a new notification arrives, refresh the first page of notifications
          this.loadNotifications(1);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadNotifications(page: number = 1): void {
    this.loading.set(true);

    this.notificationService
      .getMyNotifications(page)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Error loading notifications:', error);
          this.loading.set(false);
          this.cdr.markForCheck();
          return of({
            success: false,
            message: 'Error loading notifications',
            data: {
              current_page: 1,
              data: [],
              first_page_url: '',
              from: 0,
              last_page: 1,
              last_page_url: '',
              links: [],
              next_page_url: null,
              path: '',
              per_page: 20,
              prev_page_url: null,
              to: 0,
              total: 0,
            },
          });
        })
      )
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            const notifications: DisplayNotificationItem[] = response.data.data.map(
              (item: NotificationItem) => ({
                id: item.id,
                title: item.subject || 'Notification',
                description: item.message || '',
                date: this.formatDate(item.created_at),
                type: item.type || 'Notification',
                read: !!item.read_at,
                clickAction: item.click_action || null,
              })
            );

            this.Data.set(notifications);
            this.paginationData = {
              current_page: response.data.current_page,
              last_page: response.data.last_page,
              per_page: response.data.per_page,
              total: response.data.total,
            };
          }
          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Error loading notifications:', error);
          this.loading.set(false);
          this.cdr.markForCheck();
        },
      });
  }


  private formatDate(dateString: string): string {
    const date = new Date(dateString);
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  onNotificationClick(item: DisplayNotificationItem): void {
    // Mark as read if not already read
    if (!item.read) {
      this.notificationService.markAsRead(item.id).subscribe({
        next: () => {
          // Update local state
          this.Data.update(notifications =>
            notifications.map(n => n.id === item.id ? { ...n, read: true } : n)
          );
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Error marking notification as read:', error);
        }
      });
    }

    // Navigate to route if click_action exists
    if (item.clickAction) {
      this.router.navigateByUrl(item.clickAction);
    }
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    const hasUnread = this.Data().some(n => !n.read);
    if (!hasUnread) {
      return; // No unread notifications
    }

    this.markingAllAsRead.set(true);
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        // Update all notifications to read
        this.Data.update(notifications =>
          notifications.map(n => ({ ...n, read: true }))
        );
        this.markingAllAsRead.set(false);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error marking all notifications as read:', error);
        this.markingAllAsRead.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Check if there are any unread notifications
   */
  get hasUnreadNotifications(): boolean {
    return this.Data().some(n => !n.read);
  }

  get notificationDate(): boolean {
    return this.Data().length > 0;
  }

  goToSettings(): void {
    this.router.navigate(['/alma/notification/settings']);
  }

  showSettingsButton(): boolean {
    const user = this.authService.getCurrentUser();
    // Hide settings button for corporate_admin and employee
    return user?.role === 'super_admin';
  }
}
