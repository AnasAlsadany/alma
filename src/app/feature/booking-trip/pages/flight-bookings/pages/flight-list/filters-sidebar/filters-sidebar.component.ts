import { Component, computed, input, output, signal, inject } from '@angular/core';
import { AIRLINES, AIRPORTS, TIMINGS } from './mock-filter-data';
import { SelectInputComponent } from "shared/components/inputs";
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from 'src/app/feature/Auth/auth.service';

type TimeKey = 'early' | 'morning' | 'afternoon' | 'evening';

interface Airline {
  id: number;
  name: string;
  price: number;
  count?: number | null;
}

interface Airport {
  id: number;
  name: string;
  price: number;
  count?: number;
  code?: string;
}

type FilterSection =
  | 'filters'
  | 'source'
  | 'price'
  | 'timings'
  | 'airlines'
  | 'airports'
  | 'fare'
  | 'baggages'
  | 'stops'
  | 'policy';

  export interface FilterPayload {
  price: number;
  search: string;
  departure: TimeKey[];
  arrival: TimeKey[];
  airlines: string[];
  airports: string[];
}

@Component({
  selector: 'app-filters-sidebar',
  imports: [SelectInputComponent, RadioInputComponent, FormsModule, TranslateModule],
  templateUrl: './filters-sidebar.component.html',
  styleUrl: './filters-sidebar.component.css'
})
export class FiltersSidebarComponent {
  private authService = inject(AuthService);

  sortBy = input<string>('Select');
   showFilters = input<string>();
  // Booking data from API (should be passed as input)
  bookingType = input<string>('business'); // Default, should come from API

  // Helper method to check if user role matches corporate or staff
  isCorporateOrStaff = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user?.role) return false;
    const role = user.role.toLowerCase();
    return role === 'corporate_admin' || role === 'employee';
  });

  // Combined check for showing personal booking sections
  shouldShowPersonalSection = computed(() => {
    return this.isCorporateOrStaff() && this.bookingType() === 'personal';
  });

  filtersChanged = output<FilterPayload>();

  constructor() {
    queueMicrotask(() => this.emitFilters());
  }

  showOptions = [
    { label: 'Price (Low to High)', value: 'Price (Low to High)' },
    { label: 'Duration (Shortest)', value: 'Duration (Shortest)' },
    { label: 'Departure (Earliest)', value: 'Departure (Earliest)' },
  ];

  selectedShowEntries = signal<string>('Select');

  // Flight selection view (individual / combined)
  flightSelectionView = signal<string>('individual');

  flightSelectionOptions = [
    { label: 'FLIGHT_BOOKING.FILTERS_SIDEBAR.INDIVIDUAL_FLIGHT', value: 'individual' },
    { label: 'FLIGHT_BOOKING.FILTERS_SIDEBAR.COMBINED_FLIGHT', value: 'combined' }
  ];


  searchQuery = signal<string>('');
  price = signal<number>(2430);
  departure = signal<TimeKey[]>([]);
  arrival = signal<TimeKey[]>([]);

  airlines = signal<Airline[]>(AIRLINES);
  airports = signal<Airport[]>(AIRPORTS);

  selectedAirlines = signal<string[]>([]);
  selectedAirports = signal<string[]>([]);
  viewAllAirlines = signal<boolean>(false);

  visibleAirlines = computed(() => {
    const list = this.airlines();
    return this.viewAllAirlines() ? list : list.slice(0, 3);
  });

  timings = TIMINGS;

  expanded = signal<Record<FilterSection, boolean>>({
    filters: true,
    source: false,
    price: true,
    timings: true,
    airlines: true,
    airports: true,
    fare: true,
    baggages: true,
    stops: true,
    policy: true,



  });

  toggle(section: FilterSection): void {
    this.expanded.update(v => ({
      ...v,
      [section]: !v[section]
    }));
  }

  onShowEntriesChange(event: any) {
    this.selectedShowEntries.set(event);
  }

  getSelectedLabel(): string {
    const value = this.selectedShowEntries();
    if (!value || value === 'Select') return '';
    const option = this.showOptions.find(opt => opt.value === value);
    return option ? option.label : value;
  }
  onFlightSelectionChange(value: string | number): void {
    this.flightSelectionView.set(String(value));
    // If needed, update filters or emit changes here
  }
  resetFilters(): void {
    this.price.set(2430);
    this.searchQuery.set('');
    this.departure.set([]);
    this.arrival.set([]);
    this.selectedAirlines.set([]);
    this.selectedAirports.set([]);
    this.viewAllAirlines.set(false);
    this.emitFilters();
  }

  emitFilters(): void {
    this.filtersChanged.emit({
      price: this.price(),
      search: this.searchQuery(),
      departure: this.departure(),
      arrival: this.arrival(),
      airlines: this.selectedAirlines(),
      airports: this.selectedAirports()
    });
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    this.emitFilters();
  }

  onPriceChange(value: string | number): void {
    const numericValue = typeof value === 'number' ? value : Number(value);
    this.price.set(numericValue);
    this.emitFilters();
  }

  onAirlineToggle(name: string, checked: boolean): void {
    this.selectedAirlines.update(list => {
      if (checked && !list.includes(name)) {
        return [...list, name];
      }
      if (!checked) {
        return list.filter(item => item !== name);
      }
      return list;
    });
    this.emitFilters();
  }

  selectAllAirlines(): void {
    this.selectedAirlines.set(this.airlines().map(item => item.name));
    this.emitFilters();
  }

  clearAirlines(): void {
    this.selectedAirlines.set([]);
    this.emitFilters();
  }

  toggleViewMoreAirlines(): void {
    this.viewAllAirlines.update(v => !v);
  }

  onAirportToggle(code: string, checked: boolean): void {
    this.selectedAirports.update(list => {
      if (checked && !list.includes(code)) {
        return [...list, code];
      }
      if (!checked) {
        return list.filter(item => item !== code);
      }
      return list;
    });
    this.emitFilters();
  }

  selectDeparture(key: TimeKey): void {
    this.departure.update(list =>
      list.includes(key) ? list.filter(item => item !== key) : [...list, key]
    );
    this.emitFilters();
  }

  selectArrival(key: TimeKey): void {
    this.arrival.update(list =>
      list.includes(key) ? list.filter(item => item !== key) : [...list, key]
    );
    this.emitFilters();
  }
}
