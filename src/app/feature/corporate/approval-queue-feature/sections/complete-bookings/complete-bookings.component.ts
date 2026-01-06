import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  FormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { ApprovalService } from '../../services/approval.service';
import { BookingDetails } from '../../models/booking-details.interface';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { ServiceBookingCardComponent } from '../../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { PaymentOptionsCardComponent } from '../../../../../shared/components/cards/payment-options-card/payment-options-card.component';
import { FarsCardDetailsComponent } from '../../../../../shared/components/cards/fars-card-details/fars-card-details.component';

@Component({
  selector: 'app-complete-bookings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    InputTextComponent,
    TextareaInputComponent,
    ServiceBookingCardComponent,
    PaymentOptionsCardComponent,
    FarsCardDetailsComponent,
  ],
  templateUrl: './complete-bookings.component.html',
  styleUrl: './complete-bookings.component.css',
})
export class CompleteBookingsComponent implements OnInit {
  bookingDetails: any | null = null;
  loading: boolean = true;
  approvalQueueId: number = 0;

  // Form
  billingForm: FormGroup;

  // Corporate wallet
  corporateWalletBalance: number = 2300;
  useCorporateWallet: boolean = false;

  // Approvers
  approvers: Array<{ name: string; selected: boolean }> = [
    { name: 'Ahmed Matktoum', selected: false },
    { name: 'Fatima Maktoum', selected: false },
    { name: 'Khalid Nuaimi', selected: false },
  ];

