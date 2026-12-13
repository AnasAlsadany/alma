import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LoadingSpinnerComponent } from 'src/app/shared/components/loading/loading-spinner.component';
import { QrCodeComponent } from 'src/app/shared/components/qr-code/qr-code.component';
import { EsimSummaryCardComponent } from '../../shared/components/esim-summary-card/esim-summary-card.component';
import { EsimBookingsApiService } from '../../shared/api/esim-bookings-api.service';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { EsimBooking } from '../../shared/models/esim-bookings.model';
import { buildEsimFareSummary } from '../../shared/utils/esim-fare-summary.util';
import { CopyFieldComponent } from './components/copy-field/copy-field.component';

@Component({
  selector: 'app-esim-order-success',
  standalone: true,
  imports: [
    TranslateModule,
    FareSummaryComponent,
    LoadingSpinnerComponent,
    QrCodeComponent,
    EsimSummaryCardComponent,
    CopyFieldComponent,
  ],
  templateUrl: './esim-order-success.component.html',
  styleUrl: './esim-order-success.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimOrderSuccessComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly bookingsApi = inject(EsimBookingsApiService);
  private readonly stateService = inject(EsimBookingStateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly booking = signal<EsimBooking | null>(null);
  readonly loading = signal<boolean>(true);
  readonly failed = signal<boolean>(false);

  readonly destination = computed(() => this.booking()?.destination ?? null);
  readonly plan = computed(() => this.booking()?.plan ?? null);
  readonly product = computed(() => this.booking()?.esim ?? null);
  readonly isInPolicy = computed(() => this.booking()?.is_in_policy ?? null);
  readonly providerName = computed(() => this.booking()?.provider?.name ?? '');
  readonly supportedCountries = this.stateService.supportedCountries;
  readonly supportedCountriesCount = computed(
    () => this.product()?.supported_countries_count ?? null,
  );

  readonly bookingReference = computed(() => {
    const booking = this.booking();
    if (!booking) {
      return '';
    }
    return booking.booking_id || String(booking.id);
  });

  readonly confirmationCode = computed(() => {
    const booking = this.booking();
    return (
      booking?.fulfillment?.confirmation_code ??
      booking?.confirmation_number ??
      ''
    );
  });
  readonly activationCode = computed(
    () => this.booking()?.fulfillment?.activation_code ?? '',
  );
  readonly smdpAddress = computed(
    () => this.booking()?.fulfillment?.smdp_address ?? '',
  );

  readonly lpaValue = computed(() => {
    const smdp = this.smdpAddress().trim();
    const activation = this.activationCode().trim();
    return smdp && activation ? `LPA:1$${smdp}$${activation}` : '';
  });
  readonly hasFulfillment = computed(() => !!this.lpaValue());

  readonly fareSummary = computed(() =>
    buildEsimFareSummary(this.booking()?.pricing ?? null),
  );
  readonly baseFareTranslateParams = computed(() => ({
    count: this.booking()?.quantity ?? 1,
  }));

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.loading.set(false);
      this.failed.set(true);
      return;
    }

    const cached = this.stateService.lastCreatedBooking();
    if (cached && cached.id === id) {
      this.booking.set(cached);
      this.loading.set(false);
      return;
    }

    this.loadBooking(id);
  }

  private loadBooking(id: number): void {
    this.loading.set(true);
    this.failed.set(false);
    this.bookingsApi
      .getBooking(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (booking) => {
          this.booking.set(booking ?? null);
          this.failed.set(!booking);
          this.loading.set(false);
        },
        error: () => {
          this.booking.set(null);
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }
}
