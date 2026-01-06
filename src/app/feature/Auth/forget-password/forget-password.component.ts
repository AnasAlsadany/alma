import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { TranslationService } from '../../../core/services/lang.service';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, NgOptimizedImage],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.css'  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgetPasswordComponent implements OnInit, OnDestroy {
  resetForm!: FormGroup;
  errorMessage = signal('');
  private destroy$ = new Subject<void>();

  // Getter for email control to avoid repeated get() calls
  get emailControl(): AbstractControl | null {
    return this.resetForm?.get('email') || null;
  }

  // Computed signal for email validation state
  emailInvalid = computed(() => {
    const control = this.emailControl;
    return control ? control.invalid && control.touched : false;
  });

  emailErrors = computed(() => {
    return this.emailControl?.errors || null;
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    this.resetForm = this.fb.group({
      email: [
        '',
        [Validators.required, Validators.email, Validators.maxLength(50)],
      ],
    });

    // Mark for check on status changes to update computed signals
    this.resetForm.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cdr.markForCheck();
      });
  }

  onSubmit(): void {
    if (this.resetForm.valid) {
      this.authService.forgetPassword(this.emailControl?.value || '')
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.router.navigate(['/otp-verify']);
          },
          error: (error) => {
            this.errorMessage.set(error.error?.message || this.translationService.instant('FORGET_PASSWORD.ERROR_MESSAGE'));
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
}
