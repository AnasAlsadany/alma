import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

export interface AppError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private readonly toastr = inject(ToastrService);

  /**
   * Centralized error handling for API requests
   * @param error The HTTP error response
   * @param context Optional context string (e.g., 'login', 'search') for logging or specific messages
   * @param showToast Whether to show a toast notification (default: true)
   */
  handleError(error: HttpErrorResponse, context: string = 'api', showToast: boolean = true): Observable<never> {
    let errorMessage: string;
    let appError: AppError;

    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Network error: ${error.error.message}`;
      appError = { message: errorMessage, statusCode: 0 };
    } else {
      // Backend returned an unsuccessful response code
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Invalid request. Please check your inputs.';
          break;
        case 401:
          errorMessage = 'Please log in to continue.';
          break;
        case 403:
          errorMessage = 'You do not have permission to perform this action.';
          break;
        case 404:
          errorMessage = 'The requested resource was not found.';
          break;
        case 422:
          // Handle validation errors
          errorMessage = error.error?.requires_profile_completion
            ? 'Please complete your profile to continue.'
            : (error.error?.message || 'Invalid data provided.');
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        case 503:
          errorMessage = 'Service temporarily unavailable. Please try again.';
          break;
        default:
          errorMessage = error.error?.message || `An unexpected error occurred (Code: ${error.status}).`;
      }

      appError = {
        message: errorMessage,
        statusCode: error.status,
        errors: error.error?.errors
      };
    }

    // Log the error
    console.error(`Error (${context}):`, error);

    // Show toast notification if requested
    if (showToast) {
      this.toastr.error(errorMessage, 'Error');
    }

    // Return an observable with a user-facing error message
    return throwError(() => appError);
  }
}
