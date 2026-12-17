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
  selector: 'app-train-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './train-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class TrainFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.fb.nonNullable.group({
    provider: ['Sabre', Validators.required],
    fairClass: ['All', Validators.required],
    country: ['All', Validators.required],
    sector: ['All', Validators.required],
    markupType: ['flat', Validators.required],
    amount: ['0', Validators.required],
    amountUnit: ['SAR'],
  });
  readonly configName = 'Combined Booking Markup';

  readonly providerOptions = [
    { value: 'Sabre', label: 'Sabre' },
    { value: 'Rail Europe', label: 'Rail Europe' },
    { value: 'SAR', label: 'SAR' },
    { value: 'All', label: 'All' },
  ];

  readonly fairClassOptions = [
    { value: 'All', label: 'All' },
    { value: 'Economy', label: 'Economy' },
    { value: 'Business', label: 'Business' },
    { value: 'First class', label: 'First class' },
  ];

  readonly countryOptions = [
    { value: 'All', label: 'All' },
    { value: 'UK', label: 'UK' },
    { value: 'Saudi Arabia', label: 'Saudi Arabia' },
  ];

  readonly sectorOptions = [
    { value: 'All', label: 'All' },
  ];

  override getEditType(): MarkupEditType {
    return 'train';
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

