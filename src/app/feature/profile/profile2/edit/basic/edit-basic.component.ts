import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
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
import { Subject, takeUntil, switchMap } from 'rxjs';
import { Basic } from '../../interfaces/profile.interface';

@Component({
  selector: 'app-edit-basic',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    TranslateModule,
  ],
  templateUrl: './edit-basic.component.html',
  styleUrl: './edit-basic.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditBasicComponent implements OnInit, OnDestroy {
  @Input() basicDetails?: any; // Keep as any because it usually receives the full res object from profile2
  @Input() isMember: boolean = false;
  @Input() relationIn?: string = '';
  @Output() dataToParent = new EventEmitter<any>();
  @Output() sendRelation = new EventEmitter<string>();
  @Output() cancelEdit = new EventEmitter<void>();
  @Output() dataUpdated = new EventEmitter<void>();

  basicForm!: FormGroup;
  relation = new FormControl('', [
    Validators.required,
    Validators.minLength(3),
  ]);

  titleOptions = signal<SelectOption[]>([]);
  private destroy$ = new Subject<void>();

  genderOptions: SelectOption[] = [
    { value: 'male', label: 'male' },
    { value: 'female', label: 'female' },
  ];

  constructor(
    private fb: FormBuilder,
    private globalService: GlobalService,
    private profileService: ProfileService,
    private snackService: SnackbarService,
    private translationService: TranslationService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.globalService.getTitle().pipe(takeUntil(this.destroy$)).subscribe({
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

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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
      return date.toISOString().split('T')[0]; // YYYY-MM-DD format
    }

    const d = new Date(date);
    if (isNaN(d.getTime())) return '';

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy}`; // YYYY-MM-DD format for API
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

      // If this is a member component, emit data to parent instead of making API call
      if (this.isMember) {
        const basicData = {
          completionPercentage: 0,
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          gender: formData.gender,
          dateOfBirth: this.formatDate(formData.dateOfBirth),
          title: this.getTitleName(formData.title), // Convert title ID to title name
          role: formData.role || ''
        };
        this.dataToParent.emit(basicData);
        return;
      }

      // Original API call logic for non-member components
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
          // After successful update, fetch the updated profile to get the latest user data
          return this.profileService.getProfile().pipe(
            takeUntil(this.destroy$)
          );
        }),
        takeUntil(this.destroy$)
      ).subscribe({
        next: (profileResponse: any) => {
          this.snackService.success('Basic details updated successfully!');

          // Update AuthService with new user name from the updated profile
          if (profileResponse?.user || profileResponse?.data?.user) {
            const updatedUser = profileResponse.user || profileResponse.data.user;
            const currentUser = this.authService.getCurrentUser();

            if (currentUser && updatedUser) {
              // Build the full name from first, middle, and last name
              const fullName = `${updatedUser.first_name || ''} ${updatedUser.middle_name || ''} ${updatedUser.last_name || ''}`.trim() || updatedUser.name || currentUser.name;

              const updatedUserData = {
                ...currentUser,
                name: fullName
              };
              this.authService.setLoggedInUser(updatedUserData);

              // Trigger change detection in the component to update the header
              this.cdr.markForCheck();
            }
          }

          this.dataUpdated.emit(); // Emit event to reload data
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

  updateRelation() {
    if (this.relation.valid) {
      this.sendRelation.emit(this.relation.value || '');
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
