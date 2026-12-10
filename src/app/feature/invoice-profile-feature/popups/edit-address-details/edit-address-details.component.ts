import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { AddressDetailsFormComponent } from '../../components';
import type { InvoiceAddress, AddressDetailsFormValue } from '../../services/models';
import { InvoiceAddressFormFacade } from '../../services/store/facade';

@Component({
  selector: 'app-edit-address-details',
  imports: [TranslateModule, CustomBtnComponent, AddressDetailsFormComponent],
  templateUrl: './edit-address-details.component.html',
  styleUrl: './edit-address-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditAddressDetailsComponent {
  readonly addressFormFacade = inject(InvoiceAddressFormFacade);

  readonly open = input(false);
  readonly data = input<InvoiceAddress | null>(null);
  readonly close = output<void>();
  readonly save = output<AddressDetailsFormValue>();

  readonly addressDetailsForm = viewChild(AddressDetailsFormComponent);

  onClose(): void {
    this.addressDetailsForm()?.reset();
    this.close.emit();
  }

  onBackdropClick(): void {
    this.onClose();
  }

  onSubmit(): void {
    this.addressDetailsForm()?.submit();
  }

  onSave(formValue: AddressDetailsFormValue): void {
    this.save.emit(formValue);
  }
}
