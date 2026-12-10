import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { throwError } from 'rxjs';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { EsimCatalogApiService } from './esim-catalog-api.service';

describe('EsimCatalogApiService details query params', () => {
  let service: EsimCatalogApiService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.API_URL}/api/esim`;
  const policyContext = {
    booking_for: 'business' as const,
    travelers: [{ traveler_type: 'user' as const, traveler_id: 1174 }],
    traveler_id: 1174,
    destination_id: 1,
    per_page: 50,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EsimCatalogApiService,
        {
          provide: ErrorHandlerService,
          useValue: {
            handleError: () => throwError(() => ({ message: 'error' })),
          },
        },
      ],
    });

    service = TestBed.inject(EsimCatalogApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('sends booking_for, destination_id, and traveler_id for plan details', () => {
    service.getPlan(1, policyContext).subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === `${baseUrl}/plans/1`,
    );
    expect(req.request.params.get('booking_for')).toBe('business');
    expect(req.request.params.get('destination_id')).toBe('1');
    expect(req.request.params.get('traveler_id')).toBe('1174');
    expect(req.request.params.has('country')).toBeFalse();
    expect(req.request.params.has('travelers[0][traveler_type]')).toBeFalse();
    expect(req.request.params.has('travelers[0][traveler_id]')).toBeFalse();
    req.flush({ success: true, data: { id: 1 } });
  });

  it('sends booking_for, destination_id, and traveler_id for esim plans', () => {
    service
      .getEsimPlans(1, policyContext, { page: 1, per_page: 50 })
      .subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === `${baseUrl}/esims/1/plans`,
    );
    expect(req.request.params.get('booking_for')).toBe('business');
    expect(req.request.params.get('destination_id')).toBe('1');
    expect(req.request.params.get('traveler_id')).toBe('1174');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('per_page')).toBe('50');
    expect(req.request.params.has('country')).toBeFalse();
    expect(req.request.params.has('travelers[0][traveler_type]')).toBeFalse();
    expect(req.request.params.has('travelers[0][traveler_id]')).toBeFalse();
    req.flush({ success: true, data: [], pagination: null });
  });
});