  // Payment
  selectedPaymentMethod: string = 'cards';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private approvalService: ApprovalService,
    private snackbarService: SnackbarService,
    private translate: TranslateService
  ) {
    this.billingForm = this.fb.group({
      billingEntity: ['BADEL', Validators.required],
      costCenter: ['Facility', Validators.required],
      reasonForTravel: ['', Validators.required],
      travelerRemarks: [''],
      billToClient: [false],
      additionalTRNumber: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.approvalQueueId = typeof id === 'string' ? parseInt(id, 10) : id;
        this.loadBookingDetails();
      }
    });
  }

  loadBookingDetails(): void {
    this.loading = false;
    this.bookingDetails = {
      fareSummary: {
        total: 200,
        currency: 'SAR',
      },
      bookings: [
        {
          type: 'flight',
          service_type: 'airline',
          status: 'pending',
          price: 200,
          taxes: 10,
          currency: 'SAR',
        },

      ],
      billingEntity: 'BADEL',
      costCenter: 'Facility',
      trip_name: 'Business Trip - Full Booking',
      trip_type: 'Business',
      trip_id: 'TRIP-001',
      trip_dates: {
        departure_date: '2025-06-22',
        return_date: '2025-06-24',
      },

      reasonForTravel: 'Travel for business purposes',
      travelRemark: 'Travel for business purposes',
      additionalTRNumber: 'TR-123456',
      billToClient: false,
      status: 'pending',
      details: {
        supplier_name: 'Saudia',

        service_reference: 'PNR-XY21D',
        airline: 'Saudia',
        departure_date: '2025-06-22',
        return_date: '2025-06-24',
        departure_time: '10:00 AM',
        return_time: '12:00 PM',
        from: 'JED',
        to: 'DXB',
        duration: '2h 30m',
        stops: 'Non Stop',
        aircraft_type: 'Boeing 737',
        flight_number: 'SA-1234',
        fare_class: 'Business',
        passengers: 1,
        baggage: '2 x 32kg',
      },
      travelers: [
        {
          name: 'Ahmed Mansour',
          employee_id: 'EMP-1001',
          cost_center: 'CC100',
        },
      ],
      requestedBy: 'Ahmed Mansour',
      requestedOn: '2025-06-20',
      approvedOn: '2025-06-20',
      approvalBy: 'Ahmed Mansour',
      paymentMethod: 'Credit Card',
      refundAmount: 0,
      isCorporate: true,
      tag: 'Business',
      currency: 'SAR',
      total_cost: 0,
    };
    // this.approvalService.getBookingDetails(this.approvalQueueId).subscribe({
    //   next: (data) => {
    //     this.bookingDetails = data;
    //     // Pre-fill form with booking data
    //     if (data.billingEntity) {
    //       this.billingForm.patchValue({ billingEntity: data.billingEntity });
    //     }
    //     if (data.costCenter) {
    //       this.billingForm.patchValue({ costCenter: data.costCenter });
    //     }
    //     if (data.reasonForTravel) {
    //       this.billingForm.patchValue({
    //         reasonForTravel: data.reasonForTravel,
    //       });
    //     }
    //     if (data.travelRemark) {
    //       this.billingForm.patchValue({ travelerRemarks: data.travelRemark });
    //     }
    //     if (data.additionalTRNumber) {
    //       this.billingForm.patchValue({
    //         additionalTRNumber: data.additionalTRNumber,
    //       });
    //     }
    //     if (data.billToClient !== undefined) {
    //       this.billingForm.patchValue({ billToClient: data.billToClient });
    //     }
    //     this.loading = false;
    //   },
    //   error: (error) => {
    //     console.error('Error loading booking details:', error);
    //     this.snackbarService.error(
    //       this.translate.instant('FAILED_TO_LOAD_BOOKING_DETAILS')
    //     );
    //     this.loading = false;
    //   },
    // });
  }

  onAccept(): void {
    if (!this.bookingDetails || !this.approvalQueueId) return;

    if (!this.billingForm.valid) {
      this.snackbarService.error(
        this.translate.instant('PLEASE_FILL_ALL_REQUIRED_FIELDS')
      );
      return;
    }

    this.approvalService.approveTrip(this.approvalQueueId).subscribe({
      next: () => {
        this.snackbarService.success(
          this.translate.instant('BOOKING_APPROVED_SUCCESSFULLY')
        );
        this.router.navigate(['/corporate/approval-queue/home']);
      },
      error: (error) => {
        console.error('Error approving booking:', error);
        this.snackbarService.error(
          this.translate.instant('FAILED_TO_APPROVE_BOOKING')
        );
      },
    });
  }

  onReject(): void {
    if (!this.bookingDetails || !this.approvalQueueId) return;

    const reason = prompt(this.translate.instant('ENTER_REJECTION_REASON'));

    if (reason && reason.trim()) {
      this.approvalService.declineTrip(this.approvalQueueId, reason).subscribe({
        next: () => {
          this.snackbarService.success(
            this.translate.instant('BOOKING_REJECTED_SUCCESSFULLY')
          );
          this.router.navigate(['/corporate/approval-queue/home']);
        },
        error: (error) => {
          console.error('Error rejecting booking:', error);
          this.snackbarService.error(
            this.translate.instant('FAILED_TO_REJECT_BOOKING')
          );
        },
      });
    } else if (reason !== null) {
      this.snackbarService.error(
        this.translate.instant('ENTER_REJECTION_REASON')
      );
    }
  }

  onPaymentMethodChange(method: string): void {
    this.selectedPaymentMethod = method;
    // Payment forms are now shown inline in the component, no need for modal
  }

  onCardPaymentSubmit(paymentData: any): void {
    // Handle card payment submission
    this.snackbarService.success(
      this.translate.instant('PAYMENT_PROCESSED_SUCCESSFULLY')
    );
  }

  getBookingsByType(type: string): any[] {
    if (!this.bookingDetails?.bookings) return [];
    return this.bookingDetails.bookings.filter(
      (booking: any) => booking.type === type
    );
  }

  formatCurrency(amount: number, currency: string): string {
    return `${currency} ${amount.toLocaleString()}`;
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      New: 'status-new',
      'In Progress': 'status-in-progress',
      Approved: 'status-approved',
      Rejected: 'status-rejected',
      Cancelled: 'status-cancelled',
    };
    return statusMap[status] || 'status-default';
  }

  getBookingTypeLabel(type: string): string {
    const labelMap: { [key: string]: string } = {
      flight: 'FLIGHT',
      hotel: 'HOTEL',
      car_rental: 'RENTAL_CAR',
      train: 'TRAIN',
      cruise: 'CRUISE',
      insurance: 'INSURANCE',
      visa: 'VISA',
      esim: 'ESIM',
      excursion: 'EXCURSION',
      package: 'PACKAGE',
    };
    return labelMap[type] || type.toUpperCase();
  }

  getTotalTaxes(): number {
    if (!this.bookingDetails?.bookings) {
      return this.bookingDetails?.fareSummary?.taxesAndFees || 0;
    }
    return this.bookingDetails.bookings.reduce(
      (sum: number, booking: any) => sum + (booking.taxes || 0),
      0
    );
  }
}
