import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, Subject } from 'rxjs';
import { tap, shareReplay } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';

export interface NotificationItem {
  id: number;
  user_id: number;
  sender_id: number;
  sender_type: string;
  recipient_email: string | null;
  recipient_phone: string | null;
  recipient_device_token: string | null;
  recipient_type: string;
  recipient_corporate_id: number | null;
  recipient_role: string | null;
  type: string;
  channel: string;
  subject: string;
  message: string;
  data: any;
  click_action: string | null;
  template_id: number | null;
  template_name: string | null;
  status: string;
  scheduled_at: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  failed_at: string | null;
  error_message: string | null;
  retry_count: number;
  fcm_sent_count: number;
  fcm_delivered_count: number;
  fcm_failed_count: number;
  max_retries: number;
  provider: string | null;
  provider_message_id: string | null;
  provider_response: any | null;
  priority: string;
  category: string | null;
  tracking_id: string;
  metadata: any | null;
  created_at: string;
  updated_at: string;
  read_at: string | null;
  template: any | null;
  user: {
    id: number;
    name: string;
    email: string;
    profile_image_url: string;
  };
}

export interface NotificationListResponse {
  success: boolean;
  message: string;
  data: {
    current_page: number;
    data: NotificationItem[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
      url: string | null;
      label: string;
      page: number | null;
      active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

export interface UnreadCountResponse {
  success: boolean;
  message: string;
  data: {
    unread_count: number;
  };
}

export interface RecentNotificationsResponse {
  success: boolean;
  message: string;
  data: NotificationItem[];
}

export interface MarkReadResponse {
  success: boolean;
  message: string;
  data?: any;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.API_URL}/api/notifications/my-notifications`;

  // Subject to notify when notifications are updated (marked as read)
  private notificationUpdated$ = new Subject<void>();
  public onNotificationUpdated$ = this.notificationUpdated$.asObservable();

  // Cache for unread count to prevent duplicate requests
  private unreadCountRequest$: Observable<UnreadCountResponse> | null = null;

  /**
   * Get user notifications with pagination
   * @param page Page number (default: 1)
   * @param perPage Items per page (default: 20)
   * @returns Observable<NotificationListResponse>
   */
  getMyNotifications(page: number = 1, perPage: number = 20): Observable<NotificationListResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<NotificationListResponse>(this.API_URL, { params });
  }

  /**
   * Get unread notifications count
   * Uses request deduplication to prevent multiple simultaneous requests
   * @param forceRefresh Force a new request even if one is cached
   * @returns Observable<UnreadCountResponse>
   */
  getUnreadCount(forceRefresh: boolean = false): Observable<UnreadCountResponse> {
    if (forceRefresh) {
      this.unreadCountRequest$ = null;
    }

    if (!this.unreadCountRequest$) {
      this.unreadCountRequest$ = this.http.get<UnreadCountResponse>(`${this.API_URL}/unread-count`).pipe(
        // Share the result with multiple subscribers that subscribe within a short window
        shareReplay(1)
      );

      // Clear the cached request after a short delay to ensure
      // strict deduplication during page load, but allow fresh fetches later
      setTimeout(() => {
        this.unreadCountRequest$ = null;
      }, 1000);
    }

    return this.unreadCountRequest$;
  }

  /**
   * Clear the unread count cache
   */
  clearUnreadCountCache(): void {
    this.unreadCountRequest$ = null;
  }

  /**
   * Get recent notifications
   * @param limit Number of recent notifications to fetch (default: 10)
   * @returns Observable<RecentNotificationsResponse>
   */
  getRecentNotifications(limit: number = 10): Observable<RecentNotificationsResponse> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<RecentNotificationsResponse>(`${this.API_URL}/recent`, { params });
  }

  /**
   * Mark notification as read
   * @param notificationId Notification ID
   * @returns Observable<MarkReadResponse>
   */
  markAsRead(notificationId: number): Observable<MarkReadResponse> {
    return this.http.put<MarkReadResponse>(`${this.API_URL}/${notificationId}/mark-read`, {}).pipe(
      // Notify subscribers that a notification was updated
      tap(() => {
        this.clearUnreadCountCache();
        this.notificationUpdated$.next();
      })
    );
  }

  /**
   * Mark all notifications as read
   * @returns Observable<MarkReadResponse>
   */
  markAllAsRead(): Observable<MarkReadResponse> {
    return this.http.put<MarkReadResponse>(`${this.API_URL}/mark-all-read`, {}).pipe(
      // Notify subscribers that notifications were updated
      tap(() => {
        this.clearUnreadCountCache();
        this.notificationUpdated$.next();
      })
    );
  }

  /**
   * Delete notification
   * @param notificationId Notification ID
   * @returns Observable<any>
   */
  deleteNotification(notificationId: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/${notificationId}`);
  }

  // Notification Settings Endpoints

  /**
   * Get Super Admin notification list
   */
  getSuperAdminSettings(): Observable<any> {
    return this.http.get(`${environment.API_URL}/api/notifications/settings/list/super-admin`);
  }

  /**
   * Get all Corporate Admins notification list
   */
  getCorporateAdminsSettings(): Observable<any> {
    return this.http.get(`${environment.API_URL}/api/notifications/settings/list/corporate-admins`);
  }

  /**
   * Get all Employees notification list
   */
  getEmployeesSettings(): Observable<any> {
    return this.http.get(`${environment.API_URL}/api/notifications/settings/list/employees`);
  }

  /**
   * Get specific Corporate Admin's employees notification list
   * Endpoint 4: GET /api/notifications/settings/list/corporateadmin/{corporateAdminId}/employees
   *
   * This endpoint is specifically for controlling each corporate admin's employees separately.
   * Returns: All notification types with current settings for that corporate admin's employees
   *
   * @param corporateAdminId - The ID of the corporate admin
   * @returns Observable with notification settings for that corporate admin's employees
   */
  getCorporateAdminEmployeesSettings(corporateAdminId: number): Observable<any> {
    return this.http.get(`${environment.API_URL}/api/notifications/settings/list/corporate-admin/${corporateAdminId}/employees`);
  }

  /**
   * Get specific Employee notification list
   */
  getEmployeeSettings(employeeId: number): Observable<any> {
    return this.http.get(`${environment.API_URL}/api/notifications/settings/list/employee/${employeeId}`);
  }

  /**
   * Get my employees notification list (Corporate Admin only)
   */
  getMyEmployeesSettings(): Observable<any> {
    return this.http.get(`${environment.API_URL}/api/notifications/settings/list/my-employees`);
  }

  /**
   * Toggle notification on/off
   */
  toggleNotification(payload: ToggleNotificationRequest): Observable<ToggleNotificationResponse> {
    return this.http.post<ToggleNotificationResponse>(`${environment.API_URL}/api/notifications/settings/toggle`, payload);
  }
}

export interface ToggleNotificationRequest {
  target_type: 'super_admins' | 'corporate_admin' | 'employee' | 'corporate_admins' | 'employees';
  user_id?: number;
  corporate_admin_id?: number;
  notification_type: string;
  is_enabled: boolean;
}

export interface ToggleNotificationResponse {
  success: boolean;
  data: Array<{
    user_id: number;
    user_name: string;
    setting_id: number;
    is_enabled: boolean;
  }>;
  message: string;
  count: number;
}

