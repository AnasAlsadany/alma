import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { BookingService } from '../../booking.service';
import { BookingDetail, BookingPageHeadComponent } from "shared/components/booking-page-head/booking-page-head.component";
import { MOCK_FLIGHT } from 'flight-booking/models/mock-data';
import { LineDetailsCardComponent } from "shared/components/cards/line-details-card/line-details-card.component";
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { TranslateModule } from '@ngx-translate/core';
import { StepConformationMultiServiceCardComponent } from "../../../../shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component";
import { NoPolicyCorpStaffPaymentComponent } from "booking-trip-shared/business/no-policy-corp-staff-payment/no-policy-corp-staff-payment.component";
import { PaymentOptionsCardComponent } from "shared/components/cards/payment-options-card/payment-options-card.component";
import { AuthService } from 'src/app/feature/Auth/auth.service';

@Component({
  selector: 'app-step-confirmation',
  standalone: true,
  templateUrl: './step-confirmation.component.html',
  styleUrls: ['./step-confirmation.component.css'],
  imports: [BookingPageHeadComponent, LineDetailsCardComponent, TripDetailsCardComponent, TranslateModule, StepConformationMultiServiceCardComponent, NoPolicyCorpStaffPaymentComponent, PaymentOptionsCardComponent]
})
export class StepConfirmationComponent implements OnInit {
  bookingService = inject(BookingService);
  private authService = inject(AuthService);
  bookingFor = signal<'Personal' | 'Business' | 'Guest' | 'LTA' | 'Direct'>('Personal');
  flightType =signal<'One Way' | 'Round Trip' | 'Multi City'>('One Way');
 outOfPolicy = signal<boolean>(true);
  // Helper method to check if user role matches corporate or staff
  isCorporateOrStaff = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user?.role) return false;
    const role = user.role.toLowerCase();
    return role === 'corporate_admin' || role === 'employee';
  });

  // Helper method to check if booking type is personal


  // Combined check for showing personal booking sections
  shouldShowPersonalSection = computed(() => {
    return this.isCorporateOrStaff() ;
  });

  ngOnInit() {
    this.bookingService.currentStep.set(3);
    this.bookingService.isApprovalRequired.set(true);
  }


  backtohome(){
    console.log('back to home');
  }










  // mock data



  flightSignal = signal(MOCK_FLIGHT);

  bookingDetails: BookingDetail[] = [
    { key: 'Departure', value: this.flightSignal().date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) },
    { key: 'Traveler', value: '1 Adult' }, // Static for now, could be dynamic later
    { key: 'Class', value: this.flightSignal().class }
  ];

  bookingData = {
    trip_name: `${this.flightSignal().departure.city} to ${this.flightSignal().arrival.city}`,
    status: 'Pending Approval',
    traveler_name: this.flightSignal().traveler_name,
    booking_type: 'personal',
  };

  action = 'Delete Trip';




  flight = signal({
    id: 1,
    airline: {
      name: 'Saudia',
      logo: '/assets/FakeImage/Logo_of_Saudia 1.png'
    },
    date: 'Sun, 22 Jun 2025',
    departure: {
      time: '11:40',
      location: {
        code: 'JED',
        city: 'Jeddah',
        airportName: "King Abdulaziz Int'l",
        terminal: 'Terminal 1'
      }
    },
    arrival: {
      time: '15:25',
      location: {
        code: 'DXB',
        city: 'Dubai',
        airportName: "King Khaled Int'l",
        terminal: 'Terminal 5'
      }
    },
    duration: '2 h 45 m',
    type: 'Non Stop',
    status: {
      isRefundable: false, // Non-Refundable (Red)
      inPolicy: true       // In Policy (Green)
    },
    baggage: {
      cabin: true,
      checked: false
    }

  });

}
