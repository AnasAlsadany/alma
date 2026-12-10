import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { EsimBookingsApiService } from './esim-bookings-api.service';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { environment } from '../../../../../../../environments/environment';
import { EsimCreateBookingRequest } from '../models/esim-bookings.model';

describe('EsimBookingsApiService createBooking (EB-012)', () => {
  let service: EsimBookingsApiService;
  let httpMock: HttpTestingController;
  let errorHandler: { handleError: jasmine.Spy };

  const request: EsimCreateBookingRequest = {
    booking_for: 'personal',
    esim_plan_id: 7,
    travelers: [{ traveler_type: 'user', traveler_id: 10 }],
    payment_method: 'wallet',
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
        EsimBookingsApiService,
        { provide: ErrorHandlerService, useValue: errorHandler },
      ],
    });

    service = TestBed.inject(EsimBookingsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('maps a valid create response', () => {
    const booking = {
      id: 99,
      status: 'confirmed',
      creation_outcome: 'confirmed',
    };

    let result: unknown;
    service.createBooking(request).subscribe((value) => {
      result = value;
    });

    const req = httpMock.expectOne(`${environment.API_URL}/api/esim/bookings`);
    expect(req.request.method).toBe('POST');
    req.flush({
      success: true,
      message: 'ok',
      data: booking,
    });

    expect(result).toEqual(booking);
    expect(errorHandler.handleError).not.toHaveBeenCalled();
  });

  it('rejects null data without fabricating success', () => {
    let success = false;
    let failed = false;

    service.createBooking(request).subscribe({
      next: () => {
        success = true;
      },
      error: () => {
        failed = true;
      },
    });

    httpMock.expectOne(`${environment.API_URL}/api/esim/bookings`).flush({
      success: true,
      message: 'Empty payload',
      data: null,
    });

    expect(success).toBe(false);
    expect(failed).toBe(true);
    expect(errorHandler.handleError).toHaveBeenCalled();
  });

  it('rejects missing data envelopes', () => {
    let failed = false;
    service.createBooking(request).subscribe({
      next: () => fail('should not succeed'),
      error: () => {
        failed = true;
      },
    });

    httpMock.expectOne(`${environment.API_URL}/api/esim/bookings`).flush({
      success: true,
      message: 'ok',
    });

    expect(failed).toBe(true);
    expect(errorHandler.handleError).toHaveBeenCalled();
  });

  it('rejects unexpected response structures', () => {
    let failed = false;
    service.createBooking(request).subscribe({
      next: () => fail('should not succeed'),
      error: () => {
        failed = true;
      },
    });

    httpMock
      .expectOne(`${environment.API_URL}/api/esim/bookings`)
      .flush(['not-an-envelope']);

    expect(failed).toBe(true);
    expect(errorHandler.handleError).toHaveBeenCalled();
  });

  it('routes HTTP failures through ErrorHandlerService', () => {
    let failed = false;
    service.createBooking(request).subscribe({
      next: () => fail('should not succeed'),
      error: () => {
        failed = true;
      },
    });

    httpMock
      .expectOne(`${environment.API_URL}/api/esim/bookings`)
      .flush(
        { message: 'Server exploded' },
        { status: 500, statusText: 'Server Error' },
      );

    expect(failed).toBe(true);
    expect(errorHandler.handleError).toHaveBeenCalled();
  });
});
