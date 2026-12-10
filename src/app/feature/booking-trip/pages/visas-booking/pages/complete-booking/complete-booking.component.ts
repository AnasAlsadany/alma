import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import {
  VisaBookingStateService,
  VisaDetailsFacade,
  VisaDocumentsStore,
  VisaDocumentType,
  VisaSearchStore,
} from '../../services';
import { mapFarePreviewToSummary } from '../../utils/visa-search.utils';

interface VisaDocumentRow {
  type: VisaDocumentType;
  nameKey: string;
  fileName?: string;
  file?: File;
  error?: boolean;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'];

@Component({
  selector: 'app-complete-booking',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    BookingSummaryCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
  ],
  templateUrl: './complete-booking.component.html',
  styleUrl: './complete-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompleteBookingComponent implements OnInit {
  private readonly routingUtil = inject(RoutingUtil);
  private readonly route = inject(ActivatedRoute);
  private readonly detailsFacade = inject(VisaDetailsFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly bookingStateService = inject(VisaBookingStateService);
  private readonly documentsStore = inject(VisaDocumentsStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  private selectedDoc: VisaDocumentRow | null = null;

  readonly showValidation = signal(false);
  readonly acceptedTypes = '.pdf,.jpg,.jpeg,.png,.doc,.docx';

  readonly destinationId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly destination = this.detailsFacade.destination;
  readonly selectedPlan = this.detailsFacade.selectedPlan;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;

  readonly bookingDetails = computed<BookingDetail[]>(() => [
    {
      key: 'Trip Date',
      value: this.searchStore.departureDate() || '',
    },
    {
      key: 'Trip ID',
      value: this.destination()?.id ? `#${this.destination()?.id}` : '',
    },
    {
      key: 'Trip Type',
      value: this.searchStore.bookingFor(),
    },
    {
      key: 'Trip Name',
      value:
        this.bookingStateService.getState()?.tripName ||
        this.destination()?.name ||
        '',
    },
  ]);

  readonly visaSummaryHotelData = computed(() => {
    const destination = this.destination();
    const isInPolicy = !!this.farePreview()?.is_in_policy;
    return {
      name: `${destination?.visa_type || this.searchStore.visaType() || 'E-VISA'} ${destination?.name || ''}`,
      location: destination?.name || '',
      checkIn: this.searchStore.departureDate() || '',
      checkOut: this.searchStore.returnDate() || '',
      policy: 'Non-Refundable',
      isInPolicy,
      policyStatus: isInPolicy ? 'In Policy' : 'Out of Policy',
      image: destination?.flag_url || '',
    };
  });

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.farePreview(), this.searchStore.effectiveAdults()),
  );

  readonly documents = signal<VisaDocumentRow[]>([
    { type: 'passport_details', nameKey: 'VISA_BOOKING.DOCUMENTS.PASSPORT_DETAILS' },
    { type: 'medical_report', nameKey: 'VISA_BOOKING.DOCUMENTS.MEDICAL_REPORT' },
    { type: 'exit_reentry_permit', nameKey: 'VISA_BOOKING.DOCUMENTS.EXIT_REENTRY_PERMIT' },
    { type: 'bank_statement', nameKey: 'VISA_BOOKING.DOCUMENTS.BANK_STATEMENT' },
  ]);

  readonly weHandleItemKeys = [
    'VISA_BOOKING.WE_HANDLE.FLIGHT_TICKET',
    'VISA_BOOKING.WE_HANDLE.HOTEL_BOOKING',
    'VISA_BOOKING.WE_HANDLE.INSURANCE',
  ];

  ngOnInit(): void {
    const id = this.destinationId();
    if (!id || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('visas/list');
      return;
    }

    if (!this.detailsFacade.destinationDetails()) {
      this.detailsFacade.loadDestination(id);
    }

    this.hydrateDocumentsFromStore();
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action !== 'continue') return;

    if (!this.documentsStore.allUploaded()) {
      this.showValidation.set(true);
      this.documents.update((rows) =>
        rows.map((row) => ({
          ...row,
          error: !this.documentsStore.getDocument(row.type),
        })),
      );
      this.toastr.error(
        this.translate.instant('VISA_BOOKING.DOCUMENTS_REQUIRED'),
        '',
        { timeOut: 4000 },
      );
      return;
    }

    const previous = this.bookingStateService.getState();
    const destination = this.destination();
    if (!destination) return;

    const state = this.bookingStateService.stateSnapshot({
      destinationId: destination.id,
      locationId: destination.location_id,
      visaPlanId: this.detailsFacade.selectedPlanId(),
      departureDate: this.searchStore.departureDate() || '',
      returnDate: this.searchStore.returnDate(),
      visaType: this.searchStore.visaType() || destination.visa_type || undefined,
      entryType: this.searchStore.entryType(),
      tripName: previous?.tripName || destination.name,
      travelers: previous?.travelers,
    });

    this.routingUtil.navigate(`visas/review-booking/${destination.id}`, { state });
  }

  onDeleteTrip(): void {
    this.documentsStore.reset();
    this.routingUtil.navigate('visa');
  }

  onBookingSummaryEditClick(): void {
    this.routingUtil.navigate('visas/list');
  }

  triggerUpload(doc: VisaDocumentRow): void {
    this.selectedDoc = doc;
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
      this.fileInput.nativeElement.click();
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.selectedDoc) {
      this.selectedDoc = null;
      input.value = '';
      return;
    }

    if (!this.isAllowedFile(file)) {
      this.toastr.error(
        this.translate.instant('VISA_BOOKING.INVALID_DOCUMENT_FILE'),
        '',
        { timeOut: 4000 },
      );
      this.selectedDoc = null;
      input.value = '';
      return;
    }

    this.documentsStore.setDocument(this.selectedDoc.type, file);
    this.documents.update((rows) =>
      rows.map((row) =>
        row.type === this.selectedDoc?.type
          ? { ...row, fileName: file.name, file, error: false }
          : row,
      ),
    );
    this.selectedDoc = null;
    input.value = '';
  }

  removeDocument(doc: VisaDocumentRow): void {
    this.documentsStore.setDocument(doc.type, null);
    this.documents.update((rows) =>
      rows.map((row) =>
        row.type === doc.type
          ? { ...row, fileName: undefined, file: undefined, error: this.showValidation() }
          : row,
      ),
    );
  }

  private hydrateDocumentsFromStore(): void {
    this.documents.update((rows) =>
      rows.map((row) => {
        const file = this.documentsStore.getDocument(row.type);
        return file
          ? { ...row, fileName: file.name, file, error: false }
          : row;
      }),
    );
  }

  private isAllowedFile(file: File): boolean {
    if (file.size > MAX_FILE_SIZE_BYTES) return false;
    const lowerName = file.name.toLowerCase();
    return ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  }
}
