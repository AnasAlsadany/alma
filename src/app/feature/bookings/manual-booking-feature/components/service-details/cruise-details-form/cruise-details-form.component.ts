import { Component, Input, inject } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { ManualBookingWizardFacade } from '../../../services/state/manual-booking-wizard.facade';
import type { OfflineCruiseReference } from '../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../utils/mappers/offline-booking-payload.mapper';

@Component({
  selector: 'app-cruise-details-form',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent, SelectInputComponent],
  templateUrl: './cruise-details-form.component.html',
})
export class CruiseDetailsFormComponent {
  private readonly facade = inject(ManualBookingWizardFacade);

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineCruiseReference | null {
    return this.facade.serviceReference() as OfflineCruiseReference | null;
  }

  get cruiseLineOptions() {
    return this.ref?.cruise_lines ? lookupToSelectOptions(this.ref.cruise_lines) : [];
  }

  get shipOptions() {
    const ships = this.ref?.ships ?? [];
    const lineId = this.formGroup.get('cruise_line_id')?.value;
    const filtered = lineId
      ? ships.filter((s) => s.cruise_line_id === Number(lineId))
      : ships;
    return lookupToSelectOptions(filtered);
  }

  get portOptions() {
    return this.ref?.ports ? lookupToSelectOptions(this.ref.ports) : [];
  }

  get tripTypeOptions() {
    return this.facade.getStringRefOptions('trip_types');
  }

  get cabinCategoryOptions() {
    return this.facade.getStringRefOptions('cabin_categories');
  }
}
