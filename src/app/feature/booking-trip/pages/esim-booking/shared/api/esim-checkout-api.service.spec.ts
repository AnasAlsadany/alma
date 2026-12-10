import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { EsimCheckoutApiService } from './esim-checkout-api.service';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { environment } from '../../../../../../../environments/environment';

describe('EsimCheckoutApiService getFarePreview (EB-012)', () => {
  let service: EsimCheckoutApiService;
  let httpMock: HttpTestingController;
  let errorHandler: { handleError: jasmine.Spy };

  const request = {
    booking_for: 'personal' as const,
    esim_plan_id: 7,
    travelers: [{ traveler_type: 'user' as const, traveler_id: 10 }],
  };

  beforeEach(() => {
    errorHandler = {
      handleError: jasmine
        .createSpy('handleError')
        .and.callFake((error: HttpErrorResponse) =>
          throwError(() => ({
            message: error.error?.message ?? 'error',
            statusCode: error.status,
          })),
        ),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EsimCheckoutApiService,
        { provide: ErrorHandlerService, useValue: errorHandler },
      ],
    });

    service = TestBed.inject(EsimCheckoutApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('maps a valid fare preview response', () => {
    const fare = {
      currency: 'SAR',
      base_fare: 40,
      taxes_fees: 0,
      platform_fee: 0,
      total_amount: 40,
      adults: 1,
      children: 0,
    };

    let result: unknown;
    service.getFarePreview(request).subscribe((value) => {
      result = value;
    });

    httpMock
      .expectOne(`${environment.API_URL}/api/esim/fare-preview`)
      .flush({ success: true, message: 'ok', data: fare });

    expect(result).toEqual(fare);
    expect(errorHandler.handleError).not.toHaveBeenCalled();
  });

  it('rejects null fare data without treating it as success', () => {
    let success = false;
    let failed = false;

    service.getFarePreview(request).subscribe({
      next: () => {
        success = true;
      },
      error: () => {
        failed = true;
      },
    });

    httpMock
      .expectOne(`${environment.API_URL}/api/esim/fare-preview`)
      .flush({ success: true, message: 'empty', data: null });

    expect(success).toBe(false);
    expect(failed).toBe(true);
    expect(errorHandler.handleError).toHaveBeenCalled();
  });

  it('normalizes checkout-context payment_options label/value objects', () => {
    let result: { payment_options?: string[] } | null | undefined;

    service
      .getCheckoutContext({
        booking_for: 'business',
        esim_plan_id: 7,
        traveler_id: 10,
      })
      .subscribe((value) => {
        result = value as { payment_options?: string[] };
      });

    httpMock
      .expectOne(`${environment.API_URL}/api/esim/checkout-context`)
      .flush({
        success: true,
        message: 'ok',
        data: {
          booking_for: 'business',
          payment_options: [
            { label: 'Corporate Wallet', value: 'corporate_wallet' },
            { label: 'Company/CTA Card', value: 'cta_card' },
          ],
          paying_wallet: {
            found: true,
            balance: 100,
            currency: 'USD',
            is_active: true,
          },
        },
      });

    expect(result?.payment_options).toEqual([
      'corporate_wallet',
      'cta_card',
    ]);
  });
});
