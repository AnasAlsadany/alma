import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { switchMap, throwError, of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BookingApiService } from '../../services/api/booking-api.service';
import { ETicketData } from '../../services/models/e-ticket.model';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { InvoiceSharedComponent, type InvoiceData, type CustomerSupport, type TravelerDetail, type ServiceInformation, type InclusionItem, } from '../../../../../../shared/components/invoice-shared';
@Component({
    selector: 'app-e-ticket-page',
    standalone: true,
    imports: [InvoiceSharedComponent, CustomBtnComponent, TranslateModule],
    templateUrl: './e-ticket-page.component.html',
    styleUrl: './e-ticket-page.component.css',
})
export class ETicketPageComponent implements OnInit, OnDestroy {
    private static readonly BODY_PRINT_CLASS = 'e-ticket-print-page';
    private readonly route = inject(ActivatedRoute);
    private readonly bookingApi = inject(BookingApiService);
    private readonly toastr = inject(ToastrService);
    readonly invoiceData = signal<InvoiceData | null>(null);
    readonly loading = signal(true);
    readonly error = signal<string | null>(null);
    readonly hasError = computed(() => this.error() != null);
    readonly hasData = computed(() => this.invoiceData() != null);
    ngOnInit(): void {
        document.body.classList.add(ETicketPageComponent.BODY_PRINT_CLASS);
    }
    ngOnDestroy(): void {
        document.body.classList.remove(ETicketPageComponent.BODY_PRINT_CLASS);
    }
    onDownloadTicket(): void {
        window.print();
    }
    constructor() {
        this.route.paramMap
            .pipe(switchMap((params) => {
            const id = params.get('id');
            const numId = id ? parseInt(id, 10) : NaN;
            if (Number.isNaN(numId)) {
                return throwError(() => new Error('Invalid booking id'));
            }
            return this.bookingApi.getETicket(numId);
        }), switchMap((res) => {
            if (res.status && res.data) {
                return of(res);
            }
            return throwError(() => new Error(res.message ?? 'E-ticket not found'));
        }))
            .subscribe({
            next: (res) => {
                this.loading.set(false);
                this.invoiceData.set(this.mapETicketToInvoiceData(res.data!));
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
    private mapETicketToInvoiceData(data: ETicketData): InvoiceData {
        const conf = data.booking_confirmation ?? {};
        const support = data.customer_support ?? {};
        const cancel = data.cancellation_details ?? {};
        const firstFlight = data.flight_information?.[0];
        const travelerDetails: TravelerDetail[] = (data.traveler_details ?? []).map((t) => ({
            name: t.traveler_name ?? '',
            type: t.traveler_type ?? 'Adult',
            contactNumber: t.frequent_flyer_no ?? '---',
            bookingRefNumber: t.e_ticket_no ?? '',
            barcode: t.barcode ?? '',
        }));
        const serviceInformation: ServiceInformation = {
            serviceType: 'flight',
            airline: firstFlight?.airline ?? '',
            airlineLogo: './assets/FakeImage/Logo_of_Saudia 1.png',
            flightNumber: firstFlight?.flight_number ?? '',
            flightClass: firstFlight?.class ?? '',
            aircraftType: firstFlight?.aircraft_type ?? '',
            flightEmission: conf.flight_emission ?? '',
            departure: firstFlight
                ? {
                    date: [firstFlight.departure_date, firstFlight.departure_time].filter(Boolean).join(', '),
                    time: firstFlight.departure_terminal ? `Terminal ${firstFlight.departure_terminal}` : '',
                    location: [firstFlight.departure_airport_code, firstFlight.departure_airport].filter(Boolean).join(', '),
                }
                : undefined,
            arrival: firstFlight
                ? {
                    date: [firstFlight.arrival_date, firstFlight.arrival_time].filter(Boolean).join(', '),
                    time: firstFlight.arrival_terminal ? `Terminal ${firstFlight.arrival_terminal}` : '',
                    location: [firstFlight.arrival_airport_code, firstFlight.arrival_airport].filter(Boolean).join(', '),
                }
                : undefined,
            duration: firstFlight?.duration ?? '',
        };
        const customerSupport: CustomerSupport = {
            email: support.email ?? '',
            contactNo: support.contact_no ?? '',
            contactPerson: support.contact_person ?? '',
            workingDays: support.working_days_timings ?? '',
            address: '',
        };
        const travelers = data.traveler_details ?? [];
        const inclusionDetails: InclusionItem[] = [];
        const inclusionRows = data.inclusions ?? [];
        let itemIndex = 0;
        for (const row of inclusionRows) {
            const items = Array.isArray(row) ? row : [row];
            for (const inc of items) {
                const obj = inc as {
                    sector?: string;
                    baggage?: string;
                    meal?: string;
                    seat?: string;
                };
                inclusionDetails.push({
                    travelerType: travelers[itemIndex]?.traveler_type ?? 'Adult',
                    sector: obj.sector ?? '',
                    baggage: obj.baggage ?? '',
                    meal: obj.meal ?? '',
                    seat: obj.seat ?? '',
                });
                itemIndex += 1;
            }
        }
        return {
            invoiceDetails: {
                bookingRef: conf.crs_ref ?? conf.booking_id ?? '',
                billingDate: conf.booked_date ?? '',
                documentType: 'E-TICKET',
                invoiceNumber: conf.booking_id ?? '',
                serviceTaxNo: '',
            },
            billedTo: {
                name: '',
                address: '',
                email: '',
                phone: '',
            },
            serviceType: 'flight',
            bookedDate: conf.booked_date ?? '',
            bookingId: conf.booking_id ?? '',
            confirmationMessage: data.important_information ?? '',
            travelerDetails,
            serviceInformation,
            priceDetails: [],
            inclusionDetails: inclusionDetails.length > 0 ? inclusionDetails : undefined,
            cancellationCharges: [cancel.fare_type, cancel.changes_fee, cancel.cancellation_fee]
                .filter(Boolean)
                .join('; ') || 'See fare rules',
            cancellationDetails: cancel.changes_fee != null || cancel.cancellation_fee != null || cancel.fare_type != null
                ? {
                    changesFee: cancel.changes_fee ?? '',
                    cancellationFee: cancel.cancellation_fee ?? '',
                    fareType: cancel.fare_type ?? '',
                }
                : undefined,
            customerSupport,
            currency: 'SAR',
        };
    }
}
