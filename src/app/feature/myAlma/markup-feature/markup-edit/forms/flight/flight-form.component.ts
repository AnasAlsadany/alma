import { Component, OnInit, input, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormArray,
  FormGroup,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { MarkupEditBaseComponent } from '../../base/markup-edit-base.component';
import type { MarkupEditType, MarkupRuleDto, MarkupRulePayload } from '@markup-feature/models';
import { toRulePayload } from '../../../utils/markup-rule.mapper';

type TripTab = 'domestic' | 'international';

interface FlightFormValue {
  provider: string;
  airline: string;
  fairClass: string;
  sectors: string;
  markupType: 'flat' | 'range';
  amount: string;
  amountUnit: 'SAR' | '%';
  exceptions: FormArray;
}

@Component({
  selector: 'app-flight-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './flight-form.component.html',
  styleUrls: ['../../markup-edit-form.shared.css'],
})
export class FlightFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.buildForm();
  readonly activeTripTab = signal<TripTab>('domestic');
  readonly configName = 'Combined Booking Markup';

  readonly providerOptions = [
    { value: 'amadeus', label: 'Amadeus' },
    { value: 'sabre', label: 'Sabre' },
    { value: 'all', label: 'All' },
  ];
  readonly airlineOptions = [
    { value: 'kuwait_airways', label: 'Kuwait Airways' },
    { value: 'saudi', label: 'Saudi Airlines' },
    { value: 'all', label: 'All' },
  ];
  readonly fairClassOptions = [
    { value: 'economy', label: 'ECONOMY' },
    { value: 'business', label: 'BUSINESS' },
    { value: 'first', label: 'FIRST_CLASS' },
    { value: 'all', label: 'ALL' },
  ];
  readonly sectorsOptions = [
    { value: 'jed-del', label: 'JED-DEL' },
    { value: 'all', label: 'All' },
  ];
  readonly categoryOptions = [
    { value: 'domestic', label: 'DOMESTIC' },
    { value: 'international', label: 'INTERNATIONAL' },
  ];
  readonly sectorFromOptions = [
    { value: '', label: 'SELECT' },
    { value: 'JED', label: 'JED' },
    { value: 'RUH', label: 'RUH' },
    { value: 'MED', label: 'MED' },
    { value: 'DEL', label: 'DEL' },
  ];
  readonly sectorToOptions = [
    { value: '', label: 'SELECT' },
    { value: 'JED', label: 'JED' },
    { value: 'RUH', label: 'RUH' },
    { value: 'MED', label: 'MED' },
    { value: 'DEL', label: 'DEL' },
  ];

  override getEditType(): MarkupEditType {
    return 'flight';
  }

  private buildForm(): FormGroup {
    const fb = this.fb;
    return fb.nonNullable.group<FlightFormValue>({
      provider: ['amadeus', Validators.required],
      airline: ['kuwait_airways', Validators.required],
      fairClass: ['all', Validators.required],
      sectors: ['all', Validators.required],
      markupType: ['flat', Validators.required],
      amount: ['0', Validators.required],
      amountUnit: ['SAR'],
      exceptions: fb.array([]),
    } as unknown as { [K in keyof FlightFormValue]: any });
  }

  get exceptions(): FormArray {
    return this.form.get('exceptions') as FormArray;
  }

  protected createExceptionGroup(): FormGroup {
    return this.fb.nonNullable.group({
      category: ['', Validators.required],
      provider: ['', Validators.required],
      airlineName: ['', Validators.required],
      fairClass: ['', Validators.required],
      sectorFrom: [''],
      sectorTo: [''],
      sectorsList: this.fb.nonNullable.array([]),
      markupType: ['flat', Validators.required],
      amount: ['0', Validators.required],
      amountUnit: ['SAR'],
      rangeMin: [''],
      rangeMax: [''],
    });
  }

  getSectorsList(exceptionIndex: number): FormArray {
    return this.exceptions.at(exceptionIndex).get('sectorsList') as FormArray;
  }

  addException(): void {
    this.exceptions.push(this.createExceptionGroup());
  }

  removeException(index: number): void {
    this.exceptions.removeAt(index);
  }

  addSectorToException(exceptionIndex: number): void {
    const group = this.exceptions.at(exceptionIndex) as FormGroup;
    const from = group.get('sectorFrom')?.value;
    const to = group.get('sectorTo')?.value;
    if (!from || !to) return;
    const sectorLabel = `${from} - ${to}`;
    const sectorsList = group.get('sectorsList') as FormArray;
    if (sectorsList.value.includes(sectorLabel)) return;
    sectorsList.push(this.fb.nonNullable.control(sectorLabel));
    group.patchValue({ sectorFrom: '', sectorTo: '' });
  }

  removeSectorFromException(exceptionIndex: number, sectorIndex: number): void {
    this.getSectorsList(exceptionIndex).removeAt(sectorIndex);
  }

  setTripTab(tab: TripTab): void {
    this.activeTripTab.set(tab);
  }

  toggleExceptionMarkupType(exceptionIndex: number, type: 'flat' | 'range'): void {
    this.exceptions.at(exceptionIndex).patchValue({ markupType: type });
  }

  toggleExceptionAmountUnit(exceptionIndex: number, unit: 'SAR' | '%'): void {
    this.exceptions.at(exceptionIndex).patchValue({ amountUnit: unit });
  }

  ngOnInit(): void {
    const id = this.id();
    if (id) {}
  }

  protected override applyRuleExtras(rule: MarkupRuleDto): void {
    if (rule.tripType === 'international' || rule.tripType === 'domestic') {
      this.activeTripTab.set(rule.tripType);
    }
    this.form.patchValue({
      airline: rule.airline ?? '',
      fairClass: rule.fareClass ?? '',
      sectors: rule.sector ?? '',
    });
    this.exceptions.clear();
    (rule.exceptions ?? []).forEach((exception) => {
      const group = this.createExceptionGroup();
      group.patchValue({
        category: exception.exceptionCategory ?? '',
        provider: exception.supplier ?? '',
        airlineName: exception.airline ?? '',
        fairClass: exception.fareClass ?? '',
        markupType: exception.markupType === 'range' ? 'range' : 'flat',
        amount: String(exception.amount ?? '0'),
        amountUnit: exception.markupUnit === 'percent' ? '%' : 'SAR',
      });
      const list = group.get('sectorsList') as FormArray;
      (exception.sector ? exception.sector.split(',') : []).forEach((sector) => {
        const value = sector.trim();
        if (value) {
          list.push(this.fb.nonNullable.control(value));
        }
      });
      this.exceptions.push(group);
    });
  }

  override buildRulePayload(): MarkupRulePayload {
    const value = this.form.getRawValue() as Record<string, unknown>;
    return toRulePayload({
      serviceType: 'flight',
      tripType: this.activeTripTab(),
      supplier: this.readString(value, 'provider'),
      airline: this.readString(value, 'airline'),
      fareClass: this.readString(value, 'fairClass'),
      sector: this.readString(value, 'sectors'),
      markupType: this.readString(value, 'markupType'),
      markupUnit: this.readString(value, 'amountUnit'),
      amount: this.readString(value, 'amount') || '0',
      rangeMin: this.readString(value, 'rangeMin'),
      rangeMax: this.readString(value, 'rangeMax'),
      exceptions: (this.exceptions.getRawValue() as Record<string, unknown>[]).map((exception) => ({
        category: String(exception['category'] ?? ''),
        supplier: String(exception['provider'] ?? ''),
        airlineName: String(exception['airlineName'] ?? ''),
        fairClass: String(exception['fairClass'] ?? ''),
        markupType: String(exception['markupType'] ?? 'flat'),
        amountUnit: String(exception['amountUnit'] ?? 'SAR'),
        amount: String(exception['amount'] ?? '0'),
      })),
    });
  }
}
