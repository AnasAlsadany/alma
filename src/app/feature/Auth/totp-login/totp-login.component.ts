import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { TOTPService, TOTPLoginRequest, TOTPLoginResponse } from '../services/totp.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { TranslateModule } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../auth.service';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { TranslationService } from '../../../core/services/lang.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-totp-login',
  templateUrl: './totp-login.component.html',
  styleUrls: ['./totp-login.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TOTPLoginComponent implements OnInit, OnDestroy {
  totpLoginForm: FormGroup;
  isLoading = signal(false);
  email: string = '';
  loginError = signal('');
  private destroy$ = new Subject<void>();

  // Getters for form controls to avoid repeated get() calls
  get emailControl(): AbstractControl | null {
    return this.totpLoginForm?.get('email') || null;
  }

  get totpCodeControl(): AbstractControl | null {
    return this.totpLoginForm?.get('totpCode') || null;
  }

  // Computed signals for form validation states
  emailInvalid = computed(() => {
    const control = this.emailControl;
    return control ? control.invalid && control.touched : false;
  });

  totpCodeInvalid = computed(() => {
    const control = this.totpCodeControl;
    return control ? control.invalid && control.touched : false;
  });

  emailErrors = computed(() => {
    return this.emailControl?.errors || null;
  });

  totpCodeErrors = computed(() => {
    return this.totpCodeControl?.errors || null;
  });

  constructor(
    private fb: FormBuilder,
    private totpService: TOTPService,
    private snackbarService: SnackbarService,
    private translationService: TranslationService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.totpLoginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      totpCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    // Mark for check on status changes to update computed signals
    this.totpLoginForm.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cdr.markForCheck();
      });
  }

  ngOnInit(): void {
    // Ensure language is properly set
    const savedLang = localStorage.getItem('app_lang') || 'en';
    this.translationService.useLanguage(savedLang);

    // Get email from query params if available
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        if (params['email']) {
          this.email = params['email'];
          this.totpLoginForm.patchValue({ email: this.email });
          this.cdr.markForCheck();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loginWithTOTP(): void {
    if (this.isLoading()) return;
    if (this.totpLoginForm.valid) {
      this.isLoading.set(true);
      this.loginError.set('');
      this.cdr.markForCheck();

      const credentials: TOTPLoginRequest = {
        email: this.emailControl?.value || '',
        totp_code: this.totpCodeControl?.value || ''
      };

      this.totpService.loginWithTOTP(credentials)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response: TOTPLoginResponse) => {
            if (response.success && response.token && response.user) {
              // Store user data and token securely
              this.authService.completeAuth(response.user, response.token);

              this.snackbarService.success(
                this.translationService.instant('TOTP_LOGIN.LOGIN_SUCCESS')
              );

              // Redirect to dashboard or intended page
              this.router.navigate(['/']);
            } else {
              this.loginError.set(response.message || this.translationService.instant('TOTP_LOGIN.LOGIN_FAILED'));
            }
            this.isLoading.set(false);
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.loginError.set(error.error?.message || this.translationService.instant('TOTP_LOGIN.LOGIN_ERROR'));
            this.isLoading.set(false);
            this.cdr.markForCheck();
          }
        });
    }
  }

  goToRegularLogin(): void {
    this.router.navigate(['/login']);
  }

  goToPasswordReset(): void {
    this.router.navigate(['/forget-password']);
  }
}
