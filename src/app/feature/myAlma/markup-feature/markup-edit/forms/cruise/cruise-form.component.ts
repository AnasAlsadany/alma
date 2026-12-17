import { Component, OnInit, input } from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { MarkupEditBaseComponent } from '../../base/markup-edit-base.component';
import type { MarkupEditType } from '@markup-feature/models';

@Component({
  selector: 'app-cruise-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './cruise-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class CruiseFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.fb.nonNullable.group({
    provider: ['Sabre', Validators.required],
    roomCategory: ['Interior', Validators.required],
    duration: ['2 Nights', Validators.required],
    sector: ['All', Validators.required],
    markupType: ['flat', Validators.required],
    amount: ['0', Validators.required],
    amountUnit: ['SAR'],
  });
  readonly configName = 'Combined Booking Markup';

  readonly providerOptions = [
    { value: 'Sabre', label: 'Sabre' },
    { value: 'Cellular At Sea', label: 'Cellular At Sea' },
    { value: 'Cruise Ports', label: 'Cruise Ports' },
    { value: 'All', label: 'All' },
  ];

  readonly roomCategoryOptions = [
    { value: 'Interior', label: 'Interior' },
    { value: 'All', label: 'All' },
  ];

  readonly durationOptions = [
    { value: '2 Nights', label: '2 Nights' },
    { value: '2 Days', label: '2 Days' },
    { value: '4 Days', label: '4 Days' },
    { value: 'All', label: 'All' },
  ];

  readonly sectorOptions = [
    { value: 'All', label: 'All' },
    { value: 'Miami-Bahamas', label: 'Miami-Bahamas' },
  ];

  override getEditType(): MarkupEditType {
    return 'cruise';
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

  ngOnInit(): void {
    const id = this.id();
    if (id) {}
  }
}
