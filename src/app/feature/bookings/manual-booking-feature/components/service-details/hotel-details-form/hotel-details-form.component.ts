import { Component, Input, inject } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { ManualBookingWizardFacade } from '../../../services/state/manual-booking-wizard.facade';
import type { OfflineHotelReference } from '../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../utils/mappers/offline-booking-payload.mapper';

@Component({
  selector: 'app-hotel-details-form',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent, SelectInputComponent, CustomDatePickerComponent],
  templateUrl: './hotel-details-form.component.html',
})
export class HotelDetailsFormComponent {
  private readonly facade = inject(ManualBookingWizardFacade);

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineHotelReference | null {
    return this.facade.serviceReference() as OfflineHotelReference | null;
  }

  get hotelOptions() {
    return this.ref?.hotels ? lookupToSelectOptions(this.ref.hotels) : [];
  }

  get roomTypeOptions() {
    return this.facade.getStringRefOptions('room_types');
  }

  get packageTypeOptions() {
    return this.facade.getStringRefOptions('package_types');
  }
}
