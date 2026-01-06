import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { BookingContext } from '../../context/booking-context.service';
import { AppShowIfDirective } from '../../directives/app-show-if.directive';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';

@Component({
  selector: 'app-home-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RadioInputComponent, TranslateModule, AppShowIfDirective],
  templateUrl: './home-search.component.html',
  styleUrl: './home-search.component.css',
})
export class HomeSearchComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly router = inject(Router);
  // Inject route-scoped BookingContext (single source of truth for booking state)
  private readonly bookingCtx = inject(BookingContext, { optional: true });

  homeSearchForm = this._fb.group({
    bookingType: ['business'],
  });

  /** Observable that emits 'rtl' or 'ltr' depending on current language */

  tabs = [
    { icon: '/assets/icons/ic_flights.svg', name: 'HOME_SEARCH.TABS.FLIGHTS', route: 'flight' },
    { icon: '/assets/icons/ICON.svg', name: 'HOME_SEARCH.TABS.HOTELS', route: 'hotel' },
    { icon: '/assets/icons/ic_cab.svg', name: 'HOME_SEARCH.TABS.CABS', route: 'cab' },
    { icon: '/assets/icons/Railway Station.svg', name: 'HOME_SEARCH.TABS.TRAINS', route: 'train' },
    { icon: '/assets/icons/ic_cruise.svg', name: 'HOME_SEARCH.TABS.CRUSES', route: 'cruise' },
    { icon: '/assets/icons/ic_holidays.svg', name: 'HOME_SEARCH.TABS.HOLIDAYS', route: 'holiday' },
    { icon: '/assets/icons/ic_visa.svg', name: 'HOME_SEARCH.TABS.VISAS', route: 'visa' },
    { icon: '/assets/icons/ic_Concierge.svg', name: 'HOME_SEARCH.TABS.CONCIERGE', route: 'concierge' },
    { icon: '/assets/icons/ic_eSim.svg', name: 'HOME_SEARCH.TABS.ESIM', route: 'esim' },
    { icon: '/assets/icons/ic_excursion.svg', name: 'HOME_SEARCH.TABS.EXCURSION', route: 'excursion' },
  ];

  // Corporate/Staff: Business, Personal, LTA, Guest
  bookingOptionsCorporateStaff = [
    { value: 'business', label: 'HOME_SEARCH.BOOKING.BUSINESS' },
    { value: 'personal', label: 'Personal' },
    { value: 'lat', label: 'LTA' },
    { value: 'guest', label: 'HOME_SEARCH.BOOKING.GUEST' },
  ];

  // Alma: Business, Direct, Guest
  bookingOptionsAlma = [
    { value: 'business', label: 'HOME_SEARCH.BOOKING.BUSINESS' },
    { value: 'direct', label: 'HOME_SEARCH.BOOKING.DIRECT' },
    { value: 'guest', label: 'HOME_SEARCH.BOOKING.GUEST' },
  ];


  // get user role
  //  userRole = toSignal(
  //   this._globalService.authService().pipe(

  //     tap(response => {
  //       console.log('Auth service response:', response);
  //     }),

  //     map(user => user.role)

  //   ),
  //   { initialValue: '' }
  // );

  ngOnInit(): void {
    // register with parent form if present
    try {
      this.parentForm.form.addControl('homeSearch', this.homeSearchForm);
    } catch (e) {
      // ignore if parentForm not available
    }

    // Synchronize local form → BookingContext (single source of truth)
    // This ensures *appShowIf and other consumers read updated signals
    if (this.bookingCtx) {
      // Forward initial values
      const initialBT = this.homeSearchForm.get('bookingType')?.value;
      if (initialBT !== undefined) {
        this.bookingCtx.setBookingType(initialBT as any);
      }

      // Forward value changes
      this.homeSearchForm.get('bookingType')?.valueChanges.subscribe((val) => {
        if (val !== undefined) this.bookingCtx?.setBookingType(val as any);
      });
    }

    // Navigate to default tab (flight) if no route is active
    const currentUrl = this.router.url;
    if (currentUrl === '/corporate/booking-trip' || currentUrl === '/alma/booking-trip' ||
        currentUrl === '/staff/booking-trip' || currentUrl.endsWith('/booking-trip')) {
      const prefix = this.getAccountPrefix();
      const defaultRoute = prefix ? `/${prefix}/booking-trip/flight` : '/booking-trip/flight';
      this.router.navigate([defaultRoute], { replaceUrl: false });
    }
  }

  /**
   * Get account type prefix from current URL
   * Returns 'corporate', 'alma', 'staff', or '' based on current route
   */
  private getAccountPrefix(): string {
    const url = this.router.url;

    if (url.includes('/corporate')) {
      return 'corporate';
    } else if (url.includes('/staff')) {
      return 'staff';
    } else if (url.includes('/alma')) {
      return 'alma';
    }

    return '';
  }

  navigateToTab(tabName: string): void {
    const tab = this.tabs.find(t => t.name === tabName);
    if (tab) {
      const prefix = this.getAccountPrefix();
      const route = prefix ? `/${prefix}/booking-trip/${tab.route}` : `/booking-trip/${tab.route}`;
      this.router.navigate([route]);
    }
  }

  isActiveTab(tabName: string): boolean {
    const tab = this.tabs.find(t => t.name === tabName);
    if (!tab) return false;
    const currentUrl = this.router.url;
    return currentUrl.includes(`/booking-trip/${tab.route}`);
  }

  openDatePicker(datePicker: CustomDatePickerComponent, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    datePicker.toggleCalendar();
  }
}
