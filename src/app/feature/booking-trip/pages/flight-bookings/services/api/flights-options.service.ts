import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment.development';
import {
  FlightOptionsApiResponse,
  TravelersApiResponse,
  TravelersData,
} from '../models/flight-options.model';
import { normalizeTravelersApiList } from '../../../../utils/helpers/normalize-travelers-api-list.util';
import { withTravelersListParams } from '../../../../utils/helpers/booking-corporate-query.util';
@Injectable({
  providedIn: 'root'
})
export class FlightsOptionsService {
  private readonly _httpClient = inject(HttpClient);
  private readonly apiUrl = environment.API_URL;
  getFlightOptions(): Observable<FlightOptionsApiResponse> {
    return this._httpClient.get<FlightOptionsApiResponse>(`${this.apiUrl}/api/flights/options`);
  }
  getTravelers(
    corporateId?: number | null,
    bookingFor: string = 'business',
  ): Observable<TravelersApiResponse> {
    return this._httpClient
      .get<{ status: boolean; message: string; data: unknown }>(`${this.apiUrl}/api/travelers`, {
        params: withTravelersListParams(corporateId, bookingFor),
      })
      .pipe(
        map((response) => ({
          ...response,
          data: normalizeTravelersApiList<TravelersData>(response.data),
        })),
      );
  }
  getTravelerDetails(travelerId: number, travelerType: 'user' | 'family_member'): Observable<any> {
    return this.getTravelersDetails([{ type: travelerType, id: travelerId }]);
  }

  getTravelersDetails(
    travelerIds: Array<{ type: 'user' | 'family_member' | string; id: number }>,
  ): Observable<any> {
    return this._httpClient.post<any>(`${this.apiUrl}/api/travelers/details`, {
      traveler_ids: travelerIds,
    });
  }

}
