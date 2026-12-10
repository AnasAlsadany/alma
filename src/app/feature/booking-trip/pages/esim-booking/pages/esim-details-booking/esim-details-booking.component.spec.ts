import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { Subject, of } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { EsimDetailsBookingComponent } from './esim-details-booking.component';
import { EsimCatalogApiService } from '../../shared/api/esim-catalog-api.service';
import { EsimTravelersApiService } from '../../shared/api/esim-travelers-api.service';
import { EsimCheckoutApiService } from '../../shared/api/esim-checkout-api.service';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { EsimBookingService } from '../../shared/services/esim-booking.service';
import { EsimPlanDetail } from '../../shared/models/esim-catalog.model';
import { EsimTravelerDetailsItem } from '../../shared/models/esim-traveler.model';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { RoutingUtil } from '../../../../utils/routing.util';

const planDetail: EsimPlanDetail = {
  id: 7,
  esim_id: 1,
  name: 'Plan 7',
  provider_plan_code: 'P-7',
  plan_type: 'data_only',
  data_allowance: 20,
  data_unit: 'GB',
  validity_days: 30,
  calling_credit_supported: false,
  ip_routing_supported: false,
  ekyc_required: false,
  topup_available: false,
  is_refundable: true,
  upgrade_available: false,
  is_active: true,
  pricing: {
    base_price: 500,
    tax_amount: 75,
    platform_fee: 5,
    discount_amount: 0,
    total_price: 580,
    currency: 'SAR',
  },
  sort_order: 7,
  esim: {
    id: 1,
    name: 'France eSIM',
    slug: 'france-esim',
    coverage_type: 'local',
    supported_countries_count: 146,
    starting_price: 580,
    currency: 'SAR',
  },
  provider: { id: 1, name: 'Liberation Mobile', code: 'liberation' },
  destination: null,
  countries: [
    {
      id: 1,
      location_id: 1,
      name: 'France',
      slug: 'france',
      iso2: 'FR',
      flag_url: null,
    },
    {
      id: 2,
      location_id: 2,
      name: 'Germany',
      slug: 'germany',
      iso2: 'DE',
      flag_url: null,
    },
  ],
};

const selectedPersonDetails: EsimTravelerDetailsItem = {
  id: 42,
  type: 'user',
  name: 'Ahmed Raisi',
  email: 'ahmed@example.com',
  has_complete_profile: true,
  data: {
    first_name: 'Ahmed',
    last_name: 'Raisi',
    identity_type: 'passport',
    identity_number: 'X123456',
    nationality: 'SA',
    mobile_number: '+966500000000',
  },
};

describe('EsimDetailsBookingComponent Booking For display', () => {
  let component: EsimDetailsBookingComponent;
  let state: EsimBookingStateService;
  let getTravelerDetails: jasmine.Spy;
  let navigate: jasmine.Spy;

  function setup(withContext: boolean): void {
    getTravelerDetails = jasmine
      .createSpy('getTravelerDetails')
      .and.returnValue(of({ travelers: [selectedPersonDetails] }));
    navigate = jasmine.createSpy('navigate');

    TestBed.configureTestingModule({
      imports: [EsimDetailsBookingComponent],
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
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (name: string) => (name === 'id' ? '7' : null),
              },
            },
          },
        },
        {
          provide: EsimCatalogApiService,
          useValue: { getPlan: () => of(planDetail) },
        },
        {
          provide: EsimTravelersApiService,
          useValue: {
            getTravelers: () => of({ travelers: [] }),
            getTravelerDetails,
          },
        },
        {
          provide: EsimCheckoutApiService,
          useValue: { getFarePreview: () => new Subject() },
        },
        { provide: EsimBookingService, useValue: { isApprovalRequired: signal(false) } },
        {
          provide: BookingStateService,
          useValue: { bookingType: signal(null) },
        },
        { provide: RoutingUtil, useValue: { navigate } },
        {
          provide: TranslateService,
          useValue: {
            instant: (key: string) => key,
            onLangChange: new Subject(),
          },
        },
      ],
    });

    state = TestBed.inject(EsimBookingStateService);
    if (withContext) {
      state.setSearchContext({
        travelers: [{ traveler_type: 'user', traveler_id: 42 }],
        destination_id: 1,
      });
    }

    const fixture = TestBed.createComponent(EsimDetailsBookingComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
  }

  beforeEach(() => {
    sessionStorage.removeItem('alma.esim.search-context');
  });

  it('fetches the selected person details by id from the search context', () => {
    setup(true);

    expect(getTravelerDetails).toHaveBeenCalledWith({
      traveler_ids: [{ type: 'user', id: 42 }],
    });
  });

  it('displays the selected person in Traveler Details even when absent from the travelers list', () => {
    setup(true);

    const details = component.travelersDetails();
    expect(details.length).toBe(1);
    expect(details[0].id).toBe(42);
    expect(details[0].first_name).toBe('Ahmed');
    expect(details[0].last_name).toBe('Raisi');
    expect(details[0].email).toBe('ahmed@example.com');
    expect(details[0].document_type).toBe('passport');
    expect(details[0].document_number).toBe('X123456');
  });

  it('keeps the selection in shared state for the following steps', () => {
    setup(true);

    expect(state.selectedTravelers()).toEqual([
      { traveler_type: 'user', traveler_id: 42 },
    ]);
    expect(state.selectedTravelerNames()).toEqual(['Ahmed Raisi']);
  });

  it('does not fetch details when there is no search context selection', () => {
    setup(false);

    expect(getTravelerDetails).not.toHaveBeenCalled();
    expect(component.travelersDetails()).toEqual([]);
  });

  it('exposes the plan countries for the supported-countries dialog', () => {
    setup(true);

    expect(component.supportedCountriesList()).toEqual([
      { name: 'France', image: 'https://flagcdn.com/w80/fr.png' },
      { name: 'Germany', image: 'https://flagcdn.com/w80/de.png' },
    ]);
  });

  it('navigates to product details on summary edit', () => {
    setup(true);
    state.selectApiPlan(
      {
        id: 1,
        name: 'France eSIM',
        slug: 'france-esim',
        coverage_type: 'local',
        provider: { id: 1, name: 'Liberation Mobile', code: 'liberation' },
        supported_countries_count: 146,
        starting_price: 580,
        currency: 'SAR',
        is_active: true,
      },
      planDetail,
    );
    component.goBack();
    expect(navigate).toHaveBeenCalledWith('esim/details/1');
  });

  it('uses translated Provider and Plan page-head keys', () => {
    setup(true);
    const details = component.bookingDetails();
    expect(details.find((row) => row.key === 'ESIM_BOOKING.PROVIDER')?.value).toBe(
      'Liberation Mobile',
    );
    expect(details.find((row) => row.key === 'ESIM_BOOKING.PLAN')?.value).toContain(
      '20',
    );
    expect(details.some((row) => row.key === 'Provider')).toBeFalse();
    expect(details.some((row) => row.key === 'Plan')).toBeFalse();
  });

});
