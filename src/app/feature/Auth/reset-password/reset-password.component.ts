import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { TranslationService } from '../../../core/services/lang.service';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, NgOptimizedImage],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResetPasswordComponent implements OnInit, OnDestroy {

  resetForm!: FormGroup;
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  errorMessage = signal('');
  private destroy$ = new Subject<void>();

  // Getters for form controls to avoid repeated get() calls
  get passwordControl(): AbstractControl | null {
    return this.resetForm?.get('password') || null;
  }

  get confirmPasswordControl(): AbstractControl | null {
    return this.resetForm?.get('confirmPassword') || null;
  }

  // Computed signals for form validation states
  passwordInvalid = computed(() => {
    const control = this.passwordControl;
    return control ? control.invalid && control.touched : false;
  });

  confirmPasswordInvalid = computed(() => {
    const control = this.confirmPasswordControl;
    return control ? control.touched && (control.invalid || !!this.resetForm?.errors?.['passwordMismatch']) : false;
  });

  passwordErrors = computed(() => {
    return this.passwordControl?.errors || null;
  });

  confirmPasswordErrors = computed(() => {
    return this.confirmPasswordControl?.errors || null;
  });

  formErrors = computed(() => {
    return this.resetForm?.errors || null;
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.resetForm = this.fb.group({
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(20),
        Validators.pattern(/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/)
      ]],
      confirmPassword: ['', [
        Validators.required
      ]]
    }, { validators: this.passwordMatchValidator });

    // Mark for check on status changes to update computed signals
    this.resetForm.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cdr.markForCheck();
      });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }

    return null;
  }

  onSubmit(): void {
    if (this.resetForm.valid) {
      const challengeId = this.authService.getCurrentChallengeId();

      if (challengeId === null) {
        this.errorMessage.set(this.translationService.instant('RESET_PASSWORD.SESSION_EXPIRED'));
        this.cdr.markForCheck();
        this.router.navigate(['/login']);
        return;
      }

      this.authService.resetPassword(
        this.passwordControl?.value || '',
        this.confirmPasswordControl?.value || '',
        challengeId
      )
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.router.navigate(['/login']);
          },
          error: (error) => {
            this.errorMessage.set(error.error?.message || error.message || this.translationService.instant('RESET_PASSWORD.RESET_ERROR'));
            this.cdr.markForCheck();
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.resetForm.controls).forEach((key) => {
      const control = this.resetForm.get(key);
      control?.markAsTouched();
    });
  }

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update(value => !value);
  }

}
