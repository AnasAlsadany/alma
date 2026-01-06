import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { secrite } from '../../interfaces/profile.interface';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { ProfileService } from '../../../profile.service';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../../core/services/lang.service';
import { Subject, takeUntil } from 'rxjs';

// interface secrite{

// }

@Component({
  selector: 'app-password',
  standalone: true,
  imports: [ReactiveFormsModule, InputTextComponent, TranslateModule],
  templateUrl: './password.component.html',
  styleUrl: './password.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordComponent implements OnDestroy {
  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private snackService: SnackbarService,
    private translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) { }

  // @Input() data!:secrite
  @Output() dataToParent = new EventEmitter<any>();
  @Output() cancelEdit = new EventEmitter<any>();
  @Output() dataUpdated = new EventEmitter<void>();


  passForm!: FormGroup;

  password: string = ''
  showNewPassword = signal(false);
  showConfirmPassword = signal(false);
  showOldPassword = signal(false);
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.initializeForm()
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initializeForm() {
    this.passForm = this.fb.group({
      newPass: ['', [Validators.required, Validators.minLength(8), Validators.pattern('^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).+$')]],
      confirmPass: ['', [Validators.required]],
      oldPass: ['', [Validators.required]]

    }, { validators: this.passwordMatchValidator })
  }
  passwordMatchValidator(formGroup: FormGroup) {
    const newPass = formGroup.get('newPass')?.value;
    const confirmPass = formGroup.get('confirmPass')?.value;
    const oldPass = formGroup.get('oldPass')?.value;
    return newPass === confirmPass ? null : { passwordMismatch: true };
  }



  cancelEditAction() {
    // this.passForm.patchValue(this.originalDetails);
    //  ('Edit cancelled, form reset');
    this.cancelEdit.emit();
  }

  updatePass() {
    if (this.passForm.valid) {
      const formData = this.passForm.value;
      const passwordData = {
        old_password: formData.oldPass,
        new_password: formData.newPass,
        new_password_confirmation: formData.confirmPass
      };

      this.profileService.updateStaffPassword(passwordData).pipe(takeUntil(this.destroy$)).subscribe({
        next: (data: any) => {
          this.snackService.success(this.translationService.instant('PASSWORD_UPDATED_SUCCESSFULLY'));
          this.dataUpdated.emit(); // Emit event to reload data
          this.cancelEdit.emit();
        },
        error: (error) => {
          console.error(this.translationService.instant('ERROR_UPDATING_PASSWORD'), error);
          this.snackService.error(error.error.message);
        }
      });
    } else {
      this.passForm.markAllAsTouched();
      const errors = this.getFormErrors();
    }
  }

  getFormErrors(): string[] {
    const errors: string[] = [];
    const form = this.passForm;

    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      if (control && control.errors && control.touched) {
        if (control.errors['required']) {
          errors.push(`${this.getFieldDisplayName(key)} ${this.translationService.instant('IS_REQUIRED')}`);
        } else if (control.errors['minlength']) {
          errors.push(`${this.getFieldDisplayName(key)} ${this.translationService.instant('MUST_BE_AT_LEAST')} ${control.errors['minlength'].requiredLength} ${this.translationService.instant('CHARACTERS')}`);
        } else if (control.errors['pattern']) {
          errors.push(`${this.getFieldDisplayName(key)} ${this.translationService.instant('MUST_INCLUDE')} ${this.translationService.instant('ONE_UPPERCASE_LETTER')} ${this.translationService.instant('ONE_LOWERCASE_LETTER')} ${this.translationService.instant('ONE_DIGIT')}`);
        }
      }
    });
    if (form.errors?.['passwordMismatch'] && form.get('confirmPass')?.touched) {
      errors.push(this.translationService.instant('PASSWORD_MISMATCH'));
    }

    return errors;
  }
  getErrorMessage(fieldName: string): string {
    const field = this.passForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (fieldName === 'oldPass') {
        return this.translationService.instant('CURRENT_PASSWORD') + ' ' + this.translationService.instant('IS_REQUIRED');
      }
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} ${this.translationService.instant('IS_REQUIRED')}`;
      } else if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} ${this.translationService.instant('MUST_BE_AT_LEAST')} ${field.errors['minlength'].requiredLength} ${this.translationService.instant('CHARACTERS')}`;
      } else if (field.errors['pattern']) {
        return `${this.getFieldDisplayName(fieldName)} ${this.translationService.instant('MUST_INCLUDE')} ${this.translationService.instant('ONE_UPPERCASE_LETTER')} ${this.translationService.instant('ONE_LOWERCASE_LETTER')} ${this.translationService.instant('ONE_DIGIT')}`;
      } else if (this.passForm.errors?.['passwordMismatch']) {
        return this.translationService.instant('PASSWORD_MISMATCH');
      }
    }

    return '';
  }
  isConfirm() {
    if (this.passForm.get('newPass')?.valid && this.passForm.get('confirmPass')?.valid && this.passForm.errors?.['passwordMismatch']) {
      return this.translationService.instant('PASSWORD_MISMATCH');
    }
    return ''
  }
  getFieldDisplayName(key: string): string {
    const displayNames: { [key: string]: string } = {
      oldPass: this.translationService.instant('CURRENT_PASSWORD'),
      newPass: this.translationService.instant('NEW_PASSWORD'),
      confirmPass: this.translationService.instant('ENTER_CONFIRM_PASSWORD'),
    }

    return displayNames[key] || key;
  }

  toggleNewPasswordVisibility() {
    this.showNewPassword.update(v => !v);
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword.update(v => !v);
  }

  toggleOldPasswordVisibility() {
    this.showOldPassword.update(v => !v);
  }

  hasError(fieldName: string): boolean {
    const field = this.passForm.get(fieldName);
    return !!(field && field.errors && field.touched);
  }
}
