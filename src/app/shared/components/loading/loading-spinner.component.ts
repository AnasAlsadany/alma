import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loading-spinner" [ngClass]="size">
      <div class="spinner" [ngClass]="type">
        <div class="spinner-inner"></div>
      </div>
      <div class="loading-text" *ngIf="showText">
        <p>{{ text || 'Loading...' }}</p>
      </div>
    </div>
  `,
  styles: [`
    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .spinner {
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    .spinner-inner {
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }

    /* Sizes */
    .small .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid #f3f3f3;
      border-top: 2px solid #1976d2;
    }

    .medium .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #1976d2;
    }

    .large .spinner {
      width: 60px;
      height: 60px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #1976d2;
    }

    /* Types */
    .dots .spinner {
      border: none;
      background: none;
      animation: dots 1.4s infinite ease-in-out both;
    }

    .dots .spinner-inner {
      background: #1976d2;
      border-radius: 50%;
      animation: dots 1.4s infinite ease-in-out both;
    }

    .pulse .spinner {
      border: none;
      background: #1976d2;
      animation: pulse 1.5s ease-in-out infinite;
    }

    .loading-text p {
      margin: 0;
      color: #666;
      font-size: 14px;
      text-align: center;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @keyframes dots {
      0%, 80%, 100% {
        transform: scale(0);
      }
      40% {
        transform: scale(1);
      }
    }

    @keyframes pulse {
      0% {
        transform: scale(0.95);
        opacity: 0.7;
      }
      70% {
        transform: scale(1);
        opacity: 1;
      }
      100% {
        transform: scale(0.95);
        opacity: 0.7;
      }
    }

    /* Dark theme */
    @media (prefers-color-scheme: dark) {
      .small .spinner {
        border-color: #444;
        border-top-color: #1976d2;
      }

      .medium .spinner {
        border-color: #444;
        border-top-color: #1976d2;
      }

      .large .spinner {
        border-color: #444;
        border-top-color: #1976d2;
      }

      .loading-text p {
        color: #ccc;
      }
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() type: 'spinner' | 'dots' | 'pulse' = 'spinner';
  @Input() showText: boolean = false;
  @Input() text: string = '';
}
