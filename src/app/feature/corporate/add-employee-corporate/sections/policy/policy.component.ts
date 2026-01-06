import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from '../../../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { RoleService } from '../../../../role-feature/role.service';
import { ClassificationService } from '../../../../classification/classification.service';

export interface PolicyData {
  travelPolicy: string;
  classification: string;
  grade: string;
  role: string;
  canBookForOthers: boolean;
  doNotSendInvitation: boolean;
}

@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './policy.component.html',
  styleUrls: [
    './policy.component.css',
    '../../add-employee-corporate.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PolicyComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: PolicyData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<PolicyData>();
  @Output() validityChange = new EventEmitter<boolean>();

  @ViewChild('travelPolicySelect') travelPolicySelect!: SelectInputComponent;
  @ViewChild('classificationSelect')
  classificationSelect!: SelectInputComponent;
  @ViewChild('roleSelect') roleSelect!: SelectInputComponent;

  policyForm: FormGroup;

  travelPolicyOptions = [
    { label: 'Default Travel Policy', value: 'default' },
    { label: 'Executive Travel Policy', value: 'executive' },
    { label: 'Standard Travel Policy', value: 'standard' },
    { label: 'Budget Travel Policy', value: 'budget' },
  ];

  classificationOptions: SelectOption[] = [];
  roleOptions: SelectOption[] = [];
  gradeOptions: SelectOption[] = [];
  private rolesLoaded = false;
  private classificationsLoaded = false;
  private gradesLoaded = false;

  constructor(
    private fb: FormBuilder,
    private roleService: RoleService,
    private classificationService: ClassificationService,
    private cdr: ChangeDetectorRef
  ) {
    this.policyForm = this.createForm();

  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadClassifications();
    this.loadGrades();
    this.policyForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.policyForm.valid);
      });
  }

  private loadClassifications(): void {
    this.classificationService.getAllClassifications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.classificationOptions = response.data.map(
            (classification: any) => ({
              value: classification.id,
              label: classification.name,
            })
          );

          this.classificationsLoaded = true;
          this.patchFormIfReady();
        },
        error: () => {
          this.classificationOptions = [];
          this.classificationsLoaded = true;
          this.patchFormIfReady();
        },
      });
  }

  private loadGrades(): void {
    this.classificationService.getAllGrades()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.gradeOptions = response.data.map((grade: any) => ({
            value: grade.id,
            label: grade.name,
          }));
          this.gradesLoaded = true;
          this.patchFormIfReady();
        },
        error: () => {
          this.gradeOptions = [];
          this.gradesLoaded = true;
          this.patchFormIfReady();
        },
      });
  }

  private loadRoles(): void {
    this.roleService.getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          // Handle different response formats
          let roles = [];
          if (Array.isArray(response)) {
            roles = response;
          } else if (response && Array.isArray(response.data)) {
            roles = response.data;
          } else if (
            response &&
            response.roles &&
            Array.isArray(response.roles)
          ) {
            roles = response.roles;
          }

          this.roleOptions = roles.map((role: any) => ({
            value: role.id,
            label: role.name,
          }));

          this.rolesLoaded = true;
          this.patchFormIfReady();
        },
        error: () => {
          this.roleOptions = [];
          this.rolesLoaded = true;
          this.patchFormIfReady();
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private patchFormIfReady(): void {
    if (this.rolesLoaded && this.classificationsLoaded && this.gradesLoaded && this.initialData) {
      const gradeValue = this.initialData.grade;
      const classificationValue = this.initialData.classification;
      const roleValue = this.initialData.role;

      // Find matching options to ensure values exist and use their exact type/value
      const matchingGrade = this.gradeOptions.find(
        opt => Number(opt.value) === Number(gradeValue)
      );
      const matchingClassification = this.classificationOptions.find(
        (opt: SelectOption) => String(opt.value) === String(classificationValue)
      );
      const matchingRole = this.roleOptions.find(
        opt => String(opt.value) === String(roleValue)
      );

      this.policyForm.patchValue({
        travelPolicy: this.initialData.travelPolicy || '',
        classification: matchingClassification ? matchingClassification.value : classificationValue,
        grade: matchingGrade ? matchingGrade.value : gradeValue,
        role: matchingRole ? matchingRole.value : roleValue,
        canBookForOthers: this.initialData.canBookForOthers || false,
        doNotSendInvitation: this.initialData.doNotSendInvitation || false
      }, { emitEvent: false });

      // Manually set grade value after a short delay to ensure the select component is ready
      if (matchingGrade) {
        setTimeout(() => {
          this.policyForm.get('grade')?.setValue(matchingGrade.value, { emitEvent: false });
          this.cdr.markForCheck();
        }, 100);
      }
      this.cdr.markForCheck();
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      travelPolicy: [''],
      classification: [''],
      grade: [''],
      role: [''],
      canBookForOthers: [false],
      doNotSendInvitation: [false],
    });
  }

  getFormData(): PolicyData {
    return this.policyForm.value;
  }

  isFormValid(): boolean {
    return this.policyForm.valid;
  }

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.policyForm.markAllAsTouched();

    // Manually mark select inputs as touched
    if (this.travelPolicySelect) {
      this.travelPolicySelect.markAsTouched();
    }
    if (this.classificationSelect) {
      this.classificationSelect.markAsTouched();
    }
    if (this.roleSelect) {
      this.roleSelect.markAsTouched();
    }
  }
}
