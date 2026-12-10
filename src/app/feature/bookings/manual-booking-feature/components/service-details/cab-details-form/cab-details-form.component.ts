import {
  ChangeDetectionStrategy,
  Component,
  Input,
  computed,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { ManualBookingWizardFacade } from '../../../services/state/manual-booking-wizard.facade';
import type { OfflineCabReference } from '../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../utils/mappers/offline-booking-payload.mapper';

@Component({
  selector: 'app-cab-details-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent, SelectInputComponent, CustomDatePickerComponent, CheckboxInputComponent],
  templateUrl: './cab-details-form.component.html',
})
export class CabDetailsFormComponent implements OnInit, OnDestroy {
  private readonly facade = inject(ManualBookingWizardFacade);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  private readonly cabReference = computed(
    () => this.facade.serviceReference() as OfflineCabReference | null,
  );

  readonly subtypeOptions = computed(() => this.facade.getStringRefOptions('subtypes'));

  readonly vehicleOptions = computed(() => {
    const vehicles = this.cabReference()?.vehicles ?? [];
    return lookupToSelectOptions(vehicles);
  });

  readonly locationOptions = computed(() => {
    const locations = this.cabReference()?.locations ?? [];
    return lookupToSelectOptions(locations);
  });

  get isRental(): boolean {
    return this.formGroup.get('subtype')?.value === 'rental';
  }

  ngOnInit(): void {
    this.facade.updateCabRentalValidators(this.formGroup);

    this.subscriptions.add(
      this.formGroup.get('subtype')!.valueChanges.subscribe(() => {
        this.facade.updateCabRentalValidators(this.formGroup);
      }),
    );

    this.subscriptions.add(
      this.formGroup.get('vehicle_id')!.valueChanges.subscribe((vehicleId) => {
        this.syncVehicleType(vehicleId);
      }),
    );

    this.syncVehicleType(this.formGroup.get('vehicle_id')?.value);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private syncVehicleType(vehicleId: unknown): void {
    if (vehicleId == null || vehicleId === '') {
      this.formGroup.patchValue({ vehicle_type: '' }, { emitEvent: false });
      return;
    }

    const vehicle = this.cabReference()?.vehicles?.find(
      (item) => String(item.id) === String(vehicleId),
    );

    this.formGroup.patchValue(
      { vehicle_type: vehicle?.vehicle_type ?? '' },
      { emitEvent: false },
    );
  }
}
