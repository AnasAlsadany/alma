import { Component, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { map, startWith } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { PhoneInputComponent } from 'src/app/shared/components/inputs/phone-input/phone-input.component';

export interface AddSupplierFormValue {
  supplierName: string;
  supplierCode: string;
  phoneNumber: string;
  email: string;
  address: string;
}

@Component({
  selector: 'app-add-new-supplier-popup',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    DialogComponent,
    CustomBtnComponent,
    InputTextComponent,
    PhoneInputComponent,
  ],
  templateUrl: './add-new-supplier-popup.component.html',
  styleUrl: './add-new-supplier-popup.component.css',
})
export class AddNewSupplierPopupComponent {
  private readonly fb = inject(FormBuilder);

  readonly open = input<boolean>(false);
  readonly closePopup = output<void>();
  readonly save = output<AddSupplierFormValue>();

  readonly form: FormGroup = this.fb.group({
    supplierName: ['', Validators.required],
    supplierCode: ['', Validators.required],
    phoneNumber: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    address: ['', Validators.required],
  });

  readonly canSave = toSignal(
    this.form.statusChanges.pipe(
      startWith(this.form.status),
      map(() => this.form.valid),
    ),
    { initialValue: this.form.valid },
  );

  onClose(): void {
    this.form.reset();
    this.closePopup.emit();
  }

  onCancel(): void {
    this.onClose();
  }

  onSave(): void {
    if (this.form.valid) {
      this.save.emit(this.form.getRawValue() as AddSupplierFormValue);
      this.form.reset();
      this.closePopup.emit();
    }
  }

  isControlInvalid(controlName: string): boolean {
    const c = this.form.get(controlName);
    return c != null && c.invalid && c.touched;
  }
}
