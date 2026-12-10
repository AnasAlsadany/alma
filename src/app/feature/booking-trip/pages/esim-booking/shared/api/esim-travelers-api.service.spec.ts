import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { throwError } from 'rxjs';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { EsimTravelersApiService } from './esim-travelers-api.service';

describe('EsimTravelersApiService', () => {
  let service: EsimTravelersApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EsimTravelersApiService,
        {
          provide: ErrorHandlerService,
          useValue: {
            handleError: jasmine
              .createSpy('handleError')
              .and.callFake((error: unknown) => throwError(() => error)),
          },
        },
      ],
    });
    service = TestBed.inject(EsimTravelersApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('keeps only self for staff-shaped travelers payload', () => {
    const self = {
      id: 1174,
      type: 'user',
      name: 'Ahmed mmm Shaltout satff',
      email: 'ahmedshaltout7080@gmail.com',
      has_complete_profile: true,
      profile_gaps: [],
      data: {},
    };
    const family = {
      id: 2000,
      type: 'family_member',
      name: 'Family Member',
      email: 'family@example.com',
      has_complete_profile: true,
      profile_gaps: [],
      data: {},
    };

    let result: { travelers: Array<{ id: number }> } | undefined;
    service.getTravelers({ booking_for: 'personal' }).subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(
      `${environment.API_URL}/api/esim/travelers?booking_for=personal`,
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'Available travelers retrieved successfully',
      data: {
        self,
        family_members: [family],
      },
    });

    expect(result?.travelers).toEqual([self]);
  });

  it('keeps travelers array for non-staff payload', () => {
    const travelers = [
      {
        id: 1,
        type: 'user',
        name: 'A',
        email: 'a@example.com',
        has_complete_profile: true,
        profile_gaps: [],
        data: {},
      },
    ];

    let result: { travelers: Array<{ id: number }> } | undefined;
    service.getTravelers().subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(`${environment.API_URL}/api/esim/travelers`);
    req.flush({
      success: true,
      message: 'ok',
      data: { travelers },
    });

    expect(result?.travelers).toEqual(travelers);
  });
});
