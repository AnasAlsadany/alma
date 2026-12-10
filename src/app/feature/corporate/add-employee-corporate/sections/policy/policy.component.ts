import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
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
import { extractApiList } from '../../../services/employee.service';
import { TravelPoliciesService } from '../../../../travel-managment/travel-policy-feature/services/api/travel-policies.service';
import type { TravelPolicyListItem } from '../../../../travel-managment/travel-policy-feature/services/models/travel-policy-api.model';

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
export class PolicyComponent implements OnInit, OnChanges, OnDestroy {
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

  travelPolicyOptions: SelectOption[] = [];
  private travelPolicies: TravelPolicyListItem[] = [];

  classificationOptions: SelectOption[] = [];
  roleOptions: SelectOption[] = [];
  gradeOptions: SelectOption[] = [];
  private rolesLoaded = false;
  private classificationsLoaded = false;
  private gradesLoaded = false;
  private policiesLoaded = false;

  constructor(
    private fb: FormBuilder,
    private roleService: RoleService,
    private classificationService: ClassificationService,
    private travelPoliciesService: TravelPoliciesService,
    private cdr: ChangeDetectorRef
  ) {
    this.policyForm = this.createForm();

  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadClassifications();
    this.loadGrades();
    this.loadTravelPolicies();
    this.policyForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.policyForm.valid);
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData']?.currentValue) {
      this.patchFormIfReady();
    }
  }

  private loadTravelPolicies(): void {
    this.travelPoliciesService
      .getForDropdown()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.travelPolicies = extractApiList<TravelPolicyListItem>(response).filter(
            (policy) => policy?.name,
          );
          this.travelPolicyOptions = this.travelPolicies.map((policy) => ({
            value: policy.id,
            label: policy.name,
          }));
          this.policiesLoaded = true;
          this.patchFormIfReady();
          this.cdr.detectChanges();
        },
        error: () => {
          this.travelPolicies = [];
          this.travelPolicyOptions = [];
          this.policiesLoaded = true;
          this.patchFormIfReady();
          this.cdr.detectChanges();
        },
      });
  }

  private loadClassifications(): void {
    this.classificationService.getAllClassifications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.classificationOptions = extractApiList(response).map(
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
          this.gradeOptions = extractApiList(response).map((grade: any) => ({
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

  private resolveTravelPolicyName(raw: string | number | null | undefined): string {
    if (raw == null || raw === '') {
      return '';
    }

    const byId = this.travelPolicies.find((policy) => String(policy.id) === String(raw));
    if (byId) {
      return String(byId.id);
    }

    const byName = this.travelPolicies.find((policy) => policy.name === String(raw));
    return byName ? String(byName.id) : '';
  }

  private listsReady(): boolean {
    return this.rolesLoaded && this.classificationsLoaded && this.gradesLoaded && this.policiesLoaded;
  }

  private patchFormIfReady(): void {
    if (this.listsReady() && this.initialData) {
      const gradeValue = this.initialData.grade;
      const classificationValue = this.initialData.classification;
      const roleValue = this.initialData.role;
      const travelPolicyName = this.resolveTravelPolicyName(this.initialData.travelPolicy);

      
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
        travelPolicy: travelPolicyName,
        classification: matchingClassification ? matchingClassification.value : classificationValue,
        grade: matchingGrade ? matchingGrade.value : gradeValue,
        role: matchingRole ? matchingRole.value : roleValue,
        canBookForOthers: this.initialData.canBookForOthers || false,
        doNotSendInvitation: this.initialData.doNotSendInvitation || false
      }, { emitEvent: false });

      setTimeout(() => {
        this.policyForm.get('travelPolicy')?.setValue(travelPolicyName, { emitEvent: false });
        if (matchingClassification) {
          this.policyForm.get('classification')?.setValue(matchingClassification.value, {
            emitEvent: false,
          });
        }
        if (matchingGrade) {
          this.policyForm.get('grade')?.setValue(matchingGrade.value, { emitEvent: false });
        }
        if (matchingRole) {
          this.policyForm.get('role')?.setValue(matchingRole.value, { emitEvent: false });
        }
        this.cdr.markForCheck();
      }, 100);

      this.cdr.markForCheck();
      this.validityChange.emit(this.policyForm.valid);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      travelPolicy: [''],
      classification: ['', [Validators.required]],
      grade: [''],
      role: ['', [Validators.required]],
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

  
  public markAllFieldsAsTouched(): void {
    this.policyForm.markAllAsTouched();

    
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

  
  public patchFormWithData(data: PolicyData): void {
    this.initialData = data;
    if (this.listsReady()) {
      this.patchFormIfReady();
    } else {
      setTimeout(() => {
        if (this.listsReady()) {
          this.patchFormIfReady();
        }
      }, 500);
    }
  }
}
