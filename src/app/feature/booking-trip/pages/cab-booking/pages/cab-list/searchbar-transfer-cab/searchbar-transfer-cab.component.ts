import { Component, computed, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CabSearchFacade, CabSearchStore, CabsType, toCabsType } from '../../../services';
import { toISODateString } from '../../../utils/cab-search.utils';

@Component({
  selector: 'app-searchbar-transfer-cab',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-transfer-cab.component.html',
  styleUrl: './searchbar-transfer-cab.component.css',
})
export class SearchbarTransferCabComponent {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly cabSearchStore = inject(CabSearchStore);
  private readonly cabSearchFacade = inject(CabSearchFacade);
  private readonly destroyRef = inject(DestroyRef);

  // --- Options ---

  readonly typeOptions: SelectOption[] = [
    { value: CabsType.Rental, label: 'CAB_BOOKING.RENTAL' },
    { value: CabsType.Transfer, label: 'CAB_BOOKING.TRANSFER' },
  ];

  readonly locationOptions = computed<SelectOption[]>(() =>
    this.cabSearchFacade.locations().map((loc) => ({
      value: loc.id.toString(),
      label: loc.displayName || loc.name,
    })),
  );

  readonly timeOptions: SelectOption[] = [
    { value: '08:00', label: '08:00 AM' },
    { value: '09:00', label: '09:00 AM' },
    { value: '10:00', label: '10:00 AM' },
    { value: '11:00', label: '11:00 AM' },
    { value: '12:00', label: '12:00 PM' },
    { value: '13:00', label: '01:00 PM' },
    { value: '14:00', label: '02:00 PM' },
    { value: '15:00', label: '03:00 PM' },
    { value: '16:00', label: '04:00 PM' },
    { value: '17:00', label: '05:00 PM' },
    { value: '18:00', label: '06:00 PM' },
  ];

  // --- Form (Transfer: no return date / drop-off time) ---

  readonly cabSearchForm = this.fb.group({
    type: [CabsType.Transfer as string],
    pickUpLocation: ['', Validators.required],
    dropOffLocation: ['', Validators.required],
    pickUpDate: ['', Validators.required],
    pickUpTime: ['10:00', Validators.required],
  });

  constructor() {
    this.populateFromStore();

    // Switching type updates the store so CabListComponent swaps the searchbar component
    this.cabSearchForm.get('type')?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => {
        this.cabSearchStore.updateState({ serviceType: toCabsType(type) });
      });
  }

  // --- Actions ---

  onSubmit(): void {
    if (this.cabSearchForm.invalid) {
      this.cabSearchForm.markAllAsTouched();
      return;
    }

    const fv = this.cabSearchForm.value;
    const pickupLoc = this.cabSearchFacade
      .locations()
      .find((l) => l.id.toString() === String(fv.pickUpLocation));
    const dropoffLoc = this.cabSearchFacade
      .locations()
      .find((l) => l.id.toString() === String(fv.dropOffLocation));

    this.cabSearchStore.updateState({
      serviceType: CabsType.Transfer,
      pickupLocationId: pickupLoc ? Number(pickupLoc.id) : null,
      pickupCity: pickupLoc?.city ?? null,
      pickupCountry: pickupLoc?.country ?? null,
      dropoffLocationId: dropoffLoc ? Number(dropoffLoc.id) : null,
      dropoffCity: dropoffLoc?.city ?? null,
      pickupDate: toISODateString(fv.pickUpDate) || null,
      returnDate: null,
      pickupTime: fv.pickUpTime || null,
      dropoffTime: null,
      page: 1,
    });
  }

  swapLocations(): void {
    const pickUp = this.cabSearchForm.get('pickUpLocation')?.value;
    const dropOff = this.cabSearchForm.get('dropOffLocation')?.value;
    this.cabSearchForm.patchValue({ pickUpLocation: dropOff, dropOffLocation: pickUp });
  }

  resolveLocationLabel(id: string | null | undefined): string {
    if (!id) return '';
    const loc = this.cabSearchFacade.locations().find((l) => l.id.toString() === String(id));
    return loc?.displayName || loc?.name || id;
  }

  getFormattedDate(controlName: string): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    if (!val) return this.translate.instant('CAB_BOOKING.SELECT_DATE');
    const date = new Date(val);
    if (isNaN(date.getTime())) return this.translate.instant('CAB_BOOKING.SELECT_DATE');
    return date.toLocaleDateString(this.translate.currentLang || 'en', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  getTimeDisplay(controlName: string): string {
    return this.cabSearchForm.get(controlName)?.value || '';
  }

  // --- Private ---

  private populateFromStore(): void {
    const s = this.cabSearchStore.state();
    const todayIso = toISODateString(new Date());

    this.cabSearchForm.patchValue(
      {
        type: CabsType.Transfer,
        pickUpLocation: s.pickupLocationId ? String(s.pickupLocationId) : '',
        dropOffLocation: s.dropoffLocationId ? String(s.dropoffLocationId) : '',
        pickUpDate: s.pickupDate || todayIso,
        pickUpTime: s.pickupTime || '10:00',
      },
      { emitEvent: false },
    );
  }
}
