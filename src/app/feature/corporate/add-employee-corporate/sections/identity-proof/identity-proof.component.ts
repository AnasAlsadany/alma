import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormArray,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { RadioInputComponent } from '../../../../../shared/components/inputs/radio-input/radio-input.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';

export interface IdentityProofData {
  identityProofs: {
    documentType: string;
    name: string;
    documentNumber: string;
    expiryDate: Date | string;
    issueDate: Date | string;
    saudiNational: boolean;
    
    nationalIdName?: string;
    nationalIdNumber?: string;
    nationalIdExpiryDate?: Date | string;
    nationalIdIssueDate?: Date | string;
    
    iqamaName?: string;
    iqamaNumber?: string;
    iqamaExpiryDate?: Date | string;
    iqamaIssueDate?: Date | string;
  }[];
}

@Component({
  selector: 'app-identity-proof',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './identity-proof.component.html',
  styleUrls: [
    './identity-proof.component.css',
    '../../add-employee-corporate.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IdentityProofComponent implements OnInit, OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: IdentityProofData | null = null;
  @Input() isEditMode: boolean = false;
  @Input() nationality: string = '';
  @Output() dataChange = new EventEmitter<IdentityProofData>();
  @Output() validityChange = new EventEmitter<boolean>();

  identityProofForm: FormGroup;

  
  documentTypeOptions = [{ label: 'Passport', value: 'passport' }];

  constructor(
    private fb: FormBuilder,
    private translateService: TranslateService,
    private cdr: ChangeDetectorRef,
  ) {
    this.identityProofForm = this.createForm();
  }

  ngOnInit(): void {
    this.identityProofForm = this.createForm();
    this.updateDocumentTypeOptions();

    if (this.initialData && this.initialData.identityProofs) {
      const identityProofsArray = this.identityProofForm.get(
        'identityProofs'
      ) as FormArray;
      identityProofsArray.clear();

      this.initialData.identityProofs.forEach((proof) => {
        identityProofsArray.push(this.createIdentityProofFormGroup(proof));
      });
    }

    this.updateValidators(this.nationality === 'Saudi Arabia');

    this.identityProofForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.identityProofForm.valid);
      });

    this.identityProofForm.events
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.cdr.markForCheck());

    this.translateService.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.cdr.markForCheck());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['nationality'] && !changes['nationality'].firstChange) {
      this.updateDocumentTypeOptions();
      this.updateValidators(this.nationality === 'Saudi Arabia');
      
      this.identityProofsArray.controls.forEach((control) => {
        control.get('documentType')?.setValue('passport');
      });
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      identityProofs: this.fb.array([this.createIdentityProofFormGroup()]),
    });
  }

  private createIdentityProofFormGroup(data?: any): FormGroup {
    return this.fb.group({
      documentType: [data?.documentType || 'passport'],
      name: [data?.name || '', [Validators.required, Validators.minLength(2)]],
      documentNumber: [
        data?.documentNumber || '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z0-9]{1,10}$/),
          Validators.maxLength(10),
        ],
      ],
      expiryDate: [
        data?.expiryDate || new Date(2030, 0, 1),
        [Validators.required],
      ],
      issueDate: [
        data?.issueDate || new Date(2020, 0, 1),
        [Validators.required],
      ],
      saudiNational: [data?.saudiNational || true],
      
      nationalIdName: [data?.nationalIdName || '', [Validators.minLength(2)]],
      nationalIdNumber: [
        data?.nationalIdNumber || '',
        [Validators.pattern(/^1[0-9]{9}$/)],
      ],
      nationalIdExpiryDate: [
        data?.nationalIdExpiryDate || new Date(2030, 0, 1),
      ],
      nationalIdIssueDate: [data?.nationalIdIssueDate || new Date(2020, 0, 1)],
      
      iqamaName: [data?.iqamaName || '', [Validators.minLength(2)]],
      iqamaNumber: [
        data?.iqamaNumber || '',
        [Validators.pattern(/^1[0-9]{9}$/)],
      ],
      iqamaExpiryDate: [data?.iqamaExpiryDate || new Date(2030, 0, 1)],
      iqamaIssueDate: [data?.iqamaIssueDate || new Date(2020, 0, 1)],
    });
  }

  get identityProofsArray(): FormArray {
    return this.identityProofForm.get('identityProofs') as FormArray;
  }

  getFormData(): IdentityProofData {
    return this.identityProofForm.value;
  }

  isFormValid(): boolean {
    return this.identityProofForm.valid;
  }

  onAddMore(): void {
    const identityProofsArray = this.identityProofForm.get(
      'identityProofs'
    ) as FormArray;
    identityProofsArray.push(this.createIdentityProofFormGroup());
  }

  removeIdentityProof(index: number): void {
    const identityProofsArray = this.identityProofForm.get(
      'identityProofs'
    ) as FormArray;
    if (identityProofsArray.length > 1) {
      identityProofsArray.removeAt(index);
    }
  }

  getDocumentTypeLabel(documentType: string): string {
    return this.translateService.instant('PASSPORT');
  }

  getDocumentTypePlaceholder(documentType: string): string {
    return this.translateService.instant('ENTER_PASSPORT_NUMBER');
  }

  isSaudiNational(index: number): boolean {
    return this.nationality === 'Saudi Arabia';
  }

  updateDocumentTypeOptions(): void {
    if (this.nationality === 'Saudi Arabia') {
      this.documentTypeOptions = [
        { label: this.translateService.instant('PASSPORT'), value: 'passport' },
        { label: this.translateService.instant('IDENTITY'), value: 'identity' },
      ];
    } else {
      this.documentTypeOptions = [
        { label: this.translateService.instant('PASSPORT'), value: 'passport' },
        { label: this.translateService.instant('IQAMA'), value: 'iqama' },
      ];
    }
  }

  
  public markAllFieldsAsTouched(): void {
    this.identityProofForm.markAllAsTouched();
    this.cdr.markForCheck();
  }

  showFieldError(fieldName: string, index: number): boolean {
    const control = this.identityProofsArray.at(index)?.get(fieldName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  
  getFieldError(fieldName: string, index: number): string {
    const control = this.identityProofsArray.at(index).get(fieldName);
    if (control?.errors && (control.touched || control.dirty)) {
      if (control.errors['required']) {
        return this.getFieldLabel(fieldName) + ' ' + this.translateService.instant('IS_REQUIRED');
      }
      if (control.errors['minlength']) {
        return this.getFieldLabel(fieldName) + ' ' + this.translateService.instant('IS_INCORRECT');
      }
      if (control.errors['maxlength']) {
        if (fieldName === 'documentNumber') {
          return this.translateService.instant('PASSPORT_NUMBER_MUST_CONTAIN_ONLY_LETTERS_AND_NUMBERS_MAX_10_CHARACTERS');
        }
        return this.getFieldLabel(fieldName) + ' ' + this.translateService.instant('IS_TOO_LONG');
      }
      if (control.errors['pattern']) {
        if (fieldName === 'documentNumber') {
          return this.translateService.instant('PASSPORT_NUMBER_MUST_CONTAIN_ONLY_LETTERS_AND_NUMBERS_MAX_10_CHARACTERS');
        }
        if (fieldName === 'iqamaNumber') {
          return this.translateService.instant('IQAMA_NUMBER_MUST_BE_10_DIGITS_STARTING_WITH_1');
        }
        if (fieldName === 'nationalIdNumber') {
          return this.translateService.instant('NATIONAL_ID_MUST_BE_10_DIGITS_STARTING_WITH_1');
        }
        return this.getFieldLabel(fieldName) + ' ' + this.translateService.instant('IS_INCORRECT');
      }
    }
    return '';
  }

  
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: this.translateService.instant('IDENTITY_NAME'),
      documentNumber: this.translateService.instant('PASSPORT_NUMBER'),
      expiryDate: this.translateService.instant('DATE_OF_EXPIRATION'),
      issueDate: this.translateService.instant('DATE_OF_ISSUE'),
      nationalIdName: this.translateService.instant('NATIONAL_ID_NAME'),
      nationalIdNumber: this.translateService.instant('NATIONAL_ID_NUMBER'),
      nationalIdExpiryDate: this.translateService.instant('NATIONAL_ID_EXPIRY_DATE'),
      nationalIdIssueDate: this.translateService.instant('NATIONAL_ID_ISSUE_DATE'),
      iqamaName: this.translateService.instant('IQAMA_NAME'),
      iqamaNumber: this.translateService.instant('IQAMA_NUMBER'),
      iqamaExpiryDate: this.translateService.instant('IQAMA_EXPIRY_DATE_'),
      iqamaIssueDate: this.translateService.instant('IQAMA_ISSUE_DATE_'),
    };
    return labels[fieldName] || fieldName;
  }

  private updateValidators(isSaudi: boolean): void {
    
    this.identityProofsArray.controls.forEach((control) => {
      const nationalIdName = control.get('nationalIdName');
      const nationalIdNumber = control.get('nationalIdNumber');
      const nationalIdExpiryDate = control.get('nationalIdExpiryDate');
      const nationalIdIssueDate = control.get('nationalIdIssueDate');
      const iqamaName = control.get('iqamaName');
      const iqamaNumber = control.get('iqamaNumber');
      const iqamaExpiryDate = control.get('iqamaExpiryDate');
      const iqamaIssueDate = control.get('iqamaIssueDate');

      if (isSaudi) {
        
        nationalIdName?.setValidators([
          Validators.required,
          Validators.minLength(2),
        ]);
        nationalIdNumber?.setValidators([
          Validators.required,
          Validators.pattern(/^1[0-9]{9}$/),
        ]);
        nationalIdExpiryDate?.setValidators([Validators.required]);
        nationalIdIssueDate?.setValidators([Validators.required]);

        
        iqamaName?.setValidators([]);
        iqamaNumber?.setValidators([]);
        iqamaExpiryDate?.setValidators([]);
        iqamaIssueDate?.setValidators([]);
        control.patchValue({
          iqamaName: '',
          iqamaNumber: '',
          iqamaExpiryDate: new Date(2030, 0, 1),
          iqamaIssueDate: new Date(2020, 0, 1),
        });
      } else {
        
        iqamaName?.setValidators([
          Validators.required,
          Validators.minLength(2),
        ]);
        iqamaNumber?.setValidators([
          Validators.required,
          Validators.pattern(/^1[0-9]{9}$/),
        ]);
        iqamaExpiryDate?.setValidators([Validators.required]);
        iqamaIssueDate?.setValidators([Validators.required]);

        
        nationalIdName?.setValidators([]);
        nationalIdNumber?.setValidators([]);
        nationalIdExpiryDate?.setValidators([]);
        nationalIdIssueDate?.setValidators([]);
        control.patchValue({
          nationalIdName: '',
          nationalIdNumber: '',
          nationalIdExpiryDate: new Date(2030, 0, 1),
          nationalIdIssueDate: new Date(2020, 0, 1),
        });
      }

      
      [
        nationalIdName,
        nationalIdNumber,
        nationalIdExpiryDate,
        nationalIdIssueDate,
        iqamaName,
        iqamaNumber,
        iqamaExpiryDate,
        iqamaIssueDate,
      ].forEach((field) => field?.updateValueAndValidity());
    });
    this.cdr.markForCheck();
  }
}
