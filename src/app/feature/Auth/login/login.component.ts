import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Route, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';
import { ILogin } from '../../../config/auth-config.model';
import { TranslationService } from '../../../core/services/lang.service';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslateModule, NgOptimizedImage],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  showPassword = signal(false);
  loginError = signal('');
  isLoading = signal(false);
  private destroy$ = new Subject<void>();

  // Getters for form controls to avoid repeated get() calls in template
  get emailControl(): AbstractControl | null {
    return this.loginForm?.get('email') || null;
  }

  get passwordControl(): AbstractControl | null {
    return this.loginForm?.get('password') || null;
  }

  // Computed signals for form validation states
  emailInvalid = computed(() => {
    const control = this.emailControl;
    return control ? control.invalid && control.touched : false;
  });

  passwordInvalid = computed(() => {
    const control = this.passwordControl;
    return control ? control.invalid && control.touched : false;
  });

  emailErrors = computed(() => {
    return this.emailControl?.errors || null;
  });

  passwordErrors = computed(() => {
    return this.passwordControl?.errors || null;
  });

  constructor(
    private fb: FormBuilder,
    private loginService: AuthService,
    private _Router: Router,
    private translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) {
    // const userColor = localStorage.getItem('UserColor');
    // const theme = localStorage.getItem('theme-mode');
    // if (userColor) {
    //   document.documentElement.style.setProperty(
    //     "--user-theme-color",
    //     userColor
    //   );
    // }

  }

  ngOnInit(): void {
    this.initForm();

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    this.loginForm = this.fb.group({
      email: [
        '',
        [Validators.required, Validators.email, Validators.maxLength(50)],
      ],
      password: [
        '',
        [
          Validators.required,
          // Validators.minLength(8),
          // Validators.maxLength(20),
          // Validators.pattern(
          //   /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/
          // ),
        ],
      ],
    });

    // Clear error message when form values change
    this.loginForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.clearError();
        this.cdr.markForCheck();
      });

    // Mark for check on status changes to update computed signals
    this.loginForm.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cdr.markForCheck();
      });
  }

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  clearError(): void {
    if (this.loginError()) {
      this.loginError.set('');
    }
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.loginError.set('');
      this.cdr.markForCheck();

      const loginData: ILogin = {
        email: this.emailControl?.value || '',
        password: this.passwordControl?.value || '',
      };

      this.loginService.login(loginData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.isLoading.set(false);
            this.cdr.markForCheck();
            this._Router.navigate(['/otp-verify']) ;
          },
          error: (err) => {
            this.isLoading.set(false);
            this.loginError.set(this.translationService.instant('LOGIN_ERROR'));
            this.cdr.markForCheck();
          },
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach((key) => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  goToTOTPLogin(): void {
    const email = this.emailControl?.value;
    if (email) {
      this._Router.navigate(['/totp-login'], {
        queryParams: { email: email }
      });
    } else {
      this._Router.navigate(['/totp-login']);
    }
  }
}
