import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';

export interface PreferencesData {
  seatPreferences: string;
  meal: string;
}

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, SelectInputComponent],
  templateUrl: './preferences.component.html',
  styleUrls: ['./preferences.component.css', '../../add-employee-corporate.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesComponent implements OnInit, OnChanges, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  @Input() initialData: PreferencesData | null = null;
  @Input() isEditMode = false;
  @Input() seatOptions: SelectOption[] = [];
  @Input() mealOptions: SelectOption[] = [];
  @Output() dataChange = new EventEmitter<PreferencesData>();
  @Output() validityChange = new EventEmitter<boolean>();

  preferencesForm: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.preferencesForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.initialData) {
      this.patchFormWithData(this.initialData);
    }

    this.preferencesForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this.dataChange.emit(value);
      this.validityChange.emit(this.preferencesForm.valid);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData && this.preferencesForm) {
      this.patchFormWithData(this.initialData);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getFormData(): PreferencesData {
    return this.preferencesForm.value;
  }

  isFormValid(): boolean {
    return this.preferencesForm.valid;
  }

  markAllFieldsAsTouched(): void {
    this.preferencesForm.markAllAsTouched();
  }

  patchFormWithData(data: PreferencesData): void {
    this.preferencesForm.patchValue(
      {
        seatPreferences: data.seatPreferences ?? '',
        meal: data.meal ?? '',
      },
      { emitEvent: false },
    );
    this.cdr.markForCheck();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      seatPreferences: [''],
      meal: [''],
    });
  }
}
