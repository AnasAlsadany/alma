import { Component, OnInit, input } from '@angular/core';
import { ReactiveFormsModule, FormArray, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { MarkupEditBaseComponent } from '../../base/markup-edit-base.component';
import type { MarkupEditType, MarkupRuleDto, MarkupRulePayload } from '@markup-feature/models';
import { toRulePayload } from '../../../utils/markup-rule.mapper';

@Component({
  selector: 'app-cab-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './cab-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class CabFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.initForm();
  readonly configName = 'Combined Booking Markup';

  readonly providerOptions = [
    { value: 'all', label: 'All' },
    { value: 'amadeus', label: 'Amadeus' },
    { value: 'sabre', label: 'Sabre' },
  ];
  readonly countryOptions = [
    { value: 'all', label: 'All' },
    { value: 'saudi', label: 'Saudi Arabia' },
    { value: 'uae', label: 'UAE' },
    { value: 'uk', label: 'UK' },
  ];
  readonly stationOptions = [
    { value: 'all', label: 'All' },
    { value: 'riyadh', label: 'Riyadh' },
    { value: 'jeddah', label: 'Jeddah' },
  ];
  readonly categoryOptions = [
    { value: 'domestic', label: 'DOMESTIC' },
    { value: 'international', label: 'INTERNATIONAL' },
  ];
  readonly airlineOptions = [
    { value: '', label: 'SELECT' },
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

  private initForm(): FormGroup {
    const form = this.createCommonFormGroup({ provider: 'all', country: 'all', station: 'all', markupType: 'flat', amount: '0', amountUnit: 'SAR' });
    form.addControl('exceptions', this.fb.nonNullable.array([]));
    return form;
  }

  override getEditType(): MarkupEditType {
    return 'cab';
  }

  get exceptions(): FormArray {
    return this.form.get('exceptions') as FormArray;
  }

  private createExceptionGroup(): FormGroup {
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
    this.form.patchValue({ sector: rule.sector ?? '' });
  }

  override buildRulePayload(): MarkupRulePayload {
    const value = this.form.getRawValue() as Record<string, unknown>;
    return toRulePayload({
      serviceType: 'cab',
      supplier: this.readString(value, 'provider'),
      sector: this.readString(value, 'sector'),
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
