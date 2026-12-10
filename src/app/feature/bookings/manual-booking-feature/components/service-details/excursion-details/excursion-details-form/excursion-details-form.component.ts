import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import type { RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { ManualBookingWizardFacade } from '../../../../services/state/manual-booking-wizard.facade';
import type { OfflineExcursionType } from '../../../../services/models/offline-bookings.model';
import { formatYmd, updateExcursionValidators } from '../../../../utils/offline-excursion-details.util';
import { formatSeatSelectionLabel } from '../../../../utils/offline-excursion-seat-map.util';
import { ExcursionSeatSelectionPopupComponent } from '../excursion-seat-selection-popup/excursion-seat-selection-popup.component';

@Component({
  selector: 'app-excursion-details-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    RadioInputComponent,
    ExcursionSeatSelectionPopupComponent,
  ],
  templateUrl: './excursion-details-form.component.html',
  styleUrl: './excursion-details-form.component.css',
})
export class ExcursionDetailsFormComponent implements OnInit, OnDestroy {
  readonly facade = inject(ManualBookingWizardFacade);
  private readonly translate = inject(TranslateService);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  readonly seatPopupOpen = signal(false);

  get excursionTypeOptions(): SelectOption[] {
    return [
      { value: 'all_activity', label: this.translate.instant('ALL_ACTIVITY') },
      { value: 'dining', label: this.translate.instant('DINING') },
      { value: 'movie', label: this.translate.instant('MOVIE') },
    ];
  }

  readonly catalogModeOptions: RadioOption[] = [
    { value: 'ids', label: 'CATALOG_IDS' },
    { value: 'strings', label: 'SNAPSHOT_STRINGS' },
  ];

  get isIdsMode(): boolean {
    return this.formGroup.get('catalog_mode')?.value !== 'strings';
  }

  get excursionType(): OfflineExcursionType {
    return (this.formGroup.get('excursion_type')?.value || 'all_activity') as OfflineExcursionType;
  }

  get isAllActivity(): boolean {
    return this.excursionType === 'all_activity';
  }

  get isDining(): boolean {
    return this.excursionType === 'dining';
  }

  get isMovie(): boolean {
    return this.excursionType === 'movie';
  }

  get needsLocation(): boolean {
    return this.isAllActivity || this.isDining;
  }

  get selectedSeatIds(): number[] {
    const value = this.formGroup.get('seat_ids')?.value;
    return Array.isArray(value) ? value.map(Number).filter((id) => Number.isFinite(id) && id > 0) : [];
  }

  get selectedSeatLabels(): string {
    const byId = new Map(
      this.facade.excursionSeatsRaw().map((seat) => {
        const label = String(seat.seat_code || seat.label || seat.id);
        const seatType = String(seat.seat_type || '').trim();
        return [
          Number(seat.id),
          seatType ? formatSeatSelectionLabel({ label, seatType }) : label,
        ] as const;
      }),
    );
    return this.selectedSeatIds
      .map(
        (id) =>
          byId.get(id) ||
          this.facade.excursionSeatOptions().find((o) => Number(o.value) === id)?.label ||
          String(id),
      )
      .join(', ');
  }

  get maxSelectableSeats(): number | undefined {
    const adults = Number(this.formGroup.get('adults')?.value);
    const children = Number(this.formGroup.get('children')?.value);
    const infants = Number(this.formGroup.get('infants')?.value);
    const total =
      (Number.isFinite(adults) && adults > 0 ? adults : 0) +
      (Number.isFinite(children) && children > 0 ? children : 0) +
      (Number.isFinite(infants) && infants > 0 ? infants : 0);
    return total > 0 ? total : undefined;
  }

  openSeatPopup(): void {
    if (!this.formGroup.get('movie_showtime_id')?.value) {
      return;
    }
    this.seatPopupOpen.set(true);
  }

  closeSeatPopup(): void {
    this.seatPopupOpen.set(false);
  }

  onSeatsConfirmed(seatIds: number[]): void {
    this.formGroup.patchValue({ seat_ids: seatIds }, { emitEvent: false });
    this.seatPopupOpen.set(false);
  }

