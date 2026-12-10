import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { SnackbarService } from '../components/snackbar/snackbar.service';
import { MatSnackBarRef } from '@angular/material/snack-bar';

/**
 * Configuration for toast notifications
 */
export interface ToastNotificationConfig {
  /** Translation key for the message */
  messageKey: string;
  /** Translation parameters */
  params?: Record<string, string | number>;
  /** Action button text (translation key) */
  actionKey?: string;
  /** Duration in milliseconds */
  duration?: number;
  /** Callback when action button is clicked */
  actionCallback?: () => void;
  /** Additional CSS classes */
  panelClass?: string | string[];
}

/**
 * Enhanced Toast Notification Service with translation support
 * Wraps SnackbarService and adds i18n capabilities
 */
@Injectable({
  providedIn: 'root',
})
export class ToastNotificationService {
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  /**
   * Show a success notification
   */
  success(config: ToastNotificationConfig): MatSnackBarRef<unknown> {
    const message = this.translate.instant(config.messageKey, config.params);
    const action = config.actionKey ? this.translate.instant(config.actionKey) : undefined;

    return this.snackbarService.showCustomComponent(
      {
        message,
        type: 'success',
        action,
        icon: 'check_circle',
      },
      config.duration || 3000
    );
  }

  /**
   * Show an error notification
   */
  error(config: ToastNotificationConfig): MatSnackBarRef<unknown> {
    const message = this.translate.instant(config.messageKey, config.params);
    const action = config.actionKey ? this.translate.instant(config.actionKey) : undefined;

    const snackbarRef = this.snackbarService.showCustomComponent(
      {
        message,
        type: 'error',
        action,
        icon: 'error',
      },
      config.duration || 5000
    );

    // Handle action callback if provided
    if (config.actionCallback && action) {
      snackbarRef.onAction().subscribe(() => {
        config.actionCallback?.();
      });
    }

    return snackbarRef;
  }

  /**
   * Show a warning notification
   */
  warning(config: ToastNotificationConfig): MatSnackBarRef<unknown> {
    const message = this.translate.instant(config.messageKey, config.params);
    const action = config.actionKey ? this.translate.instant(config.actionKey) : undefined;

    return this.snackbarService.showCustomComponent(
      {
        message,
        type: 'warning',
        action,
        icon: 'warning',
      },
      config.duration || 4000
    );
  }

  /**
   * Show an info notification
   */
  info(config: ToastNotificationConfig): MatSnackBarRef<unknown> {
    const message = this.translate.instant(config.messageKey, config.params);
    const action = config.actionKey ? this.translate.instant(config.actionKey) : undefined;

    return this.snackbarService.showCustomComponent(
      {
        message,
        type: 'info',
        action,
        icon: 'info',
      },
      config.duration || 3000
    );
  }

  /**
   * Show a notification with retry action
   */
  errorWithRetry(
    messageKey: string,
    retryCallback: () => void,
    params?: Record<string, string | number>
  ): MatSnackBarRef<unknown> {
    return this.error({
      messageKey,
      params,
      actionKey: 'COMMON.RETRY',
      actionCallback: retryCallback,
      duration: 5000,
    });
  }
}
