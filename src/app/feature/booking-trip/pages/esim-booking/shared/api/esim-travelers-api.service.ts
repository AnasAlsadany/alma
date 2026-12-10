import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import { normalizeTravelersApiList } from '../../../../utils/helpers/normalize-travelers-api-list.util';
import { ApiResponse } from '../models/esim-api.model';
import {
  EsimTraveler,
  EsimTravelerDetailsData,
  EsimTravelerDetailsRequest,
  EsimTravelersData,
  EsimTravelersGroupedData,
  EsimTravelersParams,
} from '../models/esim-traveler.model';

@Injectable({
  providedIn: 'root',
})
export class EsimTravelersApiService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/esim`;

  getTravelers(params?: EsimTravelersParams): Observable<EsimTravelersData> {
    let httpParams = new HttpParams();
    if (params?.booking_for) {
      httpParams = httpParams.set('booking_for', params.booking_for);
    }
    if (
      params?.corporate_id != null &&
      Number.isFinite(params.corporate_id) &&
      params.corporate_id > 0
    ) {
      httpParams = httpParams.set('corporate_id', String(params.corporate_id));
    }

    return this.http
      .get<
        ApiResponse<EsimTravelersData | EsimTravelersGroupedData | EsimTraveler[]>
      >(`${this.baseUrl}/travelers`, { params: httpParams })
      .pipe(
        map((response) => this.normalizeTravelersData(response.data)),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-travelers'),
        ),
      );
  }

  getTravelerDetails(
    request: EsimTravelerDetailsRequest,
  ): Observable<EsimTravelerDetailsData> {
    return this.http
      .post<ApiResponse<EsimTravelerDetailsData>>(
        `${this.baseUrl}/travelers/details`,
        request,
      )
      .pipe(
        map((response) => response.data),
        catchError((error) =>
          this.errorHandler.handleError(error, 'esim-traveler-details'),
        ),
      );
  }

  private normalizeTravelersData(
    data:
      | EsimTravelersData
      | EsimTravelersGroupedData
      | EsimTraveler[]
      | null
      | undefined,
  ): EsimTravelersData {
    // Staff shape `{ self, family_members }` → self only (same as hotels/cabs).
    return {
      travelers: normalizeTravelersApiList<EsimTraveler>(data),
    };
  }
}
