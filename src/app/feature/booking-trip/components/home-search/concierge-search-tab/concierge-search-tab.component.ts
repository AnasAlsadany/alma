import { Component, signal, inject, ViewChild, ElementRef, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import { RadioInputComponent, RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { FileSizePipe } from 'src/app/shared/pipes/file-size.pipe';
import { formatFileSize, isAllowedFile } from 'src/app/shared/utils/file.util';
import { formatDateToApi } from 'src/app/feature/booking-trip/components/home-search/concierge-search-tab/services/utils/date.util';
import { ConciergeMetaFacade } from 'src/app/feature/concierge-chat/services/store/facade/concierge-meta.facade';
import { ConciergeCreateFacade } from 'src/app/feature/concierge-chat/services/store/facade/concierge-create.facade';
import type { ExistingTrip } from 'src/app/feature/concierge-chat/services/models/concierge-api.model';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import {
  ACCOUNT_PREFIX_SEGMENTS,
  BOOKING_TRIP_BASE_PATH,
  DEFAULT_TAB_ROUTE,
} from '../constants/home-search.constants';
import { ConciergeExistingTripsService } from './services/concierge-existing-trips.service';
import type { UpcomingBooking } from './services/models/upcoming-booking.model';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-concierge-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    TextareaInputComponent,
    RadioInputComponent,
    CustomBtnComponent,
    FileSizePipe,
  ],
  templateUrl: './concierge-search-tab.component.html',
  styleUrl: './concierge-search-tab.component.css',
})
export class ConciergeSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly metaFacade = inject(ConciergeMetaFacade);
  private readonly createFacade = inject(ConciergeCreateFacade);
  private readonly authService = inject(AuthService);
  private readonly existingTripsService = inject(ConciergeExistingTripsService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);

  private static readonly DEFAULT_LOGO = 'assets/FakeImage/Logo_of_Saudia 1.png';

  @ViewChild('fileUpload', { static: false }) fileUploadRef?: ElementRef<HTMLInputElement>;
  @ViewChild('fileUploadExisting', { static: false }) fileUploadExistingRef?: ElementRef<HTMLInputElement>;

  readonly trip_mode = signal<'new_trip' | 'existing_trip'>('new_trip');
  readonly selectedTripId = signal<string | null>(null);
  readonly existing_action = signal<'cancel_modify' | 'others'>('others');
  readonly expandedTrips = signal<Record<string, boolean>>({});
  readonly selectedFile = signal<File | null>(null);
  readonly existingTrips = signal<ExistingTrip[]>([]);
  readonly loadingExistingTrips = signal(false);

  readonly serviceTypeOptions = this.metaFacade.serviceTypeOptions;
  readonly existingActions = this.metaFacade.existingActions;
  readonly travelers = this.createFacade.travelers;
  readonly travelerOptions = computed(() =>
    this.travelers().map((t) => ({ value: t.id, label: t.name })),
  );
  readonly submitting = this.createFacade.submitting;
  readonly isCorporateAdmin = computed(
    () => this.authService.getCurrentUser()?.role === 'corporate_admin',
  );

  get tripTypeOptions(): RadioOption[] {
    return [
      { value: 'new_trip', label: this.translate.instant('SUPPORT_ASSISTANCE_DESK.NEW_TRIP') },
      {
        value: 'existing_trip',
        label: this.translate.instant('SUPPORT_ASSISTANCE_DESK.EXISTING_TRIP'),
      },
    ];
  }

  get supportTypeOptions(): RadioOption[] {
    const fromApi = this.existingActions();
    if (fromApi.length) {
      return fromApi.map((item) => ({ value: item.value, label: item.label }));
    }
    return [
      {
        value: 'cancel_modify',
        label: this.translate.instant('SUPPORT_ASSISTANCE_DESK.CANCEL_MODIFY'),
      },
      { value: 'others', label: this.translate.instant('SUPPORT_ASSISTANCE_DESK.OTHERS') },
    ];
  }

  readonly newTripForm: FormGroup = this.fb.group({
    trip_mode: [this.trip_mode(), Validators.required],
    service_type: ['', Validators.required],
    traveler_id: [null],
    trip_start_date: [null],
    initial_message: ['', Validators.required],
  });

  readonly existingTripForm: FormGroup = this.fb.group({
    trip_mode: [this.trip_mode(), Validators.required],
    trip_id: [null, Validators.required],
    existing_action: [this.existing_action(), Validators.required],
    service_type: ['other', Validators.required],
    initial_message: ['', Validators.required],
  });

  isNewTripFormInvalid(): boolean {
    return this.newTripForm.invalid;
  }

  isExistingTripFormInvalid(): boolean {
    return this.existingTripForm.invalid;
  }

  ngOnInit(): void {
    if (this.isAlmaUser()) {
      this.redirectAlmaAwayFromConcierge();
      return;
    }

    this.metaFacade.loadMeta();
    if (this.isCorporateAdmin()) {
      this.createFacade.loadTravelers();
      this.newTripForm.get('traveler_id')?.setValidators([Validators.required]);
      this.newTripForm.get('traveler_id')?.updateValueAndValidity();
    }
  }

  onTripTypeChange(value: string | number): void {
    const tripMode = value as 'new_trip' | 'existing_trip';
    this.trip_mode.set(tripMode);
    this.newTripForm.patchValue({ trip_mode: tripMode });
    this.existingTripForm.patchValue({ trip_mode: tripMode });
    if (tripMode === 'new_trip') {
      this.selectedTripId.set(null);
      this.expandedTrips.set({});
      return;
    }
    this.loadUpcomingTrips();
  }

  toggleTrip(tripId: string): void {
    const trip = this.existingTrips().find((item) => item.id === tripId);
    if (!trip) {
      return;
    }

    const current = this.expandedTrips();
    const isOpen = !!current[tripId];
    this.expandedTrips.set({
      ...current,
      [tripId]: !isOpen,
    });

    if (!isOpen) {
      this.selectedTripId.set(trip.trip_id);
      this.existingTripForm.patchValue({ trip_id: trip.trip_id });
    } else {
      this.selectedTripId.set(null);
      this.existingTripForm.patchValue({ trip_id: null });
    }
  }

  onSupportTypeChange(value: string | number): void {
    const action = value as 'cancel_modify' | 'others';
    this.existing_action.set(action);
    this.existingTripForm.patchValue({ existing_action: action });
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const file = input.files[0];
      if (isAllowedFile(file)) {
        this.selectedFile.set(file);
      }
    }
  }

  removeFile(): void {
    this.selectedFile.set(null);
    const fileInput =
      this.trip_mode() === 'new_trip'
        ? this.fileUploadRef?.nativeElement
        : this.fileUploadExistingRef?.nativeElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getFileName(): string {
    return this.selectedFile()?.name ?? '';
  }

  getFileSize(): string {
    const file = this.selectedFile();
    return file ? formatFileSize(file.size) : '';
  }

  isTripExpanded(tripId: string): boolean {
    return this.expandedTrips()[tripId] || false;
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'booked':
      case 'upcoming':
      case 'completed':
        return 'badge-success';
      case 'pending':
      case 'hold':
        return 'badge-warning';
      case 'cancelled':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  sendRequest(): void {
    const isNew = this.trip_mode() === 'new_trip';
    const form = isNew ? this.newTripForm : this.existingTripForm;

    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    const value = form.value;
    const file = this.selectedFile();
    const tripStartDate = formatDateToApi(value.trip_start_date);

    if (file) {
      const formData = new FormData();
      formData.append('trip_mode', value.trip_mode);
      formData.append('service_type', value.service_type);
      formData.append('initial_message', value.initial_message);
      if (value.traveler_id) {
        formData.append('traveler_id', String(value.traveler_id));
      }
      if (tripStartDate) {
        formData.append('trip_start_date', tripStartDate);
      }
      if (!isNew) {
        formData.append('existing_action', value.existing_action);
        formData.append('trip_id', value.trip_id);
      }
      formData.append('files[]', file);
      this.createFacade.create(formData).subscribe({
        next: (response) => {
          if (response) {
            this.resetForms(form, isNew);
          }
        },
      });
      return;
    }

    const payload = {
      trip_mode: value.trip_mode,
      service_type: value.service_type,
      initial_message: value.initial_message,
      ...(value.traveler_id ? { traveler_id: Number(value.traveler_id) } : {}),
      ...(tripStartDate ? { trip_start_date: tripStartDate } : {}),
      ...(!isNew
        ? {
            existing_action: value.existing_action,
            trip_id: value.trip_id,
          }
        : {}),
    };

    this.createFacade.create(payload).subscribe({
      next: (response) => {
        if (response) {
          this.resetForms(form, isNew);
        }
      }
    });
  }

  private resetForms(form: FormGroup, isNew: boolean): void {
    form.reset();
    this.selectedFile.set(null);
    if (isNew) {
      this.newTripForm.patchValue({ trip_mode: 'new_trip' });
    } else {
      this.existingTripForm.patchValue({
        trip_mode: 'existing_trip',
        existing_action: 'others',
      });
    }
  }

  private loadUpcomingTrips(): void {
    this.loadingExistingTrips.set(true);
    this.existingTripsService
      .getUpcomingBookings()
      .pipe(finalize(() => this.loadingExistingTrips.set(false)))
      .subscribe({
        next: (bookings) => {
          this.existingTrips.set(bookings.map((booking) => this.mapBookingToExistingTrip(booking)));
        },
        error: () => {
          this.existingTrips.set([]);
        },
      });
  }

  private mapBookingToExistingTrip(dto: UpcomingBooking): ExistingTrip {
    const travelers = dto.travelers ?? [];
    return {
      id: String(dto.id),
      trip_id: String(dto.trip_id ?? dto.id),
      trip_name: dto.title,
      start_date: this.formatTripDate(dto.start_date),
      end_date: this.formatTripDate(dto.end_date),
      traveler_name: travelers[0]?.name ?? '',
      traveler_count: travelers.length || undefined,
      status: this.capitalize(dto.status ?? dto.raw_status ?? 'Upcoming'),
      airline: dto.title,
      airline_logo: ConciergeSearchTabComponent.DEFAULT_LOGO,
    };
  }

  private formatTripDate(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }
    const normalized = value.includes('T') ? value : value.replace(' ', 'T');
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }
    return parsed.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  private capitalize(value: string): string {
    if (!value) {
      return value;
    }
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  private isAlmaUser(): boolean {
    return this.authService.getCurrentUser()?.role?.toLowerCase() === 'super_admin';
  }

  private redirectAlmaAwayFromConcierge(): void {
    const prefix =
      ACCOUNT_PREFIX_SEGMENTS.find(({ segment }) => this.router.url.includes(segment))?.prefix ?? '';
    const route = prefix
      ? `/${prefix}/${BOOKING_TRIP_BASE_PATH}/${DEFAULT_TAB_ROUTE}`
      : `/${BOOKING_TRIP_BASE_PATH}/${DEFAULT_TAB_ROUTE}`;
    void this.router.navigate([route], { replaceUrl: true });
  }
}
