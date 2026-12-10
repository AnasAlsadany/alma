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
import type { AddressDetailsFormValue } from '../../services/models';
import { InvoiceAddressFormFacade } from '../../services/store/facade';

@Component({
  selector: 'app-add-address-details',
  imports: [TranslateModule, CustomBtnComponent, AddressDetailsFormComponent],
  templateUrl: './add-address-details.component.html',
  styleUrl: './add-address-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddAddressDetailsComponent {
  readonly addressFormFacade = inject(InvoiceAddressFormFacade);

  readonly open = input(false);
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
    this.addressDetailsForm()?.reset();
  }
}
