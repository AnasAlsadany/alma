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
  selector: 'app-visa-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './visa-form.component.html',
  styleUrl: '../../markup-edit-form.shared.css',
})
export class VisaFormComponent extends MarkupEditBaseComponent implements OnInit {
  readonly id = input<string | undefined>();
  readonly isAddMode = input<boolean>(false);
  override form = this.fb.nonNullable.group({
    provider: ['Sabre', Validators.required],
    city: ['All', Validators.required],
    sector: ['All', Validators.required],
    markupType: ['flat', Validators.required],
    amount: ['0', Validators.required],
    amountUnit: ['SAR'],
  });
  readonly configName = 'Combined Booking Markup';

  readonly providerOptions = [
    { value: 'Sabre', label: 'Sabre' },
    { value: 'All', label: 'All' },
  ];

  readonly cityOptions = [
    { value: 'All', label: 'All' },
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Jeddah', label: 'Jeddah' },
  ];

  readonly sectorOptions = [
    { value: 'All', label: 'All' },
    { value: 'JED-DEL', label: 'JED-DEL' },
  ];

  override getEditType(): MarkupEditType {
    return 'visa';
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
