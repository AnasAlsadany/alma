import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { Router } from '@angular/router';
import { OtpComponent } from '../../../shared/components/Auth/otp/otp.component';
import { AuthService } from '../auth.service';
import { IUser } from '../../../config/auth-config.model';
import { TranslationService } from '../../../core/services/lang.service';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-otp-verify',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, OtpComponent, TranslateModule, NgOptimizedImage],
  templateUrl: './otp-verify.component.html',
  styleUrl: './otp-verify.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpVerifyComponent implements OnInit, OnDestroy {
  code: string = '';
  resetForm!: FormGroup;
  isSending = signal(false);
  isResending = signal(false);
  errorMessage = signal('');
  currentUser: IUser | null = null;
  challengeId: string | null = null;
  email: string | null = null;
  isResetPasswordFlow: boolean = false;
  private destroy$ = new Subject<void>();

  // Getter for OTP control to avoid repeated get() calls
  get otpControl(): AbstractControl | null {
    return this.resetForm?.get('otp') || null;
  }

  // Computed signal for OTP validation state
  otpInvalid = computed(() => {
    const control = this.otpControl;
    return control ? control.invalid && control.touched : false;
  });

  otpErrors = computed(() => {
    return this.otpControl?.errors || null;
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnInit(): void {
    this.initForm();
    this.checkAuthState();
  }

  private checkAuthState(): void {
    // Check if user is in OTP step
    if (!this.authService.isInOtpStep()) {
      this.router.navigate(['/login']);
      return;
    }

    // Get current user and challenge ID
    this.currentUser = this.authService.getCurrentUser();
    this.challengeId = this.authService.getCurrentChallengeId();

    if (!this.challengeId) {
      this.router.navigate(['/login']);
      return;
    }

    // Check if this is a reset password flow
    this.email = this.authService.getResetPasswordEmail();
    this.isResetPasswordFlow = this.authService.isResetPasswordFlow();

  }

  initForm(): void {
    this.resetForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    });

    // Mark for check on status changes to update computed signals
    this.resetForm.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cdr.markForCheck();
      });
  }

  onSubmit(): void {
    if (this.isSending()) return;
    if (this.resetForm.valid && this.challengeId) {
      this.isSending.set(true);
      this.errorMessage.set('');
      this.cdr.markForCheck();

      const otpData: any = {
        challenge_id: this.challengeId,
        otp: this.resetForm.value.otp
      };

      // Only add email if it exists (reset password flow)
      if (this.email) {
        otpData.email = this.email;
      }

      this.authService.verifyOtp(otpData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.isSending.set(false);

            // If we have a token, verification was successful regardless of otp_required flag
            if (response.success && response.token && response.user) {
              this.handleSuccessfulVerification(response.user);
            } else if (response.success && response.challenge_id) {
              // Success but needs another step (e.g., reset password flow)
              const challengeId = response.challenge_id;
              this.authService.setChallengeId(challengeId);
              this.router.navigate(['/reset-password']);
            } else if (response.success) {
              // Success but no token or challenge_id - unexpected state
              this.errorMessage.set(this.translationService.instant('OTP_VERIFY.CHALLENGE_ID_ERROR'));
            } else {
              // Handle failed OTP verification
              let errorMsg = response.message || this.translationService.instant('OTP_VERIFY.VERIFICATION_FAILED');

              // If we get a new challenge_id in the failure response, update it for retry
              if (response.challenge_id) {
                this.challengeId = response.challenge_id;
                this.authService.setChallengeId(response.challenge_id);
              }

              // Show remaining attempts if available
              if ((response as any).remaining_attempts !== null && (response as any).remaining_attempts !== undefined) {
                errorMsg += ` (${(response as any).remaining_attempts} ${this.translationService.instant('OTP_VERIFY.ATTEMPTS_REMAINING')})`;
              }
              this.errorMessage.set(errorMsg);
            }
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.isSending.set(false);

            // Check if error response actually contains success data (sometimes API returns 200 with error in body)
            if (error.error && error.error.success && error.error.token && error.error.user) {
              // Response was successful but treated as error - handle it as success
              this.handleSuccessfulVerification(error.error.user);
              return;
            }

            // Handle actual errors
            const errorMsg = error.error?.message ||
                           error.message ||
                           this.translationService.instant('OTP_VERIFY.VERIFICATION_ERROR');
            this.errorMessage.set(errorMsg);
            this.cdr.markForCheck();
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  onResend(): void {
    if (this.isResending() || !this.challengeId) return;

    this.isResending.set(true);
    this.errorMessage.set('');
    this.cdr.markForCheck();

    this.authService.setChallengeId(this.challengeId);
    this.authService.resendOtp()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isResending.set(false);
          this.resetForm.patchValue({ otp: '' });
          this.code = '';
          const nextChallengeId = response.challenge_id || this.challengeId;
          if (nextChallengeId) {
            this.challengeId = nextChallengeId;
            this.authService.setChallengeId(nextChallengeId);
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isResending.set(false);
          this.errorMessage.set(error.error?.message || error.message || this.translationService.instant('OTP_VERIFY.RESEND_FAILED'));
          this.cdr.markForCheck();
        }
      });
  }

  verify(code: string): void {
    this.setOtp(code);
    // Auto-submit when OTP is completed
    if (code.length === 6) {
      this.onSubmit();
    }
  }

  private handleSuccessfulVerification(user: IUser): void {
    // Redirect based on user role
    const userRole = user.role?.toLowerCase();

    switch (userRole) {
      case 'super_admin':
        this.router.navigate(['/alma']);
        break;
      case 'corporate_admin':
        this.router.navigate(['/corporate']);
        break;
      case 'employee':
        this.router.navigate(['/']);
        break;
      default:
        this.router.navigate(['/']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.resetForm.controls).forEach((key) => {
      const control = this.resetForm.get(key);
      control?.markAsTouched();
    });
  }

  onOtpChange(value: string): void {
    this.code = value;
    this.setOtp(value, /*emit*/ false);
  }

  private setOtp(value: string, emit: boolean = true): void {
    const ctrl = this.resetForm.get('otp');
    ctrl?.setValue(value, { emitEvent: emit });
    ctrl?.updateValueAndValidity({ emitEvent: emit });
  }
}
