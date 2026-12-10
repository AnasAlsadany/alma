import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { switchMap, throwError, of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import {
  InvoiceSharedComponent,
  type CustomerSupport,
  type InclusionItem,
  type InvoiceData,
  type ServiceInformation,
  type TravelerDetail,
} from '../../../../../../shared/components/invoice-shared';
import { TrainBookingFacade } from '../../services/state/train-booking.facade';

@Component({
  selector: 'app-train-e-ticket',
  standalone: true,
  imports: [InvoiceSharedComponent, CustomBtnComponent, TranslateModule],
  templateUrl: './train-e-ticket.component.html',
  styleUrl: './train-e-ticket.component.css',
})
export class TrainETicketComponent implements OnInit, OnDestroy {
  private static readonly BODY_PRINT_CLASS = 'e-ticket-print-page';
  private readonly route = inject(ActivatedRoute);
  private readonly trainBookingFacade = inject(TrainBookingFacade);
  private readonly toastr = inject(ToastrService);
  readonly invoiceData = signal<InvoiceData | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly hasError = computed(() => this.error() != null);
  readonly hasData = computed(() => this.invoiceData() != null);

  ngOnInit(): void {
    document.body.classList.add(TrainETicketComponent.BODY_PRINT_CLASS);
  }

  ngOnDestroy(): void {
    document.body.classList.remove(TrainETicketComponent.BODY_PRINT_CLASS);
  }

  onDownloadTicket(): void {
    window.print();
  }

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get('id');
          const bookingId = id ? parseInt(id, 10) : NaN;
          if (Number.isNaN(bookingId)) {
            return throwError(() => new Error('Invalid booking id'));
          }
          return this.trainBookingFacade.getETicket(bookingId);
        }),
        switchMap((res) => {
          if (res.status && res.data) {
            return of(res);
          }
          return throwError(() => new Error(res.message ?? 'E-ticket not found'));
        }),
      )
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.invoiceData.set(this.mapTrainETicketToInvoiceData(res.data!));
          this.error.set(null);
          this.toastr.success(res.message ?? 'E-ticket loaded successfully', '', { timeOut: 3000 });
        },
        error: (err) => {
          this.loading.set(false);
          const msg = err?.error?.message ?? err?.message ?? 'Failed to load e-ticket';
          this.error.set(msg);
          this.invoiceData.set(null);
          this.toastr.error(msg, '', { timeOut: 5000 });
        },
      });
  }

  private mapTrainETicketToInvoiceData(data: Record<string, unknown>): InvoiceData {
    const d = data as Record<string, any>;
    const conf = (d['booking_confirmation'] as Record<string, any>) ?? {};
    const support = (d['customer_support'] as Record<string, any>) ?? {};
    const cancel = (d['cancellation_details'] as Record<string, any>) ?? {};
    const flightInfoRaw =
      (d['flight_information'] as any) ??
      (d['train_information'] as any);
    const firstFlight =
      (Array.isArray(flightInfoRaw) ? flightInfoRaw[0] : flightInfoRaw) ??
      (Array.isArray(d['segment_information']) ? (d['segment_information'] as any[])[0] : null) ??
      null;

    const travelerRows = Array.isArray(d['traveler_details'])
      ? (d['traveler_details'] as Array<Record<string, any>>)
      : [];
    const travelerDetails: TravelerDetail[] = travelerRows.map((t) => ({
      name: String(t['traveler_name'] ?? t['name'] ?? ''),
      type: String(t['traveler_type'] ?? t['type'] ?? 'Adult'),
      contactNumber: String(t['frequent_flyer_no'] ?? t['mobile'] ?? '---'),
      bookingRefNumber: String(t['e_ticket_no'] ?? t['ticket_no'] ?? conf['booking_id'] ?? ''),
      barcode: String(t['barcode'] ?? ''),
    }));

    const serviceInformation: ServiceInformation = {
      serviceType: 'flight',
      airline: String(firstFlight?.airline ?? firstFlight?.operator ?? firstFlight?.train_name ?? ''),
      airlineLogo: './assets/FakeImage/Logo_of_Saudia 1.png',
      flightNumber: String(firstFlight?.flight_number ?? firstFlight?.train_number ?? firstFlight?.number ?? ''),
      flightClass: String(firstFlight?.class ?? ''),
      aircraftType: String(firstFlight?.aircraft_type ?? ''),
      flightEmission: String(conf['flight_emission'] ?? ''),
      departure: firstFlight
        ? {
            date: [firstFlight.departure_date, firstFlight.departure_time].filter(Boolean).join(', '),
            time: firstFlight.departure_terminal ? `Terminal ${firstFlight.departure_terminal}` : '',
            location: [firstFlight.departure_airport_code, firstFlight.departure_airport, firstFlight.from_station, firstFlight.from].filter(Boolean).join(', '),
          }
        : undefined,
      arrival: firstFlight
        ? {
            date: [firstFlight.arrival_date, firstFlight.arrival_time].filter(Boolean).join(', '),
            time: firstFlight.arrival_terminal ? `Terminal ${firstFlight.arrival_terminal}` : '',
            location: [firstFlight.arrival_airport_code, firstFlight.arrival_airport, firstFlight.to_station, firstFlight.to].filter(Boolean).join(', '),
          }
        : undefined,
      duration: this.toDuration(firstFlight?.duration ?? firstFlight?.duration_minutes),
    };

    const customerSupport: CustomerSupport = {
      email: String(support['email'] ?? ''),
      contactNo: String(support['contact_no'] ?? ''),
      contactPerson: String(support['contact_person'] ?? ''),
      workingDays: String(support['working_days_timings'] ?? ''),
      address: '',
    };

    const inclusionsRaw = Array.isArray(d['inclusions']) ? (d['inclusions'] as any[]) : [];
    const inclusionDetails: InclusionItem[] = [];
    let idx = 0;
    for (const row of inclusionsRaw) {
      const items = Array.isArray(row) ? row : [row];
      for (const item of items) {
        const obj = (item ?? {}) as Record<string, any>;
        inclusionDetails.push({
          travelerType: String(travelerRows[idx]?.['traveler_type'] ?? 'Adult'),
          sector: String(obj['sector'] ?? ''),
          baggage: String(obj['baggage'] ?? ''),
          meal: String(obj['meal'] ?? ''),
          seat: String(obj['seat'] ?? ''),
        });
        idx += 1;
      }
    }

    return {
      invoiceDetails: {
        bookingRef: String(conf['crs_ref'] ?? conf['booking_id'] ?? d['id'] ?? ''),
        billingDate: String(conf['booked_date'] ?? ''),
        documentType: 'E-TICKET',
        invoiceNumber: String(conf['booking_id'] ?? d['id'] ?? ''),
        serviceTaxNo: '',
      },
      billedTo: {
        name: '',
        address: '',
        email: '',
        phone: '',
      },
      serviceType: 'flight',
      bookedDate: String(conf['booked_date'] ?? ''),
      bookingId: String(conf['booking_id'] ?? d['id'] ?? ''),
      confirmationMessage: String(d['important_information'] ?? ''),
      travelerDetails,
      serviceInformation,
      priceDetails: [],
      inclusionDetails: inclusionDetails.length > 0 ? inclusionDetails : undefined,
      cancellationCharges: [cancel['fare_type'], cancel['changes_fee'], cancel['cancellation_fee']]
        .filter(Boolean)
        .join('; ') || 'See fare rules',
      cancellationDetails:
        cancel['changes_fee'] != null || cancel['cancellation_fee'] != null || cancel['fare_type'] != null
          ? {
              changesFee: String(cancel['changes_fee'] ?? ''),
              cancellationFee: String(cancel['cancellation_fee'] ?? ''),
              fareType: String(cancel['fare_type'] ?? ''),
            }
          : undefined,
      customerSupport,
      currency: String(d['currency'] ?? 'SAR'),
    };
  }

  private toDuration(value: unknown): string {
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      const hours = Math.floor(value / 60);
      const mins = value % 60;
      if (hours > 0 && mins > 0) {
        return `${hours} h ${mins} m`;
      }
      if (hours > 0) {
        return `${hours} h`;
      }
      return `${mins} m`;
    }
    return '';
  }
}
