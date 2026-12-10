import {
  Component,
  Input,
  effect,
  inject,
  Injector,
  OnDestroy,
  OnInit,
  runInInjectionContext,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { ManualBookingWizardFacade } from '../../../services/state/manual-booking-wizard.facade';
import type {
  OfflineHolidayPackageReference,
  OfflineLookupItem,
} from '../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../utils/mappers/offline-booking-payload.mapper';

@Component({
  selector: 'app-holiday-package-details-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './holiday-package-details-form.component.html',
})
export class HolidayPackageDetailsFormComponent implements OnInit, OnDestroy {
  private readonly facade = inject(ManualBookingWizardFacade);
  private readonly injector = inject(Injector);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineHolidayPackageReference | null {
    const reference = this.facade.serviceReference();
    if (Array.isArray(reference)) {
      return { packages: reference as OfflineLookupItem[], package_types: [] };
    }
    return reference as OfflineHolidayPackageReference | null;
  }

  get packagesList(): OfflineLookupItem[] {
    return this.ref?.packages ?? this.ref?.holiday_packages ?? [];
  }

  get packageOptions() {
    return lookupToSelectOptions(this.packagesList);
  }

  get hasPackageOptions(): boolean {
    return this.packageOptions.length > 0;
  }

  ngOnInit(): void {
    const packageControl = this.formGroup.get('holiday_package_id');
    const packageTypeControl = this.formGroup.get('package_type');
    if (!packageControl || !packageTypeControl) {
      return;
    }

    packageTypeControl.disable({ emitEvent: false });

    this.subscriptions.add(
      packageControl.valueChanges.subscribe((packageId) => {
        this.syncFromSelectedPackage(packageId);
      }),
    );

    this.syncFromSelectedPackage(packageControl.value);

    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.facade.serviceReference();
        this.syncFromSelectedPackage(packageControl.value);
      });
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onHolidayPackageSelected(packageId: unknown): void {
    this.syncFromSelectedPackage(packageId);
  }

  private syncFromSelectedPackage(packageId: unknown): void {
    const packageTypeControl = this.formGroup.get('package_type');
    if (!packageTypeControl) {
      return;
    }

    if (!this.hasPackageOptions || packageId == null || packageId === '') {
      if (!packageId) {
        packageTypeControl.setValue('', { emitEvent: false });
        this.formGroup.patchValue({ duration: null }, { emitEvent: false });
      }
      return;
    }

    const selectedPackage = this.packagesList.find(
      (item) => String(item.id) === String(packageId),
    );
    if (!selectedPackage) {
      return;
    }

    const patch: { duration?: number | null } = {};

    const packageType = selectedPackage.package_type?.trim();
    if (packageType) {
      packageTypeControl.setValue(packageType, { emitEvent: false });
    }

    if (selectedPackage.duration_days != null) {
      patch.duration = selectedPackage.duration_days;
    }

    if (Object.keys(patch).length > 0) {
      this.formGroup.patchValue(patch, { emitEvent: false });
    }
  }
}
