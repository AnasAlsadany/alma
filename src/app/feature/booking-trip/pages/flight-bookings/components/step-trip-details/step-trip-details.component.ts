import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingPageHeadComponent, BookingDetail } from '../../../../../../shared/components/booking-page-head/booking-page-head.component';
import { BAGS_ROUTES, flights, MOCK_FLIGHT } from '../../models/mock-data';
import { TabsComponent } from "src/app/feature/booking-trip/shared/ui/tabs/tabs.component";
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { FlightSegment } from 'flight-booking/models/iflight-tab';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { BookingService } from 'flight-booking/booking.service';
import { DialogComponent } from "src/app/feature/booking-trip/shared/ui/dialog/dialog.component";
import { InputTextComponent } from "shared/components/inputs";
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { DrawerComponent } from "src/app/feature/booking-trip/shared/ui/drawer/drawer.component";
import { BaggagePoliciesComponent } from "../../../../shared/business/step-trip-details-shared/baggage-policies/baggage-policies.component";
import { AddPreferencesDialogComponent } from "../../../../shared/business/step-trip-details-shared/add-preferences-dialog/add-preferences-dialog.component";
import { AddFrequentDialogFormComponent } from "../../../../shared/business/step-trip-details-shared/add-frequent-dialog-form/add-frequent-dialog-form.component";
import { ReviewDetailsDialogComponent } from "./review-details-dialog/review-details-dialog.component";
import { Router } from '@angular/router';
import { ServiceBookingCardComponent } from "shared/components/cards/service-booking-card/service-booking-card.component";
import { TravelarDetailsComponent } from "booking-trip-shared/business/travelar-details/travelar-details.component";
import { TravelerDetailsFormComponent } from 'src/app/feature/booking-trip/shared/business/traveler-details-form/traveler-details-form.component';
import { AuthService } from '../../../../../../feature/Auth/auth.service';
import { PersonalTipDetailsCardComponent } from './personal-tip-details-card/personal-tip-details-card.component';
import { RoutingUtil } from '../../../../utils/routing.util';


export type ITripDetails =
  | 'FLIGHT_BOOKING.TABS.OVERVIEW'
  | 'FLIGHT_BOOKING.TABS.BAGS'
  | 'FLIGHT_BOOKING.TABS.TRAVELER_DETAILS'
  | 'FLIGHT_BOOKING.TABS.PREFERENCES'



@Component({
  selector: 'app-step-trip-details',
  standalone: true,
  imports: [BookingPageHeadComponent, TabsComponent, TripDetailsCardComponent, ReactiveFormsModule, SelectInputComponent, DialogComponent, InputTextComponent, CustomBtnComponent, DrawerComponent, BaggagePoliciesComponent, AddPreferencesDialogComponent, AddFrequentDialogFormComponent, TranslateModule, ReviewDetailsDialogComponent, ServiceBookingCardComponent, TravelarDetailsComponent, TravelerDetailsFormComponent, PersonalTipDetailsCardComponent],
  templateUrl: './step-trip-details.component.html',
  styleUrl: './step-trip-details.component.css'
})
export class StepTripDetailsComponent implements OnInit {
  service = inject(BookingService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  routingUtil = inject(RoutingUtil);
  bookingFor = signal<'Personal' | 'Business' | 'Guest' | 'LTA' | 'Direct'>('Direct');
  flightType =signal<'One Way' | 'Round Trip' | 'Multi City'>('Round Trip');
  multiService = signal<boolean>(false);
  private authService = inject(AuthService);

  showBaggagePolicyDetails = signal(false);
  private readonly fb = inject(FormBuilder);

   openUpdateNameDialog = signal(false);

  openUpdateName() {
    this.openUpdateNameDialog.set(true);
  }

   openPreferencesDialog = signal(false);

  openPreferences() {
    this.openPreferencesDialog.set(true);
  }



  openFrequentFlyerDialog = signal(false);

  openFrequentFlyer() {
    this.openFrequentFlyerDialog.set(true);
  }


  ngOnInit(): void {
    this.service.currentStep.set(1);
  }





  // change name  form


   tripForm :FormGroup = this.fb.group({
    tripName:[null,[Validators.required]],
  })

  onSaveName() {
    if (this.tripForm.valid) {
      console.log('Trip saved:', this.tripForm.value.tripName);
    }
  }

  onCancel() {
    console.log('Cancelled');
  }
  // ==================
readonly currentTab = signal<ITripDetails>('FLIGHT_BOOKING.TABS.OVERVIEW');
readonly tabs: ITripDetails[] = [
    'FLIGHT_BOOKING.TABS.OVERVIEW',
    'FLIGHT_BOOKING.TABS.BAGS',
    'FLIGHT_BOOKING.TABS.TRAVELER_DETAILS',
    'FLIGHT_BOOKING.TABS.PREFERENCES'
  ];







  flights = flights
  BAGS_ROUTES = BAGS_ROUTES



  flightSignal = signal(MOCK_FLIGHT);

  bookingDetails: BookingDetail[] = [
    { key: 'Departure', value: this.flightSignal().date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) },
    { key: 'Traveler', value: '1 Adult' }, // Static for now, could be dynamic later
    { key: 'Class', value: this.flightSignal().class }
  ];

