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
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';

export interface FrequentFlyerItem {
  airline: string;
  frequentFlyerNumber: string;
}

export interface FrequentFlyerData {
  frequentFlyers: FrequentFlyerItem[];
}

const EMPTY_FLYER: FrequentFlyerItem = {
  airline: '',
  frequentFlyerNumber: '',
};

@Component({
  selector: 'app-frequent-flyer',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, SelectInputComponent, InputTextComponent],
  templateUrl: './frequent-flyer.component.html',
  styleUrls: ['./frequent-flyer.component.css', '../../add-employee-corporate.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FrequentFlyerComponent implements OnInit, OnChanges, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  @Input() initialData: FrequentFlyerData | null = null;
  @Input() isEditMode = false;
  @Input() airlineOptions: SelectOption[] = [];
  @Output() dataChange = new EventEmitter<FrequentFlyerData>();
  @Output() validityChange = new EventEmitter<boolean>();

  frequentFlyerForm: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.frequentFlyerForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.initialData?.frequentFlyers?.length) {
      this.patchFormWithData(this.initialData);
    }

    this.frequentFlyerForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this.dataChange.emit(value);
      this.validityChange.emit(this.frequentFlyerForm.valid);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['initialData'] || !this.initialData || !this.frequentFlyerForm) {
      return;
    }
    if (this.isSameFrequentFlyerData(this.initialData, this.getFormData())) {
      return;
    }
    this.patchFormWithData(this.initialData);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get frequentFlyersArray(): FormArray {
    return this.frequentFlyerForm.get('frequentFlyers') as FormArray;
  }

  getFormData(): FrequentFlyerData {
    return this.frequentFlyerForm.getRawValue();
  }

  isFormValid(): boolean {
    return this.frequentFlyerForm.valid;
  }

  markAllFieldsAsTouched(): void {
    this.frequentFlyerForm.markAllAsTouched();
  }

  patchFormWithData(data: FrequentFlyerData): void {
    const flyers = data.frequentFlyers?.length ? data.frequentFlyers : [EMPTY_FLYER];
    while (this.frequentFlyersArray.length > flyers.length) {
      this.frequentFlyersArray.removeAt(this.frequentFlyersArray.length - 1, { emitEvent: false });
    }
    flyers.forEach((flyer, index) => {
      const existingGroup = this.frequentFlyersArray.at(index) as FormGroup | undefined;
      if (existingGroup) {
        existingGroup.patchValue(
          {
            airline: flyer.airline ?? '',
            frequentFlyerNumber: flyer.frequentFlyerNumber ?? '',
          },
          { emitEvent: false },
        );
        this.updateNumberValidators(existingGroup, flyer.airline);
        return;
      }
      this.frequentFlyersArray.push(this.createFrequentFlyerFormGroup(flyer), { emitEvent: false });
    });
    this.cdr.markForCheck();
  }

  onAddFlyer(): void {
    this.frequentFlyersArray.push(this.createFrequentFlyerFormGroup());
  }

  airlineOptionsFor(index: number): SelectOption[] {
    const selected = this.frequentFlyersArray.controls
      .map((control, controlIndex) =>
        controlIndex === index ? '' : String(control.get('airline')?.value ?? ''),
      )
      .filter((value) => value !== '');
    return this.airlineOptions.filter((option) => !selected.includes(String(option.value)));
  }

  private isSameFrequentFlyerData(left: FrequentFlyerData, right: FrequentFlyerData): boolean {
    const leftFlyers = left.frequentFlyers ?? [];
    const rightFlyers = right.frequentFlyers ?? [];
    if (leftFlyers.length !== rightFlyers.length) {
      return false;
    }
    return leftFlyers.every((flyer, index) => {
      const other = rightFlyers[index];
      return (
        String(flyer.airline ?? '') === String(other?.airline ?? '') &&
        String(flyer.frequentFlyerNumber ?? '') === String(other?.frequentFlyerNumber ?? '')
      );
    });
  }

  private createForm(): FormGroup {
    return this.fb.group({
      frequentFlyers: this.fb.array([this.createFrequentFlyerFormGroup()]),
    });
  }

  private createFrequentFlyerFormGroup(data?: FrequentFlyerItem): FormGroup {
    const group = this.fb.group({
      airline: [data?.airline ?? ''],
      frequentFlyerNumber: [
        data?.frequentFlyerNumber ?? '',
        this.hasAirline(data?.airline) ? [Validators.required] : [],
      ],
    });

    group.get('airline')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((airline) => {
      this.updateNumberValidators(group, airline);
      this.cdr.markForCheck();
    });

    return group;
  }

  private updateNumberValidators(group: FormGroup, airline: unknown): void {
    const numberControl = group.get('frequentFlyerNumber');
    if (!numberControl) {
      return;
    }
    if (this.hasAirline(airline)) {
      numberControl.setValidators([Validators.required]);
      if (!String(numberControl.value ?? '').trim()) {
        numberControl.markAsTouched();
      }
    } else {
      numberControl.clearValidators();
    }
    numberControl.updateValueAndValidity({ emitEvent: false });
  }

  private hasAirline(airline: unknown): boolean {
    return String(airline ?? '').trim() !== '';
  }
}
