import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig, MatSnackBarRef } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { CustomSnackbarComponent, SnackbarData } from './snackbar.component';

export interface SnackbarConfig {
  message: string;
  action?: string;
  duration?: number;
  horizontalPosition?: 'start' | 'center' | 'end' | 'left' | 'right';
  verticalPosition?: 'top' | 'bottom';
  panelClass?: string | string[];
}

export type SnackbarType = 'success' | 'error' | 'warning' | 'info';

@Injectable({
  providedIn: 'root'
})
export class SnackbarService {
  private readonly defaultConfig: MatSnackBarConfig = {
    duration: 3000,
    horizontalPosition: 'right',
    verticalPosition: 'bottom',
    panelClass: ['custom-snackbar']
  };

  constructor(private snackBar: MatSnackBar) {}

  /**
   * Show a success snackbar
   */
  success(message: string, action?: string, duration?: number): MatSnackBarRef<any> {
    return this.showCustomComponent({
      message,
      type: 'success',
      action,
      icon: 'check_circle'
    }, duration || 3000);
  }

  /**
   * Show an error snackbar
   */
  error(message: string, action?: string, duration?: number): MatSnackBarRef<any> {
    return this.showCustomComponent({
      message,
      type: 'error',
      action,
      icon: 'error'
    }, duration || 5000);
  }

  /**
   * Show a warning snackbar
   */
  warning(message: string, action?: string, duration?: number): MatSnackBarRef<any> {
    return this.showCustomComponent({
      message,
      type: 'warning',
      action,
      icon: 'warning'
    }, duration || 4000);
  }

  /**
   * Show an info snackbar
   */
  info(message: string, action?: string, duration?: number): MatSnackBarRef<any> {
    return this.showCustomComponent({
      message,
      type: 'info',
      action,
      icon: 'info'
    }, duration || 3000);
  }

  /**
   * Show a custom snackbar component
   */
  showCustomComponent(data: SnackbarData, duration?: number): MatSnackBarRef<CustomSnackbarComponent> {
    const config: MatSnackBarConfig = {
      ...this.defaultConfig,
      duration: duration,
      data: data,
      panelClass: ['custom-snackbar-container']
    };

    return this.snackBar.openFromComponent(CustomSnackbarComponent, config);
  }

  /**
   * Show a custom snackbar with full configuration
   */
  show(message: string, action?: string, config?: MatSnackBarConfig): MatSnackBarRef<any> {
    const finalConfig = { ...this.defaultConfig, ...config };
    return this.snackBar.open(message, action || 'Close', finalConfig);
  }

  /**
   * Show a snackbar with custom configuration
   */
  showCustom(config: SnackbarConfig): MatSnackBarRef<any> {
    const matConfig: MatSnackBarConfig = {
      ...this.defaultConfig,
      duration: config.duration,
      horizontalPosition: config.horizontalPosition,
      verticalPosition: config.verticalPosition,
      panelClass: config.panelClass ?
        Array.isArray(config.panelClass) ?
          ['custom-snackbar', ...config.panelClass] :
          ['custom-snackbar', config.panelClass] :
        ['custom-snackbar']
    };

    return this.snackBar.open(config.message, config.action || 'Close', matConfig);
  }

  /**
   * Dismiss the current snackbar
   */
  dismiss(): void {
    this.snackBar.dismiss();
  }

  /**
   * Get the current snackbar reference
   */
  getCurrentSnackBar(): MatSnackBarRef<any> | null {
    return this.snackBar._openedSnackBarRef;
  }

  /**
   * Check if a snackbar is currently open
   */
  isOpen(): boolean {
    return this.snackBar._openedSnackBarRef !== null;
  }
}
