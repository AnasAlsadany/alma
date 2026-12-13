import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';

import { EsimOrderSuccessComponent } from './esim-order-success.component';
import { EsimBookingStateService } from '../../shared/state/esim-booking-state.service';
import { EsimBookingService } from '../../shared/services/esim-booking.service';
import { EsimBookingsApiService } from '../../shared/api/esim-bookings-api.service';
import { EsimBooking } from '../../shared/models/esim-bookings.model';
import { QrCodeComponent } from 'src/app/shared/components/qr-code/qr-code.component';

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

  it('feeds the QR the exact activation code the API returns', async () => {
    await setup('77', {
      cached: booking({
        fulfillment: {
          id: 1,
          booking_id: 77,
          status: 'issued',
          confirmation_code: 'UBNH6KU4',
          activation_code: 'LPA:1$stub.smdp.invalid$UBNH6KU4DAS498GX',
          smdp_address: 'other.smdp.example',
        },
      }),
    });

    const qr = fixture.debugElement
      .query(By.directive(QrCodeComponent))
      .componentInstance as QrCodeComponent;

    expect(qr.value()).toBe('LPA:1$stub.smdp.invalid$UBNH6KU4DAS498GX');
  });

  it('never rebuilds the QR value from the smdp address', async () => {
    await setup('77', {
      cached: booking({
        fulfillment: {
          id: 1,
          booking_id: 77,
          status: 'issued',
          confirmation_code: 'UBNH6KU4',
          activation_code: 'LPA:1$stub.smdp.invalid$UBNH6KU4DAS498GX',
          smdp_address: 'other.smdp.example',
        },
      }),
    });

    const qr = fixture.debugElement
      .query(By.directive(QrCodeComponent))
      .componentInstance as QrCodeComponent;

    expect(qr.value()).not.toContain('other.smdp.example');
    expect(qr.value()).toBe(component.activationCode());
    expect(component.smdpAddress()).toBe('other.smdp.example');
  });

  it('shows the booking id below the QR without putting it in the QR value', async () => {
    await setup('77', { cached: booking() });

    const qr = fixture.debugElement
      .query(By.directive(QrCodeComponent))
      .componentInstance as QrCodeComponent;
    const html = fixture.nativeElement as HTMLElement;

    expect(component.bookingReference()).toBe('ESIM-77');
    expect(html.textContent).toContain('ESIM-77');
    expect(qr.value()).not.toContain('ESIM-77');
  });

  it('shows the activation code exactly as the API returns it', async () => {
    await setup('77', {
      cached: booking({
        fulfillment: {
          id: 1,
          booking_id: 77,
          status: 'issued',
          confirmation_code: 'UBNH6KU4',
          activation_code: 'LPA:1$stub.smdp.invalid$UBNH6KU4DAS498GX',
          smdp_address: 'stub.smdp.invalid',
        },
      }),
    });

    expect(component.activationCode()).toBe(
      'LPA:1$stub.smdp.invalid$UBNH6KU4DAS498GX',
    );
    expect(component.smdpAddress()).toBe('stub.smdp.invalid');
    expect(component.confirmationCode()).toBe('UBNH6KU4');
  });

  it('reports no fulfillment while it is pending', async () => {
    await setup('77', { cached: booking({ fulfillment: null }) });

    expect(component.hasFulfillment()).toBe(false);
    expect(component.confirmationCode()).toBe('');
    expect(component.activationCode()).toBe('');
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
