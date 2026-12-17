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
  selector: 'app-holidays-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './holidays-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class HolidaysFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.fb.nonNullable.group({
    provider: ['Sabre', Validators.required],
    city: ['All', Validators.required],
    daysOfDuration: ['1 to 3', Validators.required],
    packageTheme: ['Family', Validators.required],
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

  readonly cityOptions = [
    { value: 'All', label: 'All' },
  ];

  readonly daysOfDurationOptions = [
    { value: '1 to 3', label: '1 to 3' },
    { value: '4 to 7', label: '4 to 7' },
    { value: 'All', label: 'All' },
  ];

  readonly packageThemeOptions = [
    { value: 'Family', label: 'Family' },
    { value: 'Adventure', label: 'Adventure' },
    { value: 'All', label: 'All' },
  ];

  readonly sectorOptions = [
    { value: 'All', label: 'All' },
    { value: 'Miami-Bahamas', label: 'Miami-Bahamas' },
  ];

  override getEditType(): MarkupEditType {
    return 'holidays';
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