  bookingData = {
    trip_name: `${this.flightSignal().departure.city} to ${this.flightSignal().arrival.city}`,
    status: 'Pending Approval',
    supplier_name: 'Saudia',
    booking_type: 'personal',
    service_reference: 'PNR12345',
    is_refundable: true,
    details: {
      airline: 'Saudi Arabian Airlines',
      flight_number: 'SV123',
      departure_date: this.flightSignal().date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      return_date: this.flightSignal().date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      from: this.flightSignal().departure.code || this.flightSignal().departure.city,
      to: this.flightSignal().arrival.code || this.flightSignal().arrival.city,
      duration: this.flightSignal().duration || '3h 15m',
      stops: 'Non-stop',
      aircraft_type: 'Boeing 787',
      fare_class: 'Flex',
      cabin_class: this.flightSignal().class,
      baggage: true,
      last_ticket_date: this.flightSignal().date.toISOString(),
      policy_status: { in_policy: true }
    }
  };

  action = 'Share';

  // Data for personal-tip-details-card
  personalFlightData = {
    airline: {
      name: 'Saudia',
      logo: './assets/FakeImage/Logo_of_Saudia 1.png'
    },
    flightNumber: 'SV 1096',
    departure: {
      date: new Date('2025-06-22'),
      time: '11:40',
      city: 'Jeddah',
      airportName: "King Abdulaziz Int'l",
      terminal: 'Terminal 1'
    },
    arrival: {
      date: new Date('2025-06-22'),
      time: '15:25',
      city: 'Dubai',
      airportName: "King Khaled Int'l",
      terminal: 'Terminal 5'
    },
    stops: 'Non Stop',
    duration: '2 h 45 m',
    class: 'Economy (Y)',
    aircraftType: 'Boeing 737-800',
    baggage: {
      cabin: true,
      checked: false
    },
    isRefundable: false,
    inPolicy: true
  };

  // Helper method to check if user role matches corporate or staff
  isCorporateOrStaff = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user?.role) return false;
    const role = user.role.toLowerCase();
    return role === 'corporate_admin' || role === 'employee';
  });

  // Helper method to check if booking type is personal
  isPersonalBooking = computed(() => {
    return this.bookingData.booking_type === 'Direct';
  });

  // Combined check for showing personal booking sections
  shouldShowPersonalSection = computed(() => {
    return this.isCorporateOrStaff() && this.isPersonalBooking();
  });





  // forms bags

   // ---------- Signals ----------
  selectedRoute = signal<'OUTBOUND' | 'RETURN'>('OUTBOUND');
  selectedDocType = signal<'PASSPORT' | 'IQAMA'>('PASSPORT');
  insuranceEnabled = signal(true);

  baggageOptions: SelectOption[] = [
    { value: '1x23', label: '1 x 23kg' },
    { value: '2x23', label: '2 x 23kg' }
  ];

  // ---------- Reactive Form ----------
  form: FormGroup = this.fb.group({
    baggage: this.fb.group({
      route: ['OUTBOUND', Validators.required],
      travelerId: [1],
      baggageOption: ['', Validators.required],
    }),

    traveler: this.fb.group({
      documentType: ['PASSPORT', Validators.required],
      documentId: ['', Validators.required],
    }),

    insurance: this.fb.group({
      enabled: [true],
      price: [92],
    }),

    preferences: this.fb.group({
      frequentFlyer: [''],
      seatPreference: [''],
      mealPreference: [''],
    }),
  });

  get baggageForm(): FormGroup {
    return this.form.get('baggage') as FormGroup;
  }

  get travelerForm(): FormGroup {
    return this.form.get('traveler') as FormGroup;
  }

  get insuranceForm(): FormGroup {
    return this.form.get('insurance') as FormGroup;
  }

  get preferencesForm(): FormGroup {
    return this.form.get('preferences') as FormGroup;
  }


  // ---------- Actions ----------
  selectRoute(route: 'OUTBOUND' | 'RETURN') {
    this.selectedRoute.set(route);
    this.form.get('baggage.route')?.setValue(route);
  }

  selectDocType(type: 'PASSPORT' | 'IQAMA') {
    this.selectedDocType.set(type);
    this.form.get('traveler.documentType')?.setValue(type);
  }

  toggleInsurance() {
    this.insuranceEnabled.update(v => !v);
    this.form.get('insurance.enabled')?.setValue(this.insuranceEnabled());
  }

  submit() {
    if (this.form.invalid) return;

    const payload = this.form.getRawValue();
    console.log('SEND TO BACKEND 👉', payload);
  }


  onContinue() {
    this.service.isOpenReviewDetails.set(true);
  }


  onclickNavigate() {
    this.service.isOpenReviewDetails.set(false);
    this.routingUtil.navigate('flights/trip-details/seats');
  }

  goBack() {
    this.routingUtil.navigate('flights/list');
  }
}



