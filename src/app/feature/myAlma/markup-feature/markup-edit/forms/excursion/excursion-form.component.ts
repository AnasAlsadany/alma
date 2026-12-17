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
  selector: 'app-excursion-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './excursion-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class ExcursionFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.fb.nonNullable.group({
    provider: ['Viator', Validators.required],
    city: ['All', Validators.required],
    duration: ['2 Nights', Validators.required],
    excursionType: ['All Activity', Validators.required],
    sector: ['All', Validators.required],
    markupType: ['flat', Validators.required],
    amount: ['0', Validators.required],
    amountUnit: ['SAR'],
  });
  readonly configName = 'Combined Booking Markup';

  readonly providerOptions = [
    { value: 'Viator', label: 'Viator' },
    { value: 'All', label: 'All' },
  ];

  readonly cityOptions = [
    { value: 'All', label: 'All' },
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Jeddah', label: 'Jeddah' },
  ];

  readonly durationOptions = [
    { value: '2 Nights', label: '2 Nights' },
    { value: '2 Days', label: '2 Days' },
    { value: '5 Days', label: '5 Days' },
    { value: 'All', label: 'All' },
  ];

  readonly excursionTypeOptions = [
    { value: 'All Activity', label: 'All Activity' },
    { value: 'All Service', label: 'All Service' },
    { value: 'Movie', label: 'Movie' },
    { value: 'All', label: 'All' },
  ];

  readonly sectorOptions = [
    { value: 'All', label: 'All' },
    { value: 'JED-DEL', label: 'JED-DEL' },
  ];

  override getEditType(): MarkupEditType {
    return 'excursion';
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
