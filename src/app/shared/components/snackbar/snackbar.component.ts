import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBarModule, MatSnackBarRef } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';

export interface SnackbarData {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  action?: string;
  icon?: string;
}

@Component({
  selector: 'app-custom-snackbar',
  standalone: true,
  imports: [
    CommonModule,
    MatSnackBarModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="snackbar-container" [ngClass]="getSnackbarClass()">
      <div class="snackbar-content">
        <mat-icon *ngIf="data.icon" class="snackbar-icon">{{ data.icon }}</mat-icon>
        <span class="snackbar-message">{{ data.message }}</span>
      </div>
      <button
        *ngIf="data.action"
        mat-button
        class="snackbar-action"
        (click)="onActionClick()">
        {{ data.action }}
      </button>
      <button
        mat-icon-button
        class="snackbar-close"
        (click)="onClose()"
        aria-label="Close">
        <mat-icon>close</mat-icon>
      </button>
    </div>
  `,
  styleUrls: ['./snackbar.component.css']
})
export class CustomSnackbarComponent implements OnInit, OnDestroy {
  data: SnackbarData;
  private destroy$ = new Subject<void>();

  constructor(
    public snackBarRef: MatSnackBarRef<CustomSnackbarComponent>
  ) {
    this.data = this.snackBarRef.containerInstance.snackBarConfig.data || {
      message: '',
      type: 'info'
    };
  }

  ngOnInit(): void {
    // Auto-dismiss after duration if no action is provided
    if (!this.data.action) {
      this.snackBarRef.afterDismissed()
        .pipe(takeUntil(this.destroy$))
        .subscribe();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onActionClick(): void {
    this.snackBarRef.dismissWithAction();
  }

  onClose(): void {
    this.snackBarRef.dismiss();
  }

  getSnackbarClass(): string {
    return `snackbar-${this.data.type || 'info'}`;
  }
}
