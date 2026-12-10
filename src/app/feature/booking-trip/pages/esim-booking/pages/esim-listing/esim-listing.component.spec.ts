import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { EsimListingComponent } from './esim-listing.component';
import { EsimCatalogApiService } from '../../shared/api/esim-catalog-api.service';
import { EsimSearchApiService } from '../../shared/api/esim-search-api.service';
import { EsimTravelersApiService } from '../../shared/api/esim-travelers-api.service';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { EsimBookingService } from '../../shared/services/esim-booking.service';
import { EsimTraveler } from '../../shared/models/esim-traveler.model';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';

function traveler(id: number, name: string): EsimTraveler {
  return {
    id,
    type: 'user',
    name,
    email: '',
    has_complete_profile: true,
    profile_gaps: [],
    data: {},
  };
}

describe('EsimListingComponent Booking For continuity', () => {
  let component: EsimListingComponent;
  let state: EsimBookingStateService;
  let getTravelers: jasmine.Spy;

  function setup(
    sharedTravelers: EsimTraveler[] | null,
    contextTravelers: { traveler_type: 'user'; traveler_id: number }[] = [
      { traveler_type: 'user', traveler_id: 42 },
    ],
  ): void {
    getTravelers = jasmine
      .createSpy('getTravelers')
      .and.returnValue(of({ travelers: [traveler(7, 'Other Person')] }));

    TestBed.configureTestingModule({
      imports: [EsimListingComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ToastrService,
          useValue: {
            success: () => undefined,
            error: () => undefined,
            warning: () => undefined,
            info: () => undefined,
          },
        },
        { provide: Router, useValue: { url: '/alma/booking-trip/esim/list', navigate: () => undefined } },
        {
          provide: EsimCatalogApiService,
          useValue: { getDestinations: () => of([]) },
        },
        {
          provide: EsimSearchApiService,
          useValue: { search: () => new Subject() },
        },
        {
          provide: EsimTravelersApiService,
          useValue: { getTravelers },
        },
        { provide: EsimBookingService, useValue: { isApprovalRequired: signal(false) } },
        {
          provide: BookingStateService,
          useValue: { bookingType: signal(null) },
        },
      ],
    });

    state = TestBed.inject(EsimBookingStateService);
    state.setSearchContext({
      travelers: contextTravelers,
      destination_id: 1,
    });
    if (sharedTravelers) {
      state.setApiTravelers(sharedTravelers);
    }

    const fixture = TestBed.createComponent(EsimListingComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
  }

  beforeEach(() => {
    sessionStorage.removeItem('alma.esim.search-context');
  });

  it('displays the exact person selected in the previous step', () => {
    setup([traveler(42, 'Ahmed Raisi'), traveler(7, 'Other Person')]);

    expect(component.bookingFor()).toEqual(['42']);
    expect(component.bookingForOptions()).toContain({
      value: '42',
      label: 'Ahmed Raisi',
    });
  });

  it('reuses the shared travelers list without a duplicate request', () => {
    setup([traveler(42, 'Ahmed Raisi')]);

    expect(getTravelers).not.toHaveBeenCalled();
    expect(component.travelers().map((t) => t.id)).toEqual([42]);
  });

  it('keeps every traveler selected in the previous step', () => {
    setup(
      [traveler(42, 'Ahmed Raisi'), traveler(7, 'Other Person')],
      [
        { traveler_type: 'user', traveler_id: 42 },
        { traveler_type: 'user', traveler_id: 7 },
      ],
    );

    expect(component.bookingFor()).toEqual(['42', '7']);
  });

  it('does not default to another person when a selection exists', () => {
    setup([traveler(7, 'Other Person'), traveler(42, 'Ahmed Raisi')]);

    expect(component.bookingFor()).toEqual(['42']);
  });

  it('fetches travelers once on cold entry and shares them with later steps', () => {
    setup(null);

    expect(getTravelers).toHaveBeenCalledTimes(1);
    expect(state.apiTravelers().map((t) => t.id)).toEqual([7]);
    expect(component.travelers().map((t) => t.id)).toEqual([7]);
  });
});
