import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PhoneInputComponent } from '../../../../../shared/components/inputs/phone-input/phone-input.component';
import { GlobalService } from '../../../../../core/services/global.service';
import { UserApprovedTravelers, normalizeApprovedTravelers } from '../../../models/employee.enums';

export interface BasicDetailsData {
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: Date | string;
  mobileNumber: string;
  workEmail: string;
  employeeCode: string;
  branchCode: string;
  gender: string;
  nationality: string;
  contractType: string;
  approvedTravelers: string;
}

interface ApprovedTravelersOption {
  value: string;
  labelKey: string;
}

@Component({
  selector: 'app-basic-details',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
    PhoneInputComponent,
  ],
  templateUrl: './basic-details.component.html',
  styleUrls: [
    './basic-details.component.css',
    '../../add-employee-corporate.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BasicDetailsComponent implements OnInit, OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: BasicDetailsData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<BasicDetailsData>();
  @Output() validityChange = new EventEmitter<boolean>();

  @ViewChild('titleSelect') titleSelect!: SelectInputComponent;
  @ViewChild('genderSelect') genderSelect!: SelectInputComponent;
  @ViewChild('nationalitySelect') nationalitySelect!: SelectInputComponent;
  @ViewChild('contractTypeSelect') contractTypeSelect!: SelectInputComponent;
  @ViewChild('approvedTravelersSelect') approvedTravelersSelect!: SelectInputComponent;

  basicDetailsForm: FormGroup;

  titleOptions = [];
  contractTypeOptions: SelectOption[] = [];
  approvedTravelersOptions: SelectOption[] = [];
  private readonly allApprovedTravelersOptions: ApprovedTravelersOption[] = [
    { value: UserApprovedTravelers.Self, labelKey: 'STAFF.APPROVED_TRAVELERS_SELF' },
    { value: UserApprovedTravelers.SelfSpouse, labelKey: 'STAFF.APPROVED_TRAVELERS_SELF_SPOUSE' },
    { value: UserApprovedTravelers.SelfSpouseOneChild, labelKey: 'STAFF.APPROVED_TRAVELERS_SELF_SPOUSE_1_CHILD' },
    { value: UserApprovedTravelers.SelfSpouseTwoChildren, labelKey: 'STAFF.APPROVED_TRAVELERS_SELF_SPOUSE_2_CHILDREN' },
  ];

  genderOptions = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  nationalityOptions = [
    { label: 'Saudi Arabia', value: 'Saudi Arabia' },
    { label: 'United States', value: 'United States' },
    { label: 'United Kingdom', value: 'United Kingdom' },
    { label: 'Canada', value: 'Canada' },
    { label: 'Australia', value: 'Australia' },
    { label: 'Germany', value: 'Germany' },
    { label: 'France', value: 'France' },
    { label: 'India', value: 'India' },
    { label: 'Pakistan', value: 'Pakistan' },
    { label: 'Egypt', value: 'Egypt' },
  ];

  constructor(
    private fb: FormBuilder,
    private globalService: GlobalService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    this.basicDetailsForm = this.createForm();
  }
  getTitles() {
    this.globalService.getTitle()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (titles: any) => {
          
          let titlesArray = [];
          if (titles && Array.isArray(titles)) {
            titlesArray = titles;
          } else if (titles && titles.data && Array.isArray(titles.data)) {
            titlesArray = titles.data;
          } else {
            return;
          }

          this.titleOptions = titlesArray.map((title: any) => ({
            value: title.id,
            label: title.name,
          }));

          
          if (this.initialData) {
            this.applyInitialData(this.initialData);
          }
        },
        error: () => {
          
          this.titleOptions = [];
          if (this.initialData) {
            this.applyInitialData(this.initialData);
          }
        }
      });
  }

  ngOnInit(): void {
    this.getTitles();
    this.buildTranslatedSelectOptions();
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.buildTranslatedSelectOptions());

    this.basicDetailsForm.get('contractType')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((contractType) => this.onContractTypeChange(contractType));

    this.basicDetailsForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.basicDetailsForm.valid);
      });
  }

  private buildTranslatedSelectOptions(): void {
    this.contractTypeOptions = [
      {
        value: 'single',
        label: this.translate.instant('STAFF.CONTRACT_TYPE_SINGLE'),
      },
      {
        value: 'family',
        label: this.translate.instant('STAFF.CONTRACT_TYPE_FAMILY'),
      },
    ];

    this.updateApprovedTravelersOptions(
      this.basicDetailsForm.get('contractType')?.value
    );
  }

  private onContractTypeChange(contractType: string): void {
    this.updateApprovedTravelersOptions(contractType);

    if (contractType === 'single') {
      this.basicDetailsForm.patchValue(
        { approvedTravelers: UserApprovedTravelers.Self },
        { emitEvent: false }
      );
    }
  }

  private updateApprovedTravelersOptions(contractType?: string): void {
    const options =
      contractType === 'single'
        ? this.allApprovedTravelersOptions.filter(
            (option) => option.value === UserApprovedTravelers.Self
          )
        : this.allApprovedTravelersOptions;

    this.approvedTravelersOptions = options.map((option) => ({
      value: option.value,
      label: this.translate.instant(option.labelKey),
    }));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      if (this.titleOptions.length > 0) {
        this.applyInitialData(this.initialData);
      }
    }
  }

  private applyInitialData(data: BasicDetailsData): void {
    this.updateApprovedTravelersOptions(data.contractType);
    this.basicDetailsForm.patchValue(
      {
        ...data,
        approvedTravelers: normalizeApprovedTravelers(data.approvedTravelers),
      },
      { emitEvent: false }
    );
    this.basicDetailsForm.markAsTouched();
    this.dataChange.emit(this.basicDetailsForm.value);
    this.validityChange.emit(this.basicDetailsForm.valid);
    this.cdr.markForCheck();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      middleName: [''],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      dateOfBirth: [new Date(1999, 0, 1), Validators.required],
      mobileNumber: ['', Validators.required],
      workEmail: ['', [Validators.required, Validators.email]],
      employeeCode: ['', Validators.required],
      branchCode: ['', Validators.required],
      gender: ['', Validators.required],
      nationality: ['', Validators.required],
      contractType: ['', Validators.required],
      approvedTravelers: ['', Validators.required],
    });
  }

  getFormData(): BasicDetailsData {
    return this.basicDetailsForm.value;
  }

  isFormValid(): boolean {
    return this.basicDetailsForm.valid;
  }

  
  public patchFormWithData(data: BasicDetailsData): void {
    if (this.titleOptions.length > 0) {
      this.applyInitialData(data);
    } else {
      setTimeout(() => {
        if (this.titleOptions.length > 0) {
          this.applyInitialData(data);
        }
      }, 500);
    }
  }

  
  public getCurrentFormState(): any {
    return {
      formValue: this.basicDetailsForm.value,
      formValid: this.basicDetailsForm.valid,
      formTouched: this.basicDetailsForm.touched,
      formDirty: this.basicDetailsForm.dirty,
      initialData: this.initialData,
      titleOptions: this.titleOptions
    };
  }

  
  public markAllFieldsAsTouched(): void {
    this.basicDetailsForm.markAllAsTouched();

    
    if (this.titleSelect) {
      this.titleSelect.markAsTouched();
    }
    if (this.genderSelect) {
      this.genderSelect.markAsTouched();
    }
    if (this.nationalitySelect) {
      this.nationalitySelect.markAsTouched();
    }
    if (this.contractTypeSelect) {
      this.contractTypeSelect.markAsTouched();
    }
    if (this.approvedTravelersSelect) {
      this.approvedTravelersSelect.markAsTouched();
    }
  }

}
