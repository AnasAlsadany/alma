import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ApprovalService } from '../../services/approval.service';
import { BookingDetails } from '../../models/booking-details.interface';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { ServiceBookingCardComponent } from '../../../../../shared/components/cards/service-booking-card/service-booking-card.component';
import { TravelerDetailsCardComponent } from '../../../../../shared/components/cards/traveler-details-card/traveler-details-card.component';
import { BookingDetailsCardComponent } from '../../../../../shared/components/cards/booking-details-card/booking-details-card.component';
import { CompanyDetailsCardComponent } from '../../../../../shared/components/cards/company-details-card/company-details-card.component';
import { AdditionalInfoDetailsCardComponent } from '../../../../../shared/components/cards/additional-info-details-card/additional-info-details-card.component';
import { FarsCardDetailsComponent } from '../../../../../shared/components/cards/fars-card-details/fars-card-details.component';

@Component({
  selector: 'app-approcal-queue-details',
  standalone: true,
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    ServiceBookingCardComponent,
    TravelerDetailsCardComponent,
    BookingDetailsCardComponent,
    CompanyDetailsCardComponent,
    AdditionalInfoDetailsCardComponent,
    FarsCardDetailsComponent,
  ],
  templateUrl: './approcal-queue-details.component.html',
  styleUrl: './approcal-queue-details.component.css',
})
export class ApprocalQueueDetailsComponent implements OnInit {
  bookingDetails: any | null = null;
  loading: boolean = true;
  approvalQueueId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private approvalService: ApprovalService,
    private snackbarService: SnackbarService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.approvalQueueId = typeof id === 'string' ? parseInt(id, 10) : id;
        // this.loadBookingDetails();
        this.loading = false;
        this.bookingDetails = {
          trip_id: 'TRIP-001',
          trip_name: 'Business Trip - Full Booking',
          trip_type: 'Business',
          traveler: {
            name: 'Ahmed Mansour',
            employee_id: 'EMP-1001',
            cost_center: 'CC100',
            profileIcon: 'assets/FakeImage/images.png',
            role: 'Employee',
          },
          billingEntity: 'Company Name',
          costCenter: 'CC100',
          billToClient: true,
          travelRemark: 'Travel for business purposes',
          reasonForTravel: 'Business trip',
          additionalTRNumber: 'TR-123456',
          requestedBy: 'Ahmed Mansour',
          requestedOn: '2025-06-20',
          approvedOn: '2025-06-20',
          approvalBy: 'Ahmed Mansour',
          paymentMethod: 'Credit Card',
          fareSummary: {
            baseFare: {
              flight: 480,
              room: 704,
              rentalCar: 135,
              adult: 0,
            },
            otherServices: [
              { name: 'Seat', amount: 50 },
              { name: 'Insurance', amount: 92 },
            ],
            taxesAndFees: 140,
            platformFees: 5,
            discounts: {
              percentage: 4.11,
              amount: 30,
            },
            total: 1576,
            currency: 'SAR',
          },
          travelers: [
            {
              name: 'Ahmed Mansour',
              employee_id: 'EMP-1001',
              cost_center: 'CC100',
            },
            {
              name: 'John Doe',
              employee_id: 'EMP-1002',
              cost_center: 'CC100',
            },
          ],
          isCorporate: true,
          tag: 'Business',
          trip_dates: {
            departure_date: '2025-06-20',
            return_date: '2025-07-10',
          },
          currency: 'SAR',
          total_cost: 35000,
          status: 'pending',

          bookings: [
            {
              booking_id: 'B-FLT-001',
              type: 'flight',
              service_type: 'airline',
              status: 'pending',
              price: 2309,
              taxes: 150,
              currency: 'SAR',
              supplier_name: 'Saudia',
              service_reference: 'PNR-XY21D',
              is_refundable: true,
              created_at: '2025-01-20T10:22:35Z',
              details: {
                aircraft_type: 'Boeing 737',
                from: 'JED',
                to: 'DXB',
                departure_date: '2025-06-22',
                return_date: '2025-06-25',
                airline: 'Saudia',
                flight_number: 'SA-1234',
                fare_class: 'Business',
                passengers: 1,
                baggage: '2 x 32kg',
                stops: 'Non Stop',
                duration: '2h 30m',
                last_ticket_date: '2025-06-21',
                cabin_class: 'Business',

                policy_status: {
                  refundable: true,
                  in_policy: true,
                },
              },
            },

            {
              booking_id: 'B-HTL-001',
              type: 'hotel',
              service_type: 'accommodation',
              status: 'pending',
              price: 999,
              taxes: 85,
              currency: 'SAR',
              supplier_name: 'Hyatt',
              service_reference: 'HTL-884432',
              is_refundable: false,
              created_at: '2025-01-20T10:25:00Z',
              details: {
                hotel_name: 'Hyatt Place Riyadh',
                check_in: '2025-06-22',
                check_out: '2025-06-24',
                meal_plan: 'Breakfast',
                room_type: 'Deluxe',
                bed_type: 'King Bed ',

                guests: 1,
                room_count: 1,
                rating: 4.5,
                policy_status: {
                  refundable: true,
                  in_policy: true,
                },
                location: 'Riyadh, Saudi Arabia',
              },
            },

            {
              booking_id: 'B-CAR-001',
              type: 'car_rental',
              service_type: 'car',
              status: 'pending',
              price: 2309,
              taxes: 120,
              currency: 'SAR',
              supplier_name: 'Budget',
              service_reference: 'CR-99112',
              is_refundable: true,
              created_at: '2025-01-20T10:30:20Z',
              details: {
                car_model: 'Toyota Innova',
                pickup_location: 'RUH Airport',
                dropoff_location: 'RUH Airport',
                pickup_date: '2025-06-22',
                pickup_time: '10:00 AM',
                dropoff_date: '2025-06-24',
                transmission: 'Automatic',
                fuel_type: 'Petrol',
                fare_class: 'Premium',
              },
            },
            {
              booking_id: 'B-TRN-001',
              type: 'train',
              service_type: 'train',
              status: 'pending',
              price: 2309,
              taxes: 120,
              currency: 'SAR',
              supplier_name: 'Saudi Railways',
              service_reference: 'CR-99112',
              is_refundable: true,
              created_at: '2025-01-20T10:30:20Z',
              details: {
                train_model: 'Saudi Railways',
                fase_class: 'Premium',
                departure_date: "2025-06-22",
                arrival_date: "2025-06-24",
                departure_time: "10:00 AM",
                arrival_time: "12:00 PM",
                duration: "2h 30m",
                stops: "Non Stop",
                aircraft_type: "Boeing 737",
                flight_number: "SA-1234",
                fare_class: "Business",
                passengers: 1,
                baggage: "2 x 32kg" ,
                pickup_location: "JED",
                dropoff_location: "DXB" ,
                class: "Business" ,
                cabin_class : "business",
                last_ticket_date: "2025-06-21"
              },

            },
            {
              booking_id: 'B-VISA-001',
              type: 'visa',
              service_type: 'government',
              status: 'pending',
              price: 999,
              taxes: 0,
              currency: 'SAR',
              supplier_name: 'Saudi Gov Portal',
              service_reference: 'VISA-66521',
              is_refundable: false,
              created_at: '2025-01-20T10:40:00Z',
              details: {
                provider: 'Saudi Gov Portal',
                country: 'Saudi Arabia',
                visa_type: 'E-Visa',
                validity_period: '30 Days',
                processing_time: '48 Hours',
                Valid_From: '2025-06-22',
                Valid_To: '2025-06-24',
              },
            },

            {
              booking_id: 'B-INS-001',
              type: 'insurance',
              service_type: 'insurance',
              status: 'pending',
              price: 999,
              taxes: 15,
              currency: 'SAR',
              supplier_name: 'Arabia Insurance',
              service_reference: 'INS-234552',
              is_refundable: false,
              created_at: '2025-01-20T10:45:00Z',
              details: {
                provider: 'Arabia Insurance',
                insurance_type: 'Individual',
                start_date: '2025-06-22',
                end_date: '2025-06-24',
                location: 'Dubai',
                coverage: 'Medical, Trip Cancellation',
              },
            },

            {
              booking_id: 'B-PKG-001',
              type: 'package',
              service_type: 'package',
              status: 'pending',
              price: 25785,
              taxes: 1200,
              currency: 'SAR',
              supplier_name: 'Singapore Tours',
              service_reference: 'PKG-88941',
              is_refundable: false,
              created_at: '2025-01-20T10:50:00Z',
              details: {
                package_name: 'Singapore Honeymoon in Luxury',
                location: 'Singapore',
                start_date: '2025-07-31',
                end_date: '2025-08-04',
                included_items: [
                  'Hotel',
                  'Tours',
                  'Transfers',
                  'Breakfast',
                  'Guide',
                ],
                package_type: 'Luxury',
              },
            },

            {
              booking_id: 'B-CRU-001',
              type: 'cruise',
              service_type: 'cruise',
              status: 'pending',
              price: 396,
              taxes: 60,
              currency: 'SAR',
              supplier_name: 'Royal Caribbean',
              service_reference: 'CRUISE-122991',
              is_refundable: true,
              created_at: '2025-01-20T10:55:00Z',
              details: {
                ship_name: 'Icon of the Seas',
                trip_title: '7 Nights Eastern Caribbean',
                departure_date: '2026-10-10',
                arrival_date: '2026-10-17',
                cabin_type: 'Ocean View',
                trip_type: 'Eastern Caribbean',
                to: 'Miami',
                deck: '10th deck',
                room_number: 1001,
                room_type: 'Ocean View',
                bed_type: 'King Bed',
                meal_plan: 'Included',
              },
            },

            {
              booking_id: 'B-DATA-001',
              type: 'esim',
              service_type: 'esim',
              status: 'pending',
              price: 307,
              taxes: 10,
              currency: 'SAR',
              supplier_name: 'Liberation Mobile',
              service_reference: 'DATA-44121',
              is_refundable: false,
              created_at: '2025-01-20T11:00:00Z',
              details: {
                provider: 'Liberation Mobile',
                location: 'France',
                plan_type: '200 Country',
                data_type: '20G Data Only',
                validity_days: 7,
              },
            },

            {
              booking_id: 'B-ACT-001',
              type: 'excursion',
              service_type: 'excursion',
              status: 'pending',
              price: 182,
              taxes: 15,
              currency: 'SAR',
              supplier_name: 'Riyadh Adventure',
              service_reference: 'ACT-7312',
              is_refundable: false,
              created_at: '2025-01-20T11:05:00Z',
              details: {
                title: 'Edge of the World Tour',
                location: 'Riyadh',
                departure_date: '2025-07-31',
                description: '4x4 vehicles, sunset dinner, stargazing',
                duration_hours: 6,
                start_time: '10:00 AM',
                address: 'Oasis Metro Station Parking Area, King Salman, Al Raed, Riyadh 12354, Saudi Arabia',
              },
            },
          ],
        };
      }
    });
  }

  loadBookingDetails(): void {
    this.loading = true;
    this.approvalService.getBookingDetails(this.approvalQueueId).subscribe({
      next: (data) => {
        this.bookingDetails = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading booking details:', error);
        this.snackbarService.error(
          this.translate.instant('FAILED_TO_LOAD_BOOKING_DETAILS')
        );
        this.loading = false;
      },
    });
  }

  onAccept(): void {
    if (!this.bookingDetails || !this.approvalQueueId) return;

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

    // TODO: Show modal for rejection reason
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

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      New: 'status-new',
      'In Progress': 'status-in-progress',
      pending: 'status-in-progress',
      Approved: 'status-approved',
      Rejected: 'status-rejected',
      Cancelled: 'status-cancelled',
    };
    return statusMap[status] || 'status-default';
  }

  formatCurrency(amount: number, currency: string): string {
    return `${currency} ${amount.toLocaleString()}`;
  }

  getBaseFareItems(): Array<{ name: string; amount: number }> {
    if (!this.bookingDetails?.fareSummary?.baseFare) return [];

    const items: Array<{ name: string; amount: number }> = [];
    const baseFare = this.bookingDetails.fareSummary.baseFare;

    if (baseFare.flight && baseFare.flight > 0) {
      items.push({
        name: this.translate.instant('FLIGHT'),
        amount: baseFare.flight,
      });
    }
    if (baseFare.room && baseFare.room > 0) {
      items.push({
        name: this.translate.instant('ROOM'),
        amount: baseFare.room,
      });
    }
    if (baseFare.rentalCar && baseFare.rentalCar > 0) {
      items.push({
        name: this.translate.instant('RENTAL_CAR'),
        amount: baseFare.rentalCar,
      });
    }
    if (baseFare.adult && baseFare.adult > 0) {
      items.push({
        name: `${this.translate.instant('ADULT')} (1)`,
        amount: baseFare.adult,
      });
    }

    return items;
  }

  getBookingsByType(type: string): any[] {
    if (!this.bookingDetails?.bookings) return [];
    return this.bookingDetails.bookings.filter(
      (booking: any) => booking.type === type
    );
  }

  getBookingTypeLabel(type: string): string {
    const typeMap: { [key: string]: string } = {
      flight: 'FLIGHTS',
      hotel: 'HOTELS',
      car_rental: 'RENTAL_CAR',
      visa: 'VISA',
      insurance: 'INSURANCE',
      package: 'PACKAGE',
      cruise: 'CRUISE',
      esim: 'ESIM',
      excursion: 'EXCURSION',
    };
    const key = typeMap[type] || type.toUpperCase();
    return this.translate.instant(key);
  }

  getTotalTaxes(): number {
    if (!this.bookingDetails?.bookings) return 0;
    return this.bookingDetails.bookings.reduce(
      (total: number, booking: any) => {
        return total + (booking.taxes || 0);
      },
      0
    );
  }
}
