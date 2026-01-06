import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';

export interface VisaData {
  visas: {
    visaType: string;
    visaNumber: string;
    issueDate: Date | string;
    expiryDate: Date | string;
  }[];
}

@Component({
  selector: 'app-visa',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent
  ],
  templateUrl: './visa.component.html',
  styleUrls: ['./visa.component.css' , '../../add-employee-corporate.component.css'   ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VisaComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: VisaData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<VisaData>();
  @Output() validityChange = new EventEmitter<boolean>();

  visaForm: FormGroup;

  // Sample data - in real app, these would come from services
  visaTypeOptions: SelectOption[] = [
    { label: 'Visitor Visa', value: 'visitor_visa' },
    { label: 'Business Visa', value: 'business_visa' },
    { label: 'Tourist Visa', value: 'tourist_visa' },
    { label: 'Transit Visa', value: 'transit_visa' },
    { label: 'Work Visa', value: 'work_visa' },
    { label: 'Student Visa', value: 'student_visa' },
    { label: 'Diplomatic Visa', value: 'diplomatic_visa' }
  ];

  constructor(private fb: FormBuilder) {
    this.visaForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.initialData && this.initialData.visas) {
      // Clear existing form array
      const visasArray = this.visaForm.get('visas') as FormArray;
      visasArray.clear();

      // Add each visa from initial data
      this.initialData.visas.forEach(visa => {
        visasArray.push(this.createVisaFormGroup(visa));
      });
    }

    this.visaForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.visaForm.valid);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      visas: this.fb.array([this.createVisaFormGroup()])
    });
  }

  private createVisaFormGroup(data?: any): FormGroup {
    return this.fb.group({
      visaType: [data?.visaType || ''],
      visaNumber: [data?.visaNumber || ''],
      issueDate: [data?.issueDate || null],
      expiryDate: [data?.expiryDate || null]
    });
  }

  get visasArray(): FormArray {
    return this.visaForm.get('visas') as FormArray;
  }

  getFormData(): VisaData {
    return this.visaForm.value;
  }

  isFormValid(): boolean {
    return this.visaForm.valid;
  }

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.visaForm.markAllAsTouched();
  }

  onAddMore(): void {
    const visasArray = this.visaForm.get('visas') as FormArray;
    visasArray.push(this.createVisaFormGroup());
  }

  removeVisa(index: number): void {
    const visasArray = this.visaForm.get('visas') as FormArray;
    if (visasArray.length > 1) {
      visasArray.removeAt(index);
    }
  }
}
