import { Component, computed, signal, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DrawerComponent} from "src/app/feature/booking-trip/shared/ui/drawer/drawer.component";
import { FlightDetailsDrawerComponent } from "flight-booking/components/flight-details-drawer/flight-details-drawer.component";
import { TranslateModule } from '@ngx-translate/core';
import { FlightOption, FilterPayload, FlightSearchCriteria, RECOMMENDED_FLIGHTS, OTHER_FLIGHTS } from './filters-sidebar/mock-filter-data';
import { FlightListMainCardComponent } from "booking-trip-shared/business/flight-list-main-card/flight-list-main-card.component";
import { FiltersSidebarComponent } from "./filters-sidebar/filters-sidebar.component";
import { FormsModule } from '@angular/forms';
import { SearchbarListFlightsComponent } from './searchbar-list-flights/searchbar-list-flights.component';
import { NoDataComponent } from "shared/components/no-data/no-data.component";
import { RoundTripDiscountCartListComponent } from './round-trip-discount-cart-list/round-trip-discount-cart-list.component';
import { RoundTripCardListComponent } from './round-trip-card-list/round-trip-card-list.component';
import { SearchbarMultiCityComponent } from './searchbar-multi-city/searchbar-multi-city.component';
import { CheckboxInputComponent } from "shared/components/inputs/checkbox-input/checkbox-input.component";
import { FlightsNoDataComponent } from 'shared/svg/flights-no-data/flights-no-data.component';

@Component({
  imports: [TranslateModule, FormsModule, SearchbarListFlightsComponent, FlightListMainCardComponent, FiltersSidebarComponent, SearchbarListFlightsComponent, FlightDetailsDrawerComponent, DrawerComponent, NoDataComponent, RoundTripDiscountCartListComponent, RoundTripCardListComponent, SearchbarMultiCityComponent, CheckboxInputComponent],
  templateUrl: './flight-list.component.html',
  styleUrl: './flight-list.component.css'
})
export class FlightListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  flightType = signal<'One Way' | 'Round Trip' | 'Multi City'>('Multi City');
  bookingType = signal<'business' | 'guest' | 'direct' | 'personal' | 'lat'>('personal');
  combindFlight = signal<boolean>(false);
  noAllBookingDataSvg = FlightsNoDataComponent;

  showDetails = signal(false);

  // Pagination state for 'otherFlights' list
  currentPage = signal(1);
  readonly itemsPerPage = 6;

  totalPages = computed(() => Math.max(1, Math.ceil(this.otherFlights().length / this.itemsPerPage)));

  paginatedOther = computed(() => {
    const all = this.otherFlights();
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    return all.slice(start, start + this.itemsPerPage);
  });

  getPageNumbers(): number[] {
    const tp = this.totalPages();
    return Array.from({ length: tp }, (_, i) => i + 1);
  }

  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
  }

  getShowingText(): string {
    const total = this.otherFlights().length;
    if (total === 0) return '0 - 0 of 0';
    const start = (this.currentPage() - 1) * this.itemsPerPage + 1;
    const end = Math.min(total, this.currentPage() * this.itemsPerPage);
    return `${start}-${end} of ${total}`;
  }

openModal() {
  console.log('shaltout');

  this.showDetails.set(true);
}

