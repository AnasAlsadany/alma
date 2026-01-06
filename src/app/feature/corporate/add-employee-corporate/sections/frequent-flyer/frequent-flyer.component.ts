import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';

export interface FrequentFlyerData {
  frequentFlyers: {
    airline: string;
    frequentFlyerNumber: string;
  }[];
}

@Component({
  selector: 'app-frequent-flyer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent
  ],
  templateUrl: './frequent-flyer.component.html',
  styleUrls: ['./frequent-flyer.component.css' , '../../add-employee-corporate.component.css'  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FrequentFlyerComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: FrequentFlyerData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<FrequentFlyerData>();
  @Output() validityChange = new EventEmitter<boolean>();

  frequentFlyerForm: FormGroup;

  // Sample data - in real app, these would come from services
  airlineOptions: SelectOption[] = [
    { label: 'Saudi Airlines', value: 'saudi_airlines' },
    { label: 'Emirates', value: 'emirates' },
    { label: 'Qatar Airways', value: 'qatar_airways' },
    { label: 'Etihad Airways', value: 'etihad_airways' },
    { label: 'Kuwait Airways', value: 'kuwait_airways' },
    { label: 'Gulf Air', value: 'gulf_air' },
    { label: 'Oman Air', value: 'oman_air' },
    { label: 'Turkish Airlines', value: 'turkish_airlines' },
    { label: 'Lufthansa', value: 'lufthansa' },
    { label: 'British Airways', value: 'british_airways' }
  ];

  constructor(private fb: FormBuilder) {
    this.frequentFlyerForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.initialData && this.initialData.frequentFlyers) {
      // Clear existing form array
      const frequentFlyersArray = this.frequentFlyerForm.get('frequentFlyers') as FormArray;
      frequentFlyersArray.clear();

      // Add each frequent flyer from initial data
      this.initialData.frequentFlyers.forEach(flyer => {
        frequentFlyersArray.push(this.createFrequentFlyerFormGroup(flyer));
      });
    }

    this.frequentFlyerForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.frequentFlyerForm.valid);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      frequentFlyers: this.fb.array([this.createFrequentFlyerFormGroup()])
    });
  }

  private createFrequentFlyerFormGroup(data?: any): FormGroup {
    return this.fb.group({
      airline: [data?.airline || ''],
      frequentFlyerNumber: [data?.frequentFlyerNumber || '']
    });
  }

  get frequentFlyersArray(): FormArray {
    return this.frequentFlyerForm.get('frequentFlyers') as FormArray;
  }

  getFormData(): FrequentFlyerData {
    return this.frequentFlyerForm.value;
  }

  isFormValid(): boolean {
    return this.frequentFlyerForm.valid;
  }

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.frequentFlyerForm.markAllAsTouched();
  }

  onAddFlyer(): void {
    const frequentFlyersArray = this.frequentFlyerForm.get('frequentFlyers') as FormArray;
    frequentFlyersArray.push(this.createFrequentFlyerFormGroup());
  }

  removeFrequentFlyer(index: number): void {
    const frequentFlyersArray = this.frequentFlyerForm.get('frequentFlyers') as FormArray;
    if (frequentFlyersArray.length > 1) {
      frequentFlyersArray.removeAt(index);
    }
  }
}
