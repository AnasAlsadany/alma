import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { withCorporateIdParam } from '../../../../utils/helpers/booking-corporate-query.util';
import { normalizeTravelersApiList } from '../../../../utils/helpers/normalize-travelers-api-list.util';
import {
  VisaApiEnvelope,
  VisaBookingFor,
  VisaSearchData,
  VisaSearchRequest,
} from '../models/visa-search.models';
import { VisaMetaData, VisaTravelerDto, VisaTravelersData } from '../models/visa-meta.models';
import {
  VisaDestinationDetails,
  VisaDestinationDetailsRequest,
} from '../models/visa-destination.models';
import { VisaFarePreview, VisaFarePreviewRequest } from '../models/visa-fare.models';

@Injectable({
  providedIn: 'root',
})
export class VisaService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly apiBase = `${environment.API_URL}/api/visa`;

  getMeta(): Observable<VisaMetaData> {
    return this.http
      .get<VisaApiEnvelope<VisaMetaData>>(`${this.apiBase}/meta`)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'visa-meta')),
      );
  }

  getTravelers(
    bookingFor: VisaBookingFor,
    corporateId?: number | null,
  ): Observable<VisaTravelerDto[]> {
    const params = withCorporateIdParam(
      corporateId,
      new HttpParams().set('booking_for', bookingFor),
    );
    return this.http
      .get<VisaApiEnvelope<VisaTravelersData | VisaTravelerDto[]>>(
        `${this.apiBase}/travelers`,
        { params },
      )
      .pipe(
        map((response) =>
          normalizeTravelersApiList<VisaTravelerDto>(response.data),
        ),
        catchError((error) => this.errorHandler.handleError(error, 'visa-travelers')),
      );
  }

  search(request: VisaSearchRequest): Observable<VisaSearchData> {
    return this.http
      .post<VisaApiEnvelope<VisaSearchData>>(`${this.apiBase}/search`, request)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'visa-search')),
      );
  }

  getDestination(
    destinationId: number,
    request: VisaDestinationDetailsRequest,
  ): Observable<VisaDestinationDetails> {
    return this.http
      .post<VisaApiEnvelope<VisaDestinationDetails>>(
        `${this.apiBase}/destinations/${destinationId}`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'visa-details')),
      );
  }

  getFarePreview(request: VisaFarePreviewRequest): Observable<VisaFarePreview> {
    return this.http
      .post<VisaApiEnvelope<VisaFarePreview>>(`${this.apiBase}/fare-preview`, request)
      .pipe(
        map((response) => response.data),
        catchError((error) => this.errorHandler.handleError(error, 'visa-fare-preview')),
      );
  }
}
