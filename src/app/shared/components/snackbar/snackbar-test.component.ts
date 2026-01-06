import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SnackbarService } from './snackbar.service';

@Component({
  selector: 'app-snackbar-test',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule
  ],
  template: `
    <div class="test-container">
      <h2>Snackbar Component Test</h2>
      <p>Click the buttons below to test different snackbar types:</p>

      <div class="button-group">
        <button mat-raised-button color="primary" (click)="testSuccess()">
          <mat-icon>check_circle</mat-icon>
          Test Success
        </button>

        <button mat-raised-button color="warn" (click)="testError()">
          <mat-icon>error</mat-icon>
          Test Error
        </button>

        <button mat-raised-button color="accent" (click)="testWarning()">
          <mat-icon>warning</mat-icon>
          Test Warning
        </button>

        <button mat-raised-button (click)="testInfo()">
          <mat-icon>info</mat-icon>
          Test Info
        </button>
      </div>

      <div class="button-group">
        <button mat-stroked-button (click)="testWithAction()">
          <mat-icon>touch_app</mat-icon>
          Test with Action
        </button>

        <button mat-stroked-button (click)="testCustom()">
          <mat-icon>star</mat-icon>
          Test Custom
        </button>
      </div>
    </div>
  `,
  styles: [`
    .test-container {
      padding: 20px;
      max-width: 600px;
      margin: 0 auto;
    }

    h2 {
      color: #333;
      margin-bottom: 16px;
    }

    p {
      color: #666;
      margin-bottom: 24px;
    }

    .button-group {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }

    .button-group button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .button-group button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `]
})
export class SnackbarTestComponent {
  constructor(private snackbarService: SnackbarService) {}

  testSuccess(): void {
    this.snackbarService.success('This is a success message!');
  }

  testError(): void {
    this.snackbarService.error('This is an error message!');
  }

  testWarning(): void {
    this.snackbarService.warning('This is a warning message!');
  }

  testInfo(): void {
    this.snackbarService.info('This is an info message!');
  }

  testWithAction(): void {
    const snackbarRef = this.snackbarService.success('Item saved successfully!', 'Undo', 5000);

    snackbarRef.onAction().subscribe(() => {
      this.snackbarService.info('Undo action triggered!');
    });
  }

  testCustom(): void {
    this.snackbarService.showCustomComponent({
      message: 'This is a custom snackbar with a star icon!',
      type: 'info',
      icon: 'star',
      action: 'Custom Action'
    }, 4000);
  }
}