closeModal() {
  this.showDetails.set(false);
}

  expanded = true;

  // main: MainFlightData = {
  //   airline: 'Air Arabia',
  //   airlineCode: 'Corporate',
  //   departureTime: '16:50',
  //   arrivalTime: '20:35',
  //   departureCode: 'JED',
  //   arrivalCode: 'SHJ',
  //   duration: '2 h 45 m',
  //   stops: 'Non Stop',
  //   price: 291,
  //   currency: 'SAR',
  //   seatsLeft: 1
  // };

  // options: FlightOption[] = [
  //   { id: '1', duration: '16:50', arrivalTime: '20:35', flightNumber: 'SV1096', duration: '2 h 45 m', stops: 'Non Stop', seatsLeft: 20, labels: ['Flexi', 'Amadeus'], isSelected: true },
  //   { id: '2', duration: '04:00', arrivalTime: '05:50', flightNumber: 'SV1014', duration: '2 h 45 m', stops: 'Non Stop', seatsLeft: 6, labels: ['Amadeus'] }
  // ];

  // select(id: string) {
  //   this.options = this.options.map(o => ({
  //     ...o,
  //     isSelected: o.id === id
  //   }));
  // }


  //  filters


  private readonly baseRecommended = RECOMMENDED_FLIGHTS;
  private readonly baseOther = OTHER_FLIGHTS;

  recommendedFlights = signal<FlightOption[]>(this.baseRecommended);
  otherFlights = signal<FlightOption[]>(this.baseOther);

  // Round Trip Card List Data
  private readonly baseRecommendedRoundTrip = [
    {
      id: 'rt-1',
      departure: {
        date: 'Sunday, 22 June 2025',
        airline: 'Saudia',
        airlineCode: 'Corporate',
        departureTime: '11:40',
        arrivalTime: '15:25',
        route: 'Jeddah (JED) - Abu Dhabi (AUH)',
        duration: '2 h 45 m',
        stops: 'Non Stop'
      },
      return: {
        date: 'Sunday, 29 June 2025',
        airline: 'Saudia',
        badges: ['Flexi', 'Amadeus'],
        departureTime: '11:40',
        arrivalTime: '15:25',
        route: 'Abu Dhabi (AUH) - Jeddah (JED)',
        duration: '2 h 45 m',
        stops: 'Non Stop'
      },
      price: 'SAR 291',
      upgradeAvailable: true,
      seatsLeft: 8,
      refundable: false,
      corporateMessage: 'A corporate fare is available for this route. Switching to the recommended flight could save SAR 100 on this booking.',
      options: [
        { id: 'opt-1', departureTime: '11:40', arrivalTime: '15:25', flightNumber: 'SV1096', duration: '2 h 45 m', stops: 'Non Stop', seatsLeft: 20, labels: ['Flexi', 'Amadeus'] },
        { id: 'opt-2', departureTime: '04:00', arrivalTime: '05:50', flightNumber: 'SV1014', duration: '2 h 45 m', stops: 'Non Stop', seatsLeft: 6, labels: ['Amadeus'] },
        { id: 'opt-3', departureTime: '08:30', arrivalTime: '11:15', flightNumber: 'SV1020', duration: '2 h 45 m', stops: 'Non Stop', seatsLeft: 12, labels: ['Flexi'] }
      ]
    },

  ];

  private readonly baseOtherRoundTrip = [
    {
      id: 'rt-3',
      departure: {
        date: 'Sunday, 22 June 2025',
        airline: 'Flynas',
        airlineCode: 'Economy',
        departureTime: '06:00',
        arrivalTime: '09:15',
        route: 'Jeddah (JED) - Dubai (DXB)',
        duration: '2 h 15 m',
        stops: 'Non Stop'
      },
      return: {
        date: 'Sunday, 29 June 2025',
        airline: 'Flynas',
        badges: ['Flexi', 'Amadeus'],

        departureTime: '20:00',
        arrivalTime: '23:15',
        route: 'Dubai (DXB) - Jeddah (JED)',
        duration: '2 h 15 m',
        stops: 'Non Stop'
      },
      price: 'SAR 320',
      upgradeAvailable: true,
      seatsLeft: 5,
      refundable: false,
      corporateMessage: null,
      options: [
      ]
    },
    {
      id: 'rt-4',
      departure: {
        date: 'Sunday, 22 June 2025',
        airline: 'Qatar Airways',
        airlineCode: 'Business',
        departureTime: '10:30',
        arrivalTime: '14:45',
        route: 'Jeddah (JED) - Doha (DOH)',
        duration: '2 h 15 m',
        stops: '1 Stop'
      },
      return: {
        date: 'Sunday, 29 June 2025',
        airline: 'Qatar Airways',
        badges: ['Flexi', 'Amadeus'],
        departureTime: '16:00',
        arrivalTime: '20:15',
        route: 'Doha (DOH) - Jeddah (JED)',
        duration: '2 h 15 m',
        stops: '1 Stop'
      },
      price: 'SAR 680',
      upgradeAvailable: true,
      seatsLeft: 3,
      refundable: true,
      corporateMessage: null,
      options: [
      ]
    }
  ];

  recommendedRoundTrip = signal<any[]>(this.baseRecommendedRoundTrip);
  otherRoundTrip = signal<any[]>(this.baseOtherRoundTrip);

  searchState = signal<FlightSearchCriteria>({
    tripType: 'Round Trip',
    from: 'Jeddah',
    from_code: 'JED',
    to: 'Dubai',
    to_code: 'DXB',
    departureDate: '2025-06-22',
    returnDate: '2025-06-29',
    travelers: 1,
    cabinClass: 'Economy'
  });

  filterState = signal<FilterPayload>({
    price: 2430,
    search: '',
    departure: [],
    arrival: [],
    airlines: [],
    airports: []
  });

  readonly apiPayload = computed(() => ({
    search: this.searchState(),
    filters: this.filterState()
  }));

  ngOnInit(): void {
    // Read query params on init and update searchState
    this.route.queryParams.subscribe(params => {
      if (Object.keys(params).length > 0) {
        const updatedState: any = { ...this.searchState() };

        if (params['tripType']) updatedState.tripType = params['tripType'];
        if (params['from']) updatedState.from = params['from'];
        if (params['from_code']) updatedState.from_code = params['from_code'];
        if (params['to']) updatedState.to = params['to'];
        if (params['to_code']) updatedState.to_code = params['to_code'];
        if (params['departureDate']) updatedState.departureDate = params['departureDate'];
        if (params['returnDate']) updatedState.returnDate = params['returnDate'];
        if (params['travelers']) updatedState.travelers = parseInt(params['travelers']) || 1;
        if (params['cabinClass']) updatedState.cabinClass = params['cabinClass'];

        this.searchState.set(updatedState);
        this.applyFilters();
      }
    });
  }

  /**
   * Handles search criteria update from searchbar
   * Updates state and navigates with query params
   */
  handleSearch(criteria: FlightSearchCriteria): void {
    this.searchState.set(criteria);

    // Update URL with query params
    const queryParams: any = {
      tripType: criteria.tripType,
      from: criteria.from,
      to: criteria.to,
      departureDate: criteria.departureDate,
      travelers: criteria.travelers,
      cabinClass: criteria.cabinClass
    };

    // Add optional params
    if (criteria.from_code) queryParams.from_code = criteria.from_code;
    if (criteria.to_code) queryParams.to_code = criteria.to_code;
    if (criteria.returnDate) queryParams.returnDate = criteria.returnDate;

    // Navigate with query params (replaceUrl to avoid history pollution)
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });

    this.applyFilters();
  }

  handleFilterChange(payload: FilterPayload): void {
    this.filterState.set(payload);
    this.applyFilters();
  }

  private applyFilters(): void {
    const filters = this.filterState();

    const matches = (flight: FlightOption) => {
      if (filters.search && !flight.airline.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }
      if (filters.price && flight.price > filters.price) {
        return false;
      }
      if (filters.airlines.length && !filters.airlines.includes(flight.airline)) {
        return false;
      }
      if (filters.departure.length && !flight.segments.some(seg => filters.departure.includes(this.bucket(seg.departureTime)))) {
        return false;
      }
      if (filters.arrival.length && !flight.segments.some(seg => filters.arrival.includes(this.bucket(seg.arrivalTime)))) {
        return false;
      }
      if (filters.airports.length) {
        const airportHit = flight.segments.some(seg =>
          filters.airports.includes(seg.departureCode) ||
          filters.airports.includes(seg.arrivalCode)
        );
        if (!airportHit) {
          return false;
        }
      }
      return true;
    };

    this.recommendedFlights.set(this.baseRecommended.filter(matches));
    this.otherFlights.set(this.baseOther.filter(matches));
  }

  private bucket(time: string): 'early' | 'morning' | 'afternoon' | 'evening' {
    const [hourString] = time.split(':');
    const hour = Number(hourString);
    if (hour >= 0 && hour < 5) return 'early';
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    return 'evening';
  }

  trackByFlight = (_index: number, flight: FlightOption) => flight.id;

  sendFiltersToApi(): void {
    console.log('Prepared payload for API', this.apiPayload());
  }

  handleQuickSearch(query: string): void {
    // Update local filter state with the search query and reapply filters
    this.filterState.set({ ...this.filterState(), search: query });
    this.applyFilters();
  }

  selectedSegment = signal<'departure' | 'return'>('departure');

  selectSegment(segment: 'departure' | 'return'): void {
    this.selectedSegment.set(segment);
    // TODO: Handle segment selection logic
  }

  getFormattedDateShort(dateValue: string | Date | null | undefined): string {
    if (!dateValue) return '';
    let date: Date;
    if (dateValue instanceof Date) {
      date = dateValue;
    } else if (typeof dateValue === 'string') {
      date = new Date(dateValue);
    } else {
      return '';
    }
    if (isNaN(date.getTime())) return '';
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const dayName = days[date.getDay()];
    return `${dayName}, ${day} ${month}`;
  }

  onRoundTripShare(cardId: string): void {
    console.log('Share clicked for round trip card:', cardId);
    // TODO: Handle share logic
  }

  onRoundTripSelect(cardId: string): void {
    console.log('Select clicked for round trip card:', cardId);
    // TODO: Handle select logic
  }

}

