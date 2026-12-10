import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { ConfirmCardComponent } from 'shared/components/cards/confirm-card/confirm-card.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import {
  AddAddressDetailsComponent,
  EditAddressDetailsComponent,
} from './popups';
import type {
  AddressDetailsFormValue,
  InvoiceAddress,
  InvoiceAddressPayload,
  InvoiceProfile,
} from './services/models';
import {
  InvoiceAddressFormFacade,
  InvoiceAddressListFacade,
  InvoiceProfileListFacade,
} from './services/store/facade';

@Component({
  selector: 'app-invoice-profile-feature',
  imports: [
    TranslateModule,
    CustomBtnComponent,
    ConfirmCardComponent,
    PageHeadComponent,
    AddAddressDetailsComponent,
    EditAddressDetailsComponent,
  ],
  templateUrl: './invoice-profile-feature.component.html',
  styleUrl: './invoice-profile-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceProfileFeatureComponent implements OnInit {
  private readonly router = inject(Router);

  readonly profileFacade = inject(InvoiceProfileListFacade);
  readonly addressFacade = inject(InvoiceAddressListFacade);
  readonly addressFormFacade = inject(InvoiceAddressFormFacade);

  readonly tooltipVisible = signal(false);
  readonly tooltipText = signal('');
  readonly tooltipX = signal(0);
  readonly tooltipY = signal(0);
  readonly showDeleteBillingConfirm = signal(false);
  readonly showDeleteAddressConfirm = signal(false);
  readonly deleteBillingId = signal<number | null>(null);
  readonly deleteAddressId = signal<number | null>(null);
  readonly showAddressSlider = signal(false);
  readonly editAddressData = signal<InvoiceAddress | null>(null);

  ngOnInit(): void {
    this.profileFacade.load();
    this.addressFacade.load();
  }

  onAddBillingProfile(): void {
    this.router.navigate(['/corporate/add-invoice-profile']);
  }

  onEditBillingProfile(profile: InvoiceProfile): void {
    this.router.navigate(['/corporate/edit-invoice-profile', profile.id]);
  }

  onDeleteBillingProfile(profile: InvoiceProfile): void {
    this.deleteBillingId.set(profile.id);
    this.showDeleteBillingConfirm.set(true);
  }

  confirmDeleteBilling(): void {
    const id = this.deleteBillingId();
    if (id) {
      this.profileFacade.delete(id);
    }
    this.showDeleteBillingConfirm.set(false);
    this.deleteBillingId.set(null);
  }

  cancelDeleteBilling(): void {
    this.showDeleteBillingConfirm.set(false);
    this.deleteBillingId.set(null);
  }

  onSetDefaultBilling(profile: InvoiceProfile): void {
    this.profileFacade.setDefault(profile.id, true);
  }

  onAddAddress(): void {
    this.editAddressData.set(null);
    this.showAddressSlider.set(true);
  }

  onEditAddress(address: InvoiceAddress): void {
    this.editAddressData.set(address);
    this.showAddressSlider.set(true);
  }

  onDeleteAddress(address: InvoiceAddress): void {
    this.deleteAddressId.set(address.id);
    this.showDeleteAddressConfirm.set(true);
  }

  confirmDeleteAddress(): void {
    const id = this.deleteAddressId();
    if (id) {
      this.addressFacade.delete(id);
    }
    this.showDeleteAddressConfirm.set(false);
    this.deleteAddressId.set(null);
  }

  cancelDeleteAddress(): void {
    this.showDeleteAddressConfirm.set(false);
    this.deleteAddressId.set(null);
  }

  onSetDefaultAddress(address: InvoiceAddress): void {
    this.addressFacade.setDefault(address.id, true);
  }

  onCloseAddressSlider(): void {
    this.showAddressSlider.set(false);
    this.editAddressData.set(null);
  }

  onSaveAddress(formValue: AddressDetailsFormValue): void {
    const payload: InvoiceAddressPayload = {
      address_display_name: formValue.address_display_name,
      address: formValue.address,
      city: formValue.city,
      country_id: Number(formValue.country_id),
      is_default: formValue.is_default,
    };

    const onSuccess = (): void => {
      this.onCloseAddressSlider();
      this.addressFacade.load();
    };

    if (formValue.id) {
      this.addressFormFacade.update(formValue.id, payload, onSuccess);
      return;
    }

    this.addressFormFacade.create(payload, onSuccess);
  }

  showTooltip(event: MouseEvent, text: string): void {
    this.tooltipText.set(text);
    this.tooltipX.set(event.clientX + 10);
    this.tooltipY.set(event.clientY + 10);
    this.tooltipVisible.set(true);
  }

  hideTooltip(): void {
    this.tooltipVisible.set(false);
  }
}
