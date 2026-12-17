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
import type { MarkupEditType } from '@markup-feature/models';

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

  protected override resolveTripType(): string {
    return this.activeTripTab();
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

  setTripTab(tab: TripTab): void {
    this.activeTripTab.set(tab);
  }

  override onUpdate(): void {
    if (this.form.valid) {
      this.snackbar.success('Markup updated successfully');
      this.navigateBack();
    } else {
      this.form.markAllAsTouched();
      this.snackbar.error('Please fill required fields');
    }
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
}