  ngOnInit(): void {
    updateExcursionValidators(this.formGroup);
    this.reloadCascadeFromCurrentValues();

    this.subscriptions.add(
      this.formGroup.get('excursion_type')!.valueChanges.subscribe((type: OfflineExcursionType) => {
        this.resetTypeFields();
        updateExcursionValidators(this.formGroup);
        this.facade.clearExcursionLookups();
        this.loadTypeLookups(type);
      }),
    );

    this.subscriptions.add(
      this.formGroup.get('catalog_mode')!.valueChanges.subscribe(() => {
        this.resetCatalogFields();
        updateExcursionValidators(this.formGroup);
        this.reloadIdsCascade();
      }),
    );

    this.subscriptions.add(
      this.formGroup.get('location_id')!.valueChanges.subscribe((locationId: number | null) => {
        this.formGroup.patchValue(
          { activity_id: null, package_id: null, movie_showtime_id: null, seat_ids: [] },
          { emitEvent: false },
        );
        this.facade.excursionActivityOptions.set([]);
        this.facade.excursionPackageOptions.set([]);
        this.facade.excursionShowtimeOptions.set([]);
        if (this.isIdsMode && this.needsLocation && locationId) {
          this.facade.loadExcursionActivities(this.excursionType, locationId);
        }
      }),
    );

    this.subscriptions.add(
      this.formGroup.get('activity_id')!.valueChanges.subscribe((activityId: number | null) => {
        this.formGroup.patchValue(
          { package_id: null, movie_showtime_id: null, seat_ids: [], meal_item_id: null },
          { emitEvent: false },
        );
        this.facade.excursionPackageOptions.set([]);
        this.facade.excursionShowtimeOptions.set([]);
        this.facade.excursionSeatOptions.set([]);
        this.facade.excursionSeatsRaw.set([]);
        this.facade.excursionFnbOptions.set([]);
        this.loadAfterActivity(activityId);
      }),
    );

    this.subscriptions.add(
      this.formGroup.get('activity_date')!.valueChanges.subscribe(() => {
        if (this.isMovie && this.isIdsMode) {
          this.loadMovieShowtimes();
        }
      }),
    );

    this.subscriptions.add(
      this.formGroup.get('movie_showtime_id')!.valueChanges.subscribe((showtimeId: number | null) => {
        this.formGroup.patchValue({ seat_ids: [], meal_item_id: null }, { emitEvent: false });
        this.facade.excursionSeatOptions.set([]);
        this.facade.excursionSeatsRaw.set([]);
        this.facade.excursionFnbOptions.set([]);
        if (showtimeId) {
          this.facade.loadExcursionSeats(showtimeId);
          this.facade.loadExcursionFnb(showtimeId);
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadTypeLookups(type: OfflineExcursionType): void {
    if (type === 'all_activity' || type === 'dining') {
      this.facade.loadExcursionLocations(type);
    }
    if (type === 'all_activity') {
      this.facade.loadExcursionCategories(type);
    }
    if (type === 'movie' && this.isIdsMode) {
      this.facade.loadExcursionActivities(type);
    }
  }

  private loadAfterActivity(activityId: number | null): void {
    if (!this.isIdsMode || !activityId) {
      return;
    }
    if (this.isAllActivity || this.isDining) {
      this.facade.loadExcursionPackages(activityId);
    }
    if (this.isMovie) {
      this.loadMovieShowtimes();
    }
  }

  private loadMovieShowtimes(): void {
    const activityId = Number(this.formGroup.get('activity_id')?.value);
    const date = formatYmd(this.formGroup.get('activity_date')?.value);
    if (!activityId || !date) {
      return;
    }
    this.facade.loadExcursionShowtimes(activityId, date);
  }

  private reloadCascadeFromCurrentValues(): void {
    this.loadTypeLookups(this.excursionType);
    this.reloadIdsCascade();
  }

  private reloadIdsCascade(): void {
    if (!this.isIdsMode) {
      return;
    }

    const type = this.excursionType;
    const locationId = Number(this.formGroup.get('location_id')?.value);
    if (this.needsLocation && locationId) {
      this.facade.loadExcursionActivities(type, locationId);
    }

    const activityId = Number(this.formGroup.get('activity_id')?.value);
    this.loadAfterActivity(activityId || null);

    const showtimeId = Number(this.formGroup.get('movie_showtime_id')?.value);
    if (this.isMovie && showtimeId) {
      this.facade.loadExcursionSeats(showtimeId);
      this.facade.loadExcursionFnb(showtimeId);
    }
  }

  private resetTypeFields(): void {
    this.formGroup.patchValue(
      {
        location_id: null,
        category_id: null,
        category_name: '',
        activity_id: null,
        activity_name: '',
        package_id: null,
        package_name: '',
        time: '',
        start_time: '',
        movie_showtime_id: null,
        cinema_name: '',
        seat_ids: [],
        seat_labels: '',
        meal_item_id: null,
      },
      { emitEvent: false },
    );
  }

  private resetCatalogFields(): void {
    this.formGroup.patchValue(
      {
        category_id: null,
        category_name: '',
        activity_id: null,
        activity_name: '',
        package_id: null,
        package_name: '',
        movie_showtime_id: null,
        cinema_name: '',
        seat_ids: [],
        seat_labels: '',
        meal_item_id: null,
        start_time: '',
      },
      { emitEvent: false },
    );
  }
}
