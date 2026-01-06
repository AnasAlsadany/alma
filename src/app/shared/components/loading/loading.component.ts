import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/services/loading.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="loading-overlay" *ngIf="loadingService.loading$ | async">
      <div class="loading-container">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <div class="loading-text">
          <h3>{{ 'LOADING...' | translate }}</h3>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        backdrop-filter: blur(2px);
      }

      .loading-container {
        /* background: white; */
        border-radius: 12px;
        padding: 40px;
        text-align: center;
        /* box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1); */
        max-width: 300px;
        width: 90%;
      }

      .loading-spinner {
        margin-bottom: 20px;
      }

      .spinner {
        width: 80px;
        height: 80px;
        border: 10px solid #f3f3f3;
        border-top: 10px solid #1976d2;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto;
      }

      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .loading-text h3 {
        margin: 0 0 8px 0;
        color: #333;
        font-size: 18px;
        font-weight: 600;
      }

      .loading-text p {
        margin: 0;
        color: #666;
        font-size: 14px;
      }

      /* Dark theme support */
      @media (prefers-color-scheme: dark) {
        /* .loading-container {
        background: #2d2d2d;
        color: white;
      }
      */
        .loading-text h3 {
          color: white;
        }

        .loading-text p {
          color: #ccc;
        }

        .spinner {
          border-color: #444;
          border-top-color: #1976d2;
        }
      }
    `,
  ],
})
export class LoadingComponent {
  constructor(public loadingService: LoadingService) {}
}
