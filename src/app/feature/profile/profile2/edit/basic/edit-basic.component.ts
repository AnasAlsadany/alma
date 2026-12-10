import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
} from '@angular/forms';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { GlobalService } from '../../../../../core/services/global.service';
import { TranslateModule } from '@ngx-translate/core';
import { ProfileService } from '../../../profile.service';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { TranslationService } from '../../../../../core/services/lang.service';
import { AuthService } from '../../../../../feature/Auth/auth.service';
import { switchMap } from 'rxjs';
@Component({
  selector: 'app-edit-basic',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    TranslateModule,
  ],
  templateUrl: './edit-basic.component.html',
  styleUrl: './edit-basic.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditBasicComponent implements OnInit {
  @Input() basicDetails?: any;
  @Input() isMember: boolean = false;
  @Input() relationIn?: string = '';
  @Output() dataToParent = new EventEmitter<any>();
  @Output() cancelEdit = new EventEmitter<void>();
  @Output() dataUpdated = new EventEmitter<void>();
  basicForm!: FormGroup;
  relation = new FormControl('', [
    Validators.required,
    Validators.minLength(3),
  ]);
  titleOptions = signal<SelectOption[]>([]);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly globalService = inject(GlobalService);
  private readonly profileService = inject(ProfileService);
  private readonly snackService = inject(SnackbarService);
  private readonly translationService = inject(TranslationService);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  genderOptions: SelectOption[] = [
    { value: 'male', label: 'male' },
    { value: 'female', label: 'female' },
  ];
  ngOnInit() {
    this.globalService.getTitle().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (titles: any) => {
        this.titleOptions.set(titles.map((title: any) => ({
          value: title.id,
          label: title.name,
        })));
        this.cdr.markForCheck();
      },
    });
    this.initializeForm();
  }
  getTitleName(id: number): string {
    return this.titleOptions().find((title: any) => title.value === id)?.label || '';
  }
  initializeForm() {
    this.basicForm = this.fb.group({
      title: [this.basicDetails?.profile?.title_id || 1, [Validators.required]],
      firstName: [
        this.basicDetails?.profile?.first_name || '',
        [Validators.required, Validators.minLength(2)],
      ],
      middleName: [
        this.basicDetails?.profile?.middle_name || '',
        [Validators.required, Validators.minLength(2)],
      ],
      lastName: [
        this.basicDetails?.profile?.last_name || '',
        [Validators.required, Validators.minLength(2)],
      ],
      gender: [this.basicDetails?.profile?.gender || 'male', [Validators.required]],
      dateOfBirth: [
        this.parseDate(this.basicDetails?.profile?.date_of_birth || '') ||
        new Date('2025/02/10'),
        [Validators.required],
      ],
    });
  }
  formatDate(date: string | Date): string {
    if (!date) return '';
    if (date instanceof Date) {
      return date.toISOString().split('T')[0];
    }
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy}`;
  }
  parseDate(dateString: string): Date | null {
    if (!dateString) return null;
    const date = new Date(dateString.split('/').reverse().join('-'));
    return isNaN(date.getTime()) ? null : date;
  }
  cancelEditAction() {
    this.cancelEdit.emit();
  }
  updateBasicDetails() {
    if (this.basicForm.valid) {
      const formData = this.basicForm.value;
      if (this.isMember) {
        const basicData = {
          completionPercentage: 0,
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          gender: formData.gender,
          dateOfBirth: this.formatDate(formData.dateOfBirth),
          title: this.getTitleName(formData.title),
          role: formData.role || ''
        };
        this.dataToParent.emit(basicData);
        return;
      }
      const profileData = {
        "first_name": formData.firstName,
        "middle_name": formData.middleName,
        "last_name": formData.lastName,
        "gender": formData.gender,
        "date_of_birth": this.formatDate(formData.dateOfBirth),
        "title_id": formData.title,
      }
      this.profileService.updateStaffProfile(profileData).pipe(
        switchMap((data: any) => {
          return this.profileService.getProfile().pipe(
            takeUntilDestroyed(this.destroyRef)
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      ).subscribe({
        next: (profileResponse: any) => {
          this.snackService.success('Basic details updated successfully!');
          if (profileResponse?.user || profileResponse?.data?.user) {
            const updatedUser = profileResponse.user || profileResponse.data.user;
            const currentUser = this.authService.getCurrentUser();
            if (currentUser && updatedUser) {
              const fullName = `${updatedUser.first_name || ''} ${updatedUser.middle_name || ''} ${updatedUser.last_name || ''}`.trim() || updatedUser.name || currentUser.name;
              const updatedUserData = {
                ...currentUser,
                name: fullName
              };
              this.authService.setLoggedInUser(updatedUserData);
              this.cdr.markForCheck();
            }
          }
          this.dataUpdated.emit();
          this.cancelEdit.emit();
        },
        error: (error) => {
          console.error('Error updating basic details:', error);
          this.snackService.error('Failed to update basic details. Please try again.');
        }
      });
    } else {
      this.basicForm.markAllAsTouched();
      const errors = this.getFormErrors();
      this.snackService.error(errors.join('\n'));
    }
  }
  getFormErrors(): string[] {
    const errors: string[] = [];
    const form = this.basicForm;
    Object.keys(form.controls).forEach((key) => {
      const control = form.get(key);
      if (control && control.errors && control.touched) {
        if (control.errors['required']) {
          errors.push(`${this.getFieldDisplayName(key)} is required`);
        } else if (control.errors['minlength']) {
          errors.push(
            `${this.getFieldDisplayName(key)} must be at least ${control.errors['minlength'].requiredLength
            } characters`
          );
        }
      }
    });
    return errors;
  }
  getFieldDisplayName(key: string): string {
    const displayNames: { [key: string]: string } = {
      title: this.translationService.instant('TITLE'),
      firstName: this.translationService.instant('FIRST_NAME'),
      middleName: this.translationService.instant('MIDDLE_NAME'),
      lastName: this.translationService.instant('LAST_NAME'),
      gender: this.translationService.instant('GENDER'),
      dateOfBirth: this.translationService.instant('DATE_OF_BIRTH'),
    };
    return displayNames[key] || key;
  }
  hasError(fieldName: string): boolean {
    const field = this.basicForm.get(fieldName);
    return !!(field && field.errors && field.touched);
  }
  getErrorMessage(fieldName: string): string {
    const field = this.basicForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} ${this.translationService.instant('IS_REQUIRED')}`;
      } else if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} ${this.translationService.instant('MUST_BE_AT_LEAST')} ${field.errors['minlength'].requiredLength
          } characters`;
      }
    }
    return '';
  }
  getRelationErrorMessage(): string {
    if (this.relation.errors && this.relation.touched) {
      if (this.relation.errors['required']) {
        return 'Relation is required';
      } else if (this.relation.errors['minlength']) {
        return `Relation must be at least ${this.relation.errors['minlength'].requiredLength} characters`;
      }
    }
    return '';
  }
}
