import { Component, input, output, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { CheckboxInputComponent } from 'shared/components/inputs/checkbox-input/checkbox-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import type { RestrictSectorPayload } from '../../../services/models/policy-restrict';

@Component({
  selector: 'app-restrict-sectors-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    DialogComponent,
    CustomBtnComponent,
    InputTextComponent,
    CheckboxInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './restrict-sectors-dialog.component.html',
  styleUrl: './restrict-sectors-dialog.component.css',
})
export class RestrictSectorsDialogComponent {
  private readonly fb = inject(FormBuilder);

  open = input<boolean>(false);

  closeDialog = output<void>();
  save = output<RestrictSectorPayload>();

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      only_within_sector: [true],
      from_location: ['', Validators.required],
      to_location: ['', Validators.required],
      reason: [''],
    });
  }

  onClose(): void {
    this.form.reset({
      only_within_sector: true,
      from_location: '',
      to_location: '',
      reason: '',
    });
    this.closeDialog.emit();
  }

  onSubmit(): void {
    if (this.form.valid) {
      const value = this.form.getRawValue();
      this.save.emit({
        only_within_sector: value.only_within_sector,
        from_location: value.from_location,
        to_location: value.to_location,
        reason: value.reason ?? '',
      });
      this.onClose();
    }
  }
}
