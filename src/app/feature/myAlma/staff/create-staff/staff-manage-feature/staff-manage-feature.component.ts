import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SelectInputComponent } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from '../../../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { StaffService } from '../../services/staff.service';
import { CorporateService } from '../../../../corporate/corporate.service';

export interface StaffManagement {
  corporates: string[];
  role: string;
  roleId: string;
  skipInvitationEmail: boolean;
}

@Component({
  selector: 'app-staff-manage-feature',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SelectInputComponent,
    CheckboxInputComponent,
    TranslateModule,
  ],
  templateUrl: './staff-manage-feature.component.html',
  styleUrls: [
    './staff-manage-feature.component.css',
    '../create-staff.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.Default,
})
export class StaffManageFeatureComponent implements OnInit, OnChanges {
  @Input() initialData: Partial<StaffManagement> = {};
  @Output() dataChange = new EventEmitter<StaffManagement>();
  @Output() formValid = new EventEmitter<boolean>();

  managementForm: FormGroup;

  corporateOptions: any = [];

  roleOptions: any = [];

  constructor(
    private fb: FormBuilder,
    private translate: TranslateService,
    private staffService: StaffService,
    private corporateService: CorporateService
  ) {
    this.managementForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadCorporates();
    this.managementForm.valueChanges.subscribe((value) => {
      // Remove duplicates from corporates array if any
      if (value.corporates && Array.isArray(value.corporates)) {
        const uniqueCorporates = [...new Set(value.corporates)];
        if (uniqueCorporates.length !== value.corporates.length) {
          this.managementForm.patchValue({
            corporates: uniqueCorporates
          }, { emitEvent: false });
        }
      }
      this.emitData();
    });

    // Initial emit
    this.emitData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData']) {
      this.updateFormWithInitialData();
    }
  }

  private loadRoles(): void {
    this.staffService.getRoles().subscribe({
      next: (roles: any) => {
        // Handle different possible response structures
        let rolesData = [];
        if (roles && roles.data) {
          rolesData = roles.data;
        } else if (Array.isArray(roles)) {
          rolesData = roles;
        }

        this.roleOptions = rolesData.map((role: any) => ({
          value: role.id,
          label: role.name,
          disabled: false,
          group: '',
        }));
        // Update form with initial data after roles are loaded
        this.updateFormWithInitialData();
      },

    });
  }

  private loadCorporates(): void {
    this.corporateService.getAllCorporates().subscribe((corporates) => {
      this.corporateOptions = corporates.data.map((corporate: any) => ({
        value: corporate.user_id,
        label: corporate.name,
      }));
      // Update form with initial data after corporates are loaded
      this.updateFormWithInitialData();
    });
  }

  private updateFormWithInitialData(): void {
    const formData = { ...this.initialData };


    if (formData.role) {
      formData.role = String(formData.role);
    }

    if (formData.corporates && Array.isArray(formData.corporates)) {
      formData.corporates = formData.corporates.map(corp => corp);
    }


    this.managementForm.patchValue(formData);
  }

  private createForm(): FormGroup {
    return this.fb.group({
      // corporates: [[], [Validators.required, this.minLengthValidator(1), this.noDuplicatesValidator()]],
      corporates: [[], this.noDuplicatesValidator()],
      role: ['', Validators.required],
      skipInvitationEmail: [false],
    });
  }

  private minLengthValidator(minLength: number) {
    return (control: any) => {
      if (
        control.value &&
        Array.isArray(control.value) &&
        control.value.length < minLength
      ) {
        return {
          minLength: {
            requiredLength: minLength,
            actualLength: control.value.length,
          },
        };
      }
      return null;
    };
  }

  private noDuplicatesValidator() {
    return (control: any) => {
      if (control.value && Array.isArray(control.value)) {
        const uniqueValues = [...new Set(control.value)];
        if (uniqueValues.length !== control.value.length) {
          return { duplicates: true };
        }
      }
      return null;
    };
  }

  private emitData(): void {
    const formData = this.managementForm.value;
    this.dataChange.emit(formData);
    this.formValid.emit(this.managementForm.valid);
  }

  getFieldError(fieldName: string): string {
    const field = this.managementForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return this.translate.instant('STAFF.VALIDATION.REQUIRED');
      }
      if (field.errors['minLength']) {
        return this.translate.instant('STAFF.VALIDATION.MIN_LENGTH', {
          min: field.errors['minLength'].requiredLength,
        });
      }
      if (field.errors['duplicates']) {
        return this.translate.instant('STAFF.VALIDATION.DUPLICATES_NOT_ALLOWED');
      }
    }
    return '';
  }

  markAllFieldsAsTouched(): void {
    this.managementForm.markAllAsTouched();
  }
}
