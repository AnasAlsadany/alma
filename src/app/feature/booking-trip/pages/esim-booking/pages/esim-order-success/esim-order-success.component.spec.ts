import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

import { EsimOrderSuccessComponent } from './esim-order-success.component';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { EsimBookingService } from '../../shared/services/esim-booking.service';
import { EsimBookingsApiService } from '../../shared/api/esim-bookings-api.service';
import { EsimBooking } from '../../shared/models/esim-bookings.model';

const booking = (overrides: Partial<EsimBooking> = {}): EsimBooking =>
  ({
    id: 77,
    booking_id: 'ESIM-77',
    status: 'confirmed',
    creation_outcome: 'completed',
    quantity: 1,
    pricing: {
      base_fare: 300,
      taxes_fees: 20,
      platform_fee: 5,
      discount_amount: 18,
      total_amount: 307,
      currency: 'SAR',
    },
    destination: {
      id: 1,
      location_id: 1,
      name: 'France',
      slug: 'france',
      iso2: 'FR',
      flag_url: 'flag.png',
    },
    fulfillment: {
      id: 1,
      booking_id: 77,
      status: 'issued',
      confirmation_code: '6621',
      activation_code: 'TN2023101015193358E4ACC3',
      smdp_address: 'rsp.phone.com',
    },
    ...overrides,
  }) as EsimBooking;

describe('EsimOrderSuccessComponent', () => {
  let fixture: ComponentFixture<EsimOrderSuccessComponent>;
  let component: EsimOrderSuccessComponent;
  let state: EsimBookingStateService;
  let getBooking: jasmine.Spy;

  const setup = async (
    id: string | null,
    options: { cached?: EsimBooking | null; response?: Observable<EsimBooking> } = {},
  ) => {
    getBooking = jasmine
      .createSpy('getBooking')
      .and.returnValue(options.response ?? of(booking()));

    await TestBed.configureTestingModule({
      imports: [EsimOrderSuccessComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        EsimBookingService,
        { provide: EsimBookingsApiService, useValue: { getBooking } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap(id ? { id } : {}) },
          },
        },
      ],
    }).compileComponents();

    state = TestBed.inject(EsimBookingStateService);
    if (options.cached) {
      state.setLastCreatedBooking(options.cached);
    }

    fixture = TestBed.createComponent(EsimOrderSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('creates', async () => {
    await setup('77');
    expect(component).toBeTruthy();
  });

  it('uses the cached booking when the id matches and skips the API', async () => {
    await setup('77', { cached: booking() });

    expect(getBooking).not.toHaveBeenCalled();
    expect(component.booking()?.id).toBe(77);
    expect(component.loading()).toBe(false);
    expect(component.failed()).toBe(false);
  });

  it('falls back to the API when there is no cached booking', async () => {
    await setup('77');

    expect(getBooking).toHaveBeenCalledWith(77);
    expect(component.booking()?.booking_id).toBe('ESIM-77');
  });

  it('builds the LPA string from the smdp address and activation code', async () => {
    await setup('77', { cached: booking() });

    expect(component.lpaValue()).toBe(
      'LPA:1$rsp.phone.com$TN2023101015193358E4ACC3',
    );
    expect(component.hasFulfillment()).toBe(true);
  });

  it('leaves the QR empty while fulfillment is pending', async () => {
    await setup('77', { cached: booking({ fulfillment: null }) });

    expect(component.lpaValue()).toBe('');
    expect(component.hasFulfillment()).toBe(false);
    expect(component.confirmationCode()).toBe('');
  });

  it('marks an invalid id as failed without calling the API', async () => {
    await setup('abc');

    expect(component.failed()).toBe(true);
    expect(component.loading()).toBe(false);
    expect(getBooking).not.toHaveBeenCalled();
  });

  it('marks the page as failed when the API errors', async () => {
    await setup('77', { response: throwError(() => new Error('boom')) });

    expect(component.failed()).toBe(true);
    expect(component.booking()).toBeNull();
    expect(component.loading()).toBe(false);
  });
});
