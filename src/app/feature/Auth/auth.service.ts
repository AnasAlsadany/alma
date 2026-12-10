import { Injectable, Inject, PLATFORM_ID, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, interval, Subject } from 'rxjs';
import { catchError, tap, switchMap, takeUntil } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import {
  ILogin,
  ILoginResponse,
  IOtpVerification,
  IUser,
  IRegister,
  IRegisterResponse,
} from '../../config/auth-config.model';
import { environment } from '../../../environments/environment.development';
import { UserColorService } from '../../core/services/user-color.service';
import { MessagingService } from '../../core/services/messaging.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService implements OnDestroy {
  private ApiUrl = `${environment.API_URL}/api/auth/`;
  private isBrowser: boolean;
  private challengeIdSubject = new BehaviorSubject<string | null>(null);
  private CurrentUserSubject = new BehaviorSubject<IUser | null>(null);
  private emailResetPasss = new BehaviorSubject<string | null>(null);
  private destroy$ = new Subject<void>();
  private accessToken: string | null = null;

  private readonly USER_KEY = 'app_user';
  private readonly TOKEN_KEY = 'app_token';
  private readonly CHALLENGE_KEY = 'app_challenge_id';

  constructor(
    private _http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private userColorService: UserColorService,
    private messagingService: MessagingService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      this.cleanupLegacyStorage();
      // Load token from localStorage (survives browser/tab close)
      this.accessToken = localStorage.getItem(this.TOKEN_KEY);
      // Load challenge ID from sessionStorage (survives refresh during login flow)
      const storedChallenge = sessionStorage.getItem(this.CHALLENGE_KEY);
      if (storedChallenge) {
        this.challengeIdSubject.next(storedChallenge);
      }
    }
    const storedUser = this.getStoredUser();
    this.CurrentUserSubject.next(storedUser ? Object.freeze(storedUser) : null);
    // if (this.isBrowser) {
    //   this.startTokenValidation();
    // }
  }

  private cleanupLegacyStorage(): void {
    // Remove old insecure keys if they still exist
    const legacyKeys = [
      'current_user',
      'token',
      'user_profile_data',
      'user_role',
      'UserColor',
      'theme-mode',
      'user'
    ];
    legacyKeys.forEach(key => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
      }
    });
  }

  login(credentials: ILogin): Observable<ILoginResponse> {
    return this._http
      .post<ILoginResponse>(`${this.ApiUrl}login`, credentials)
      .pipe(
        tap((response: ILoginResponse) => {
          if (response.success && response.otp_required) {
            this.setChallengeId(response.challenge_id || null);
          }
        })
      );
  }

  register(userData: IRegister): Observable<IRegisterResponse> {
    return this._http
      .post<IRegisterResponse>(`${this.ApiUrl}register`, userData)
      .pipe(
        tap((response: IRegisterResponse) => {
          if (response.success && response.otp_required) {
            this.setChallengeId(response.challenge_id || null);
          }
        })
      );
  }

  verifyOtp(otpData: IOtpVerification): Observable<ILoginResponse> {
    const url = otpData.email
      ? `${this.ApiUrl}verify-reset-otp`
      : `${this.ApiUrl}verify-otp`;
    return this._http.post<ILoginResponse>(url, otpData).pipe(
      tap((response: ILoginResponse) => {
        if (response.success && response.otp_required) {
          this.setChallengeId(response.challenge_id || null);
        } else if (
          response.success &&
          response.token &&
          typeof response.token === 'string'
        ) {
          this.completeAuth(response.user, response.token);
          this.setChallengeId(null);
        }
      })
    );
  }

  resendOtp(): Observable<ILoginResponse> {
    const challengeId = this.challengeIdSubject.value;
    if (!challengeId) {
      return throwError(() => new Error('Missing OTP challenge'));
    }
    return this._http
      .post<ILoginResponse>(`${this.ApiUrl}resend-otp`, {
        challenge_id: challengeId,
      })
      .pipe(
        tap((response: ILoginResponse) => {
          if (response.success && response.challenge_id) {
            this.setChallengeId(response.challenge_id);
          }
        })
      );
  }

  completeAuth(user: IUser, token: string): void {
    this.setAccessToken(token);
    this.setLoggedInUser(user);

    // Register FCM token after successful login/registration
    if (this.isBrowser) {
      // Wait a bit for messaging to be ready, then register token
      setTimeout(() => {
        this.messagingService.registerTokenWithBackend().catch((error) => {
          console.error('Failed to register FCM token:', error);
        });
      }, 2000);
    }
  }

  /**
   * Safely encode Unicode string to base64
   * Handles characters outside Latin1 range (e.g., Arabic, Chinese, emojis)
   */
  private encodeBase64(str: string): string {
    try {
      // Use TextEncoder for proper UTF-8 encoding
      const encoder = new TextEncoder();
      const bytes = encoder.encode(str);
      // Convert bytes to binary string for btoa
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    } catch (e) {
      // Fallback to encodeURIComponent if TextEncoder is not available
      return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      }));
    }
  }

  /**
   * Safely decode base64 string to Unicode
   */
  private decodeBase64(str: string): string {
    try {
      const binary = atob(str);
      // Convert binary string to bytes
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      // Use TextDecoder for proper UTF-8 decoding
      const decoder = new TextDecoder();
      return decoder.decode(bytes);
    } catch (e) {
      // Fallback to decodeURIComponent if TextDecoder is not available
      try {
        return decodeURIComponent(atob(str).split('').map((c) => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
      } catch (fallbackError) {
        return '';
      }
    }
  }

  setLoggedInUser(user: IUser | null): void {
    if (this.isBrowser) {
      if (user) {
        // Minimize and obfuscate localStorage data
        const minimalUser = {
          id: user.id,
          name: user.name,
          role: user.role,
          employee_type: user.employee_type ?? null,
          can_be_approver: user.can_be_approver === true,
        };
        const encodedData = this.encodeBase64(JSON.stringify(minimalUser));
        localStorage.setItem(this.USER_KEY, encodedData);

        // Try to load color from user data first, then fallback to profile API
        this.userColorService.reinitializeColor();
        this.userColorService.loadColorFromUserData(user);
      } else {
        localStorage.removeItem(this.USER_KEY);
      }
    }
    this.CurrentUserSubject.next(user ? Object.freeze(user) : null);
  }

  private getStoredUser(): IUser | null {
    if (this.isBrowser) {
      const encodedStr = localStorage.getItem(this.USER_KEY);
      if (encodedStr) {
        try {
          const decodedStr = this.decodeBase64(encodedStr);
          const user = JSON.parse(decodedStr);
          return user ? Object.freeze(user) : null;
        } catch (e) {
          localStorage.removeItem(this.USER_KEY);
          return null;
        }
      }
    }
    return null;
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token;
    if (this.isBrowser) {
      if (token) {
        localStorage.setItem(this.TOKEN_KEY, token);
      } else {
        localStorage.removeItem(this.TOKEN_KEY);
      }
    }
  }

  getAccessToken(): string | null {
    if (!this.accessToken && this.isBrowser) {
      this.accessToken = localStorage.getItem(this.TOKEN_KEY);
    }
    return this.accessToken;
  }

  // private startTokenValidation(): void {
  //   interval(3600000)
  //     .pipe(
  //       takeUntil(this.destroy$),
  //       switchMap(() => {
  //         const user = this.getStoredUser();
  //         const token = this.getAccessToken();
  //         if (!user || !token) {
  //           this.logout();
  //           return throwError(() => new Error('No valid token found'));
  //         }
  //         return this._http.post<{ valid: boolean }>(
  //           `${this.ApiUrl}validate-token`,
  //           { token: token }
  //         );
  //       }),
  //       catchError((error) => {
  //         this.logout();
  //         return throwError(() => new Error('Token validation failed'));
  //       })
  //     )
  //     .subscribe({
  //       next: (response) => {
  //         if (!response.valid) {
  //           this.logout();
  //           this.router.navigate(['/login']);
  //         }
  //       },
  //       error: () => {
  //         this.logout();
  //         this.router.navigate(['/login']);
  //       },
  //     });
  // }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.challengeIdSubject.complete();
    this.CurrentUserSubject.complete();
    this.emailResetPasss.complete();
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken() && !!this.CurrentUserSubject.value;
  }

  isInOtpStep(): boolean {
    return !!this.challengeIdSubject.value;
  }

  getCurrentUser(): IUser | null {
    return this.CurrentUserSubject.value;
  }

  rememberEmployeeType(employeeType: string | null): void {
    const current = this.getCurrentUser();
    if (!current || current.employee_type === employeeType) {
      return;
    }
    this.setLoggedInUser({ ...current, employee_type: employeeType });
  }

  rememberCanBeApprover(canBeApprover: boolean): void {
    const current = this.getCurrentUser();
    if (!current || current.can_be_approver === canBeApprover) {
      return;
    }
    this.setLoggedInUser({ ...current, can_be_approver: canBeApprover });
  }

  get currentUser$(): Observable<IUser | null> {
    return this.CurrentUserSubject.asObservable();
  }

  getCurrentChallengeId(): string | null {
    return this.challengeIdSubject.value;
  }

  setChallengeId(challengeId: string | null): void {
    if (this.isBrowser) {
      if (challengeId) {
        sessionStorage.setItem(this.CHALLENGE_KEY, challengeId);
      } else {
        sessionStorage.removeItem(this.CHALLENGE_KEY);
      }
    }
    this.challengeIdSubject.next(challengeId);
  }

  redirectToAppropriatePage(): boolean {
    if (this.isInOtpStep()) {
      this.router.navigate(['/verify-otp']);
      return false;
    }
    return true;
  }

  logout(): void {
    // Clear all user data and state first
    this.setLoggedInUser(null);
    this.setAccessToken(null);
    if (this.isBrowser) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
      sessionStorage.removeItem(this.CHALLENGE_KEY);
    }
    this.setChallengeId(null);
    this.emailResetPasss.next(null);

    // Clear user color service state
    this.userColorService.clearUserColor();

    if (this.isBrowser) {
      // Clear all localStorage except language and theme (which use app_ prefix)
      const preserveKeys = ['app_lang', 'app_theme', 'app_theme_color'];
      Object.keys(localStorage).forEach(key => {
        if (!preserveKeys.includes(key)) {
          localStorage.removeItem(key);
        }
      });
    }

    this.router.navigate(['/login']);
  }

  forgetPassword(email: string): Observable<any> {
    return this._http
      .post<any>(`${this.ApiUrl}forgot-password`, { email })
      .pipe(
        tap((response: any) => {
          if (response.success) {
            this.challengeIdSubject.next(response.challenge_id);
            this.emailResetPasss.next(email);
          } else {
            this.challengeIdSubject.next(null);
          }
        })
      );
  }

  resetPassword(
    password: string,
    password_confirmation: string,
    challenge_id: string
  ): Observable<any> {
    return this._http
      .post<any>(`${this.ApiUrl}reset-password`, {
        password,
        password_confirmation,
        challenge_id,
      })
      .pipe(
        tap((response: any) => {
          if (response.success) {
            this.challengeIdSubject.next(null);
          }
        }),
        catchError((error: any) => {
          this.challengeIdSubject.next(null);
          return throwError(
            () =>
              new Error(
                error.error?.message ||
                'An error occurred during reset password'
              )
          );
        })
      );
  }

  getResetPasswordEmail(): string | null {
    return this.emailResetPasss.value;
  }

  clearResetPasswordEmail(): void {
    this.emailResetPasss.next(null);
  }

  isResetPasswordFlow(): boolean {
    return !!this.emailResetPasss.value && !this.CurrentUserSubject.value;
  }
}
