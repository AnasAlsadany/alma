import { Component, OnInit, input } from '@angular/core';
import { ReactiveFormsModule, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { MarkupEditBaseComponent } from '../../base/markup-edit-base.component';
import type { MarkupEditType } from '@markup-feature/models';

interface HotelFormValue {
  supplier: string;
  city: string;
  sector: string;
  markupType: 'flat' | 'range';
  amount: string;
  amountUnit: 'SAR' | '%';
}

@Component({
  selector: 'app-hotel-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './hotel-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class HotelFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.buildForm();
  readonly configName = 'Combined Booking Markup';

  readonly supplierOptions = [
    { value: 'all', label: 'All' },
    { value: 'amadeus', label: 'Amadeus' },
    { value: 'sabre', label: 'Sabre' },
  ];
  readonly cityOptions = [
    { value: 'all', label: 'All' },
    { value: 'riyadh', label: 'Riyadh' },
    { value: 'jeddah', label: 'Jeddah' },
    { value: 'dammam', label: 'Dammam' },
  ];
  readonly sectorOptions = [
    { value: 'all', label: 'All' },
    { value: 'jed-del', label: 'JED-DEL' },
  ];

  override getEditType(): MarkupEditType {
    return 'hotel';
  }

  private buildForm(): FormGroup {
    return this.fb.nonNullable.group<HotelFormValue>({
      supplier: ['all', Validators.required],
      city: ['all', Validators.required],
      sector: ['all', Validators.required],
      markupType: ['flat', Validators.required],
      amount: ['0', Validators.required],
      amountUnit: ['SAR'],
    } as unknown as { [K in keyof HotelFormValue]: any });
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

  addException(): void {}

  ngOnInit(): void {
    const id = this.id();
    if (id) {}
  }
}
