import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SnackbarService } from './snackbar.service';

@Component({
  selector: 'app-snackbar-demo',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule
  ],
  template: `
    <mat-card class="demo-card">
      <mat-card-header>
        <mat-card-title>Snackbar Demo</mat-card-title>
        <mat-card-subtitle>Test different types of snackbars</mat-card-subtitle>
      </mat-card-header>

      <mat-card-content>
        <div class="button-grid">
          <button
            mat-raised-button
            color="primary"
            (click)="showSuccess()"
            class="demo-button">
            <mat-icon>check_circle</mat-icon>
            Success
          </button>

          <button
            mat-raised-button
            color="warn"
            (click)="showError()"
            class="demo-button">
            <mat-icon>error</mat-icon>
            Error
          </button>

          <button
            mat-raised-button
            color="accent"
            (click)="showWarning()"
            class="demo-button">
            <mat-icon>warning</mat-icon>
            Warning
          </button>

          <button
            mat-raised-button
            (click)="showInfo()"
            class="demo-button">
            <mat-icon>info</mat-icon>
            Info
          </button>

          <button
            mat-stroked-button
            (click)="showCustom()"
            class="demo-button">
            <mat-icon>settings</mat-icon>
            Custom
          </button>

          <button
            mat-stroked-button
            (click)="showWithAction()"
            class="demo-button">
            <mat-icon>touch_app</mat-icon>
            With Action
          </button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .demo-card {
      max-width: 600px;
      margin: 20px auto;
    }

    .button-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-top: 16px;
    }

    .demo-button {
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: center;
    }

    .demo-button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `]
})
export class SnackbarDemoComponent {
  constructor(private snackbarService: SnackbarService) {}

  showSuccess(): void {
    this.snackbarService.success('Operation completed successfully!');
  }

  showError(): void {
    this.snackbarService.error('Something went wrong. Please try again.');
  }

  showWarning(): void {
    this.snackbarService.warning('Please review your input before proceeding.');
  }

  showInfo(): void {
    this.snackbarService.info('Here is some useful information for you.');
  }

  showCustom(): void {
    this.snackbarService.showCustomComponent({
      message: 'This is a custom snackbar with a custom icon!',
      type: 'info',
      icon: 'star'
    }, 4000);
  }

  showWithAction(): void {
    this.snackbarService.success('Item saved successfully!', 'Undo', 5000);
  }
}
